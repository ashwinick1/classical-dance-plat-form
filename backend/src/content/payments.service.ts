import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import * as https from 'https';

/** Razorpay: creates payment orders and checks that a payment really came from Razorpay. */
@Injectable()
export class PaymentsService {
  private get keyId() { return process.env.RAZORPAY_KEY_ID || ''; }
  private get keySecret() { return process.env.RAZORPAY_KEY_SECRET || ''; }

  /** True once both Razorpay keys are in the .env file. */
  enabled(): boolean {
    return !!(this.keyId && this.keySecret);
  }

  publicKey(): string {
    return this.keyId;
  }

  /** amountPaise: 100 paise = 1 rupee. */
  createOrder(amountPaise: number, receipt: string, notes: Record<string, string>): Promise<{ id: string; amount: number; currency: string }> {
    const payload = JSON.stringify({ amount: amountPaise, currency: 'INR', receipt, notes });
    const auth = Buffer.from(`${this.keyId}:${this.keySecret}`).toString('base64');
    return new Promise((resolve, reject) => {
      const req = https.request(
        {
          hostname: 'api.razorpay.com',
          path: '/v1/orders',
          method: 'POST',
          timeout: 15000,
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(payload),
          },
        },
        (res) => {
          let data = '';
          res.on('data', (c) => (data += c));
          res.on('end', () => {
            try {
              const json = JSON.parse(data);
              if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300 && json.id) return resolve(json);
              reject(new ServiceUnavailableException('The payment service rejected the request. Please try again later.'));
            } catch {
              reject(new ServiceUnavailableException('The payment service did not answer properly. Please try again later.'));
            }
          });
        },
      );
      req.on('timeout', () => req.destroy(new Error('timeout')));
      req.on('error', () => reject(new ServiceUnavailableException('Could not reach the payment service. Please try again later.')));
      req.write(payload);
      req.end();
    });
  }

  /** Razorpay signs "orderId|paymentId" with your secret key. A wrong signature means the payment is not genuine. */
  verifySignature(orderId: string, paymentId: string, signature: string): boolean {
    if (!this.keySecret) return false;
    const expected = createHmac('sha256', this.keySecret).update(`${orderId}|${paymentId}`).digest('hex');
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    return a.length === b.length && timingSafeEqual(a, b);
  }
}
