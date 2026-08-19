import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const config = {
  port: parseInt(process.env.PORT || '5001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  jwtSecret: process.env.JWT_SECRET || 'liberty_electronics_super_secure_jwt_secret_key_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  adminSeed: {
    email: process.env.ADMIN_EMAIL || 'admin@libertyelectronics.ng',
    password: process.env.ADMIN_PASSWORD || 'AdminLiberty2026!',
    firstName: process.env.ADMIN_FIRST_NAME || 'Liberty',
    lastName: process.env.ADMIN_LAST_NAME || 'SuperAdmin',
  },
  zzipi: {
    baseUrl: process.env.ZZIPI_BASE_URL || 'https://api.zzipi.com/v1',
    apiKey: process.env.ZZIPI_API_KEY || 'zzipi_live_placeholder_api_key',
    secret: process.env.ZZIPI_SECRET || 'zzipi_live_placeholder_secret_key',
    merchantId: process.env.ZZIPI_MERCHANT_ID || 'MERCHANT_LIBERTY_01',
    webhookSecret: process.env.ZZIPI_WEBHOOK_SECRET || 'zzipi_webhook_secret_key_placeholder',
    sandboxMode: process.env.ZZIPI_SANDBOX_MODE === 'true' || true,
  },
  uploadDir: process.env.UPLOAD_DIR || path.resolve(__dirname, '../../uploads'),
};
