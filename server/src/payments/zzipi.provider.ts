import crypto from 'crypto';
import { config } from '../config';
import {
  PaymentProvider,
  CreatePaymentInput,
  PaymentInitiationResult,
  PaymentVerificationResult,
  WebhookProcessResult,
} from './payment.interface';

export class ZzipiPaymentProvider implements PaymentProvider {
  private baseUrl: string;
  private apiKey: string;
  private secret: string;
  private merchantId: string;
  private webhookSecret: string;
  private sandboxMode: boolean;

  constructor() {
    this.baseUrl = config.zzipi.baseUrl;
    this.apiKey = config.zzipi.apiKey;
    this.secret = config.zzipi.secret;
    this.merchantId = config.zzipi.merchantId;
    this.webhookSecret = config.zzipi.webhookSecret;
    this.sandboxMode = config.zzipi.sandboxMode;
  }

  /**
   * Initiate a payment with Zzipi Gateway
   */
  async createPayment(input: CreatePaymentInput): Promise<PaymentInitiationResult> {
    const paymentReference = `ZZIPI-${input.orderNumber}-${Date.now().toString(36).toUpperCase()}`;

    // If sandbox/dev mode or placeholder keys, produce a simulated checkout URL
    if (this.sandboxMode || this.apiKey.includes('placeholder')) {
      const checkoutUrl = `${config.clientUrl}/checkout/payment-simulation?ref=${paymentReference}&amount=${input.amount}&order=${input.orderNumber}`;
      return {
        success: true,
        paymentReference,
        gatewayReference: `ZZIPI-GW-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        checkoutUrl,
        provider: 'ZZIPI',
      };
    }

    try {
      // Production API call to Zzipi Gateway
      const payload = {
        merchant_id: this.merchantId,
        reference: paymentReference,
        amount: Math.round(input.amount * 100), // in kobo / minor units
        currency: input.currency || 'NGN',
        customer: {
          email: input.customer.email,
          first_name: input.customer.firstName,
          last_name: input.customer.lastName,
          phone: input.customer.phone,
        },
        redirect_url: input.redirectUrl,
        cancel_url: input.cancelUrl,
        metadata: {
          order_id: input.orderId,
          order_number: input.orderNumber,
          ...input.metadata,
        },
      };

      const response = await fetch(`${this.baseUrl}/checkout/initialize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.secret}`,
          'X-Zzipi-Api-Key': this.apiKey,
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as any;

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Zzipi payment initiation failed');
      }

      return {
        success: true,
        paymentReference,
        gatewayReference: data.data?.gateway_reference || data.data?.id,
        checkoutUrl: data.data?.authorization_url || data.data?.checkout_url,
        provider: 'ZZIPI',
      };
    } catch (error: any) {
      console.error('[Zzipi Create Payment Error]:', error);
      throw new Error(`Failed to initialize Zzipi payment: ${error.message}`);
    }
  }

  /**
   * Verify payment status directly with Zzipi Gateway
   */
  async verifyPayment(
    paymentReference: string,
    gatewayReference?: string
  ): Promise<PaymentVerificationResult> {
    if (this.sandboxMode || this.apiKey.includes('placeholder')) {
      // In sandbox mode, allow verification to succeed for testing
      return {
        success: true,
        status: 'SUCCESSFUL',
        paymentReference,
        gatewayReference: gatewayReference || `ZZIPI-GW-SANDBOX-${paymentReference}`,
        amount: 0, // checked by caller against expected order amount
        currency: 'NGN',
        rawResponse: { sandbox: true, status: 'SUCCESS' },
      };
    }

    try {
      const lookupRef = gatewayReference || paymentReference;
      const response = await fetch(`${this.baseUrl}/payments/verify/${lookupRef}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.secret}`,
          'X-Zzipi-Api-Key': this.apiKey,
        },
      });

      const data = (await response.json()) as any;

      if (!response.ok || !data.success) {
        return {
          success: false,
          status: 'FAILED',
          paymentReference,
          gatewayReference,
          amount: 0,
          currency: 'NGN',
          message: data.message || 'Payment verification failed',
        };
      }

      const paymentData = data.data;
      const statusMap: Record<string, 'SUCCESSFUL' | 'FAILED' | 'PENDING' | 'CANCELLED'> = {
        successful: 'SUCCESSFUL',
        success: 'SUCCESSFUL',
        completed: 'SUCCESSFUL',
        failed: 'FAILED',
        pending: 'PENDING',
        cancelled: 'CANCELLED',
      };

      const normalizedStatus = statusMap[paymentData.status?.toLowerCase()] || 'PENDING';

      return {
        success: normalizedStatus === 'SUCCESSFUL',
        status: normalizedStatus,
        paymentReference: paymentData.reference || paymentReference,
        gatewayReference: paymentData.gateway_reference || paymentData.id,
        amount: paymentData.amount ? paymentData.amount / 100 : 0,
        currency: paymentData.currency || 'NGN',
        rawResponse: paymentData,
      };
    } catch (error: any) {
      console.error('[Zzipi Verify Payment Error]:', error);
      return {
        success: false,
        status: 'FAILED',
        paymentReference,
        amount: 0,
        currency: 'NGN',
        message: error.message,
      };
    }
  }

  /**
   * Handle incoming Zzipi Webhook event with HMAC-SHA256 signature verification
   */
  async handleWebhook(payload: any, signature?: string): Promise<WebhookProcessResult> {
    if (signature && this.webhookSecret && !this.webhookSecret.includes('placeholder')) {
      const computedSignature = crypto
        .createHmac('sha256', this.webhookSecret)
        .update(typeof payload === 'string' ? payload : JSON.stringify(payload))
        .digest('hex');

      if (computedSignature !== signature) {
        return {
          handled: false,
          eventType: 'unknown',
          error: 'Invalid webhook signature',
        };
      }
    }

    const event = typeof payload === 'string' ? JSON.parse(payload) : payload;
    const eventType = event.event || event.type || 'payment.success';
    const data = event.data || {};

    const statusMap: Record<string, 'SUCCESSFUL' | 'FAILED' | 'PENDING' | 'CANCELLED'> = {
      'payment.success': 'SUCCESSFUL',
      'payment.completed': 'SUCCESSFUL',
      'charge.success': 'SUCCESSFUL',
      'payment.failed': 'FAILED',
      'payment.cancelled': 'CANCELLED',
    };

    return {
      handled: true,
      eventType,
      paymentReference: data.reference,
      status: statusMap[eventType] || 'PENDING',
      amount: data.amount ? data.amount / 100 : undefined,
      currency: data.currency || 'NGN',
    };
  }

  async refundPayment(
    paymentReference: string,
    amount: number,
    reason?: string
  ): Promise<{ success: boolean; message: string }> {
    if (this.sandboxMode || this.apiKey.includes('placeholder')) {
      return { success: true, message: 'Sandbox refund recorded successfully' };
    }

    try {
      const response = await fetch(`${this.baseUrl}/refunds`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.secret}`,
        },
        body: JSON.stringify({
          reference: paymentReference,
          amount: Math.round(amount * 100),
          reason,
        }),
      });
      const data = (await response.json()) as any;
      return {
        success: !!data.success,
        message: data.message || (data.success ? 'Refund processed' : 'Refund failed'),
      };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }
}

export const zzipiPaymentProvider = new ZzipiPaymentProvider();
