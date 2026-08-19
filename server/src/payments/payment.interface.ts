export interface CreatePaymentInput {
  orderId: string;
  orderNumber: string;
  amount: number; // in NGN
  currency: string;
  customer: {
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
  };
  redirectUrl: string;
  cancelUrl?: string;
  metadata?: Record<string, any>;
}

export interface PaymentInitiationResult {
  success: boolean;
  paymentReference: string;
  gatewayReference?: string;
  checkoutUrl: string;
  provider: string;
  message?: string;
}

export interface PaymentVerificationResult {
  success: boolean;
  status: 'SUCCESSFUL' | 'FAILED' | 'PENDING' | 'CANCELLED';
  paymentReference: string;
  gatewayReference?: string;
  amount: number;
  currency: string;
  rawResponse?: any;
  message?: string;
}

export interface WebhookProcessResult {
  handled: boolean;
  eventType: string;
  paymentReference?: string;
  status?: 'SUCCESSFUL' | 'FAILED' | 'PENDING' | 'CANCELLED';
  amount?: number;
  currency?: string;
  error?: string;
}

export interface PaymentProvider {
  createPayment(input: CreatePaymentInput): Promise<PaymentInitiationResult>;
  verifyPayment(paymentReference: string, gatewayReference?: string): Promise<PaymentVerificationResult>;
  handleWebhook(payload: any, signature?: string): Promise<WebhookProcessResult>;
  refundPayment?(paymentReference: string, amount: number, reason?: string): Promise<{ success: boolean; message: string }>;
}
