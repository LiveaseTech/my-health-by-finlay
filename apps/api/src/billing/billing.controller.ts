import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';

/**
 * Future payment integration placeholder.
 * At launch, all features are free and payment collection is disabled.
 */
@Controller('billing')
export class BillingController {
  @Get('status')
  getBillingStatus() {
    return {
      launchMode: 'FREE_FOR_ALL_USERS',
      paymentsEnabled: process.env.PAYMENTS_ENABLED === 'true',
      subscriptionsEnforced: process.env.SUBSCRIPTIONS_ENFORCED === 'true',
      message: 'All launch features are free. Payment collection is disabled.',
    };
  }

  @Get('checkout-session')
  getCheckoutDisabled() {
    throw new ServiceUnavailableException(
      'Payment collection is disabled during free global launch.',
    );
  }
}
