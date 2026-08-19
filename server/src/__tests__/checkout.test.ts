import { describe, it, expect } from 'vitest';
import { OrderService } from '../services/order.service';
import { generateOrderNumber, generatePaymentReference } from '../utils/orderNumber';
import { hashPassword, comparePassword } from '../utils/auth';
import { zzipiPaymentProvider } from '../payments/zzipi.provider';

describe('Order & Checkout Security Verification', () => {
  it('should generate properly formatted order numbers matching Liberty standard', () => {
    const orderNum = generateOrderNumber();
    expect(orderNum).toMatch(/^LE-\d{8}-\d{4}$/);
  });

  it('should generate valid unique payment references', () => {
    const ref = generatePaymentReference();
    expect(ref.startsWith('ZZIPI-LE-')).toBe(true);
  });

  it('should properly hash passwords securely and verify match', async () => {
    const rawPass = 'SecretLiberty2026!';
    const hashed = await hashPassword(rawPass);
    expect(hashed).not.toBe(rawPass);
    expect(await comparePassword(rawPass, hashed)).toBe(true);
    expect(await comparePassword('WrongPass', hashed)).toBe(false);
  });

  it('should verify Zzipi payment provider sandbox initiation and response', async () => {
    const payment = await zzipiPaymentProvider.createPayment({
      orderId: 'test-order-id',
      orderNumber: 'LE-20260819-9999',
      amount: 45000,
      currency: 'NGN',
      customer: {
        email: 'test@example.com',
        firstName: 'Tunde',
        lastName: 'Bakare',
      },
      redirectUrl: 'http://localhost:5173/order-success',
    });

    expect(payment.success).toBe(true);
    expect(payment.provider).toBe('ZZIPI');
    expect(payment.checkoutUrl).toContain('payment-simulation');
  });
});
