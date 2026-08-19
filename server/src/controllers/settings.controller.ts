import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { DEFAULT_BUSINESS_SETTINGS } from '../../../shared/src/constants';
import { logAdminAction } from '../middleware/auditLogger';

export class SettingsController {
  /**
   * Get public business settings
   */
  static async getSettings(req: Request, res: Response, next: NextFunction) {
    try {
      const record = await prisma.businessSettings.findUnique({
        where: { id: 'default' },
      });

      if (!record) {
        res.json({
          success: true,
          data: { settings: DEFAULT_BUSINESS_SETTINGS },
        });
        return;
      }

      const settings = JSON.parse(record.data);

      // Sanitize settings for public (do not expose private keys)
      const publicSettings = {
        ...settings,
        paymentSettings: {
          zzipiEnabled: settings.paymentSettings?.zzipiEnabled ?? true,
          sandboxMode: settings.paymentSettings?.sandboxMode ?? true,
        },
      };

      res.json({
        success: true,
        data: { settings: publicSettings },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Update business settings (Admin)
   */
  static async updateSettings(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const newSettings = req.body;

      const updated = await prisma.businessSettings.upsert({
        where: { id: 'default' },
        update: {
          data: JSON.stringify(newSettings),
        },
        create: {
          id: 'default',
          data: JSON.stringify(newSettings),
        },
      });

      await logAdminAction(req, 'SETTINGS_UPDATED', 'SETTINGS', 'default');

      res.json({
        success: true,
        message: 'Settings updated successfully',
        data: { settings: JSON.parse(updated.data) },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Submit a contact message (Public)
   */
  static async submitContactMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, email, phone, subject, message } = req.body;

      if (!name || !email || !message) {
        throw new AppError('Name, email, and message are required', 400);
      }

      const contactMsg = await prisma.contactMessage.create({
        data: {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone?.trim() || null,
          subject: subject?.trim() || 'General Inquiry',
          message: message.trim(),
        },
      });

      res.status(201).json({
        success: true,
        message: 'Thank you for reaching out to Liberty Electronics! We will get back to you shortly.',
        data: { messageId: contactMsg.id },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * List contact messages (Admin)
   */
  static async getContactMessages(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const messages = await prisma.contactMessage.findMany({
        orderBy: { createdAt: 'desc' },
      });

      res.json({
        success: true,
        data: { messages },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Update message status (Admin)
   */
  static async updateMessageStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status, isRead } = req.body;

      const message = await prisma.contactMessage.update({
        where: { id },
        data: {
          status: status || undefined,
          isRead: isRead !== undefined ? Boolean(isRead) : undefined,
        },
      });

      res.json({
        success: true,
        data: { message },
      });
    } catch (err) {
      next(err);
    }
  }
}
