import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma';
import { AppError } from '../middleware/errorHandler';
import { zzipiPaymentProvider } from '../payments/zzipi.provider';
import { OrderService } from '../services/order.service';

export class PaymentController {
  /**
   * Verify a payment reference and confirm order if successful
   */
  static async verifyPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const reference = (req.params.reference || req.query.reference || req.body.reference) as string;

      if (!reference) {
        throw new AppError('Payment reference is required', 400);
      }

      const payment = await prisma.payment.findUnique({
        where: { paymentReference: reference },
        include: { order: true },
      });

      if (!payment) {
        throw new AppError('Payment record not found', 404);
      }

      // Check with Zzipi Gateway
      const verification = await zzipiPaymentProvider.verifyPayment(
        payment.paymentReference,
        payment.gatewayReference || undefined
      );

      if (verification.success && verification.status === 'SUCCESSFUL') {
        const confirmedOrder = await OrderService.confirmOrderPayment(
          payment.paymentReference,
          verification.gatewayReference
        );

        res.json({
          success: true,
          message: 'Payment verified and order confirmed successfully',
          data: {
            orderNumber: confirmedOrder.orderNumber,
            paymentStatus: 'SUCCESSFUL',
            orderStatus: confirmedOrder.status,
          },
        });
        return;
      }

      // If failed or pending
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: verification.status },
      });

      res.json({
        success: false,
        message: verification.message || `Payment status is ${verification.status}`,
        data: {
          paymentStatus: verification.status,
          orderNumber: payment.order.orderNumber,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Secure Webhook listener for Zzipi Payment Events
   */
  static async handleZzipiWebhook(req: Request, res: Response, next: NextFunction) {
    try {
      const signature = req.headers['x-zzipi-signature'] as string;
      const payload = req.body;

      // 1. Record webhook event for idempotency and audit
      const eventId = payload.event_id || payload.id || `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      
      const existingEvent = await prisma.paymentWebhookEvent.findUnique({
        where: { eventId },
      });

      if (existingEvent && existingEvent.isProcessed) {
        res.status(200).json({ status: 'ignored', message: 'Event already processed' });
        return;
      }

      const webhookRecord = await prisma.paymentWebhookEvent.upsert({
        where: { eventId },
        update: {},
        create: {
          provider: 'ZZIPI',
          eventType: payload.event || 'payment.event',
          eventId,
          payload: JSON.stringify(payload),
          isProcessed: false,
        },
      });

      // 2. Process with provider
      const result = await zzipiPaymentProvider.handleWebhook(payload, signature);

      if (!result.handled) {
        res.status(400).json({ error: result.error || 'Webhook verification failed' });
        return;
      }

      if (result.paymentReference && result.status === 'SUCCESSFUL') {
        await OrderService.confirmOrderPayment(result.paymentReference);
      }

      // 3. Mark event processed
      await prisma.paymentWebhookEvent.update({
        where: { id: webhookRecord.id },
        data: {
          isProcessed: true,
          processedAt: new Date(),
        },
      });

      res.status(200).json({ status: 'success', message: 'Webhook processed' });
    } catch (err) {
      console.error('[Webhook Processing Error]:', err);
      res.status(500).json({ error: 'Webhook processing encountered an error' });
    }
  }

  /**
   * Sandbox simulation completion for local demo/testing
   */
  static async sandboxSimulatePayment(req: Request, res: Response, next: NextFunction) {
    try {
      const { paymentReference, status = 'SUCCESSFUL' } = req.body;

      if (!paymentReference) throw new AppError('Payment reference is required', 400);

      const payment = await prisma.payment.findUnique({
        where: { paymentReference },
        include: { order: true },
      });

      if (!payment) throw new AppError('Payment not found', 404);

      if (status === 'SUCCESSFUL') {
        const order = await OrderService.confirmOrderPayment(
          paymentReference,
          `SANDBOX-GW-${Date.now()}`
        );

        res.json({
          success: true,
          message: 'Sandbox payment successfully completed and verified',
          data: { orderNumber: order.orderNumber, status: 'SUCCESSFUL' },
        });
      } else {
        await prisma.payment.update({
          where: { id: payment.id },
          data: { status: 'FAILED' },
        });
        await prisma.order.update({
          where: { id: payment.orderId },
          data: { status: 'CANCELLED' },
        });

        res.json({
          success: false,
          message: 'Sandbox payment marked as failed',
          data: { orderNumber: payment.order.orderNumber, status: 'FAILED' },
        });
      }
    } catch (err) {
      next(err);
    }
  }
}
