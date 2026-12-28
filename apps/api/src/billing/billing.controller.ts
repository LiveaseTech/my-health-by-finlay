import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { Public } from '../auth/auth.decorators';

/**
 * Launch & future monetization roadmap metadata.
 * At launch, all core patient features are free and payment collection is disabled.
 */
@Controller('billing')
export class BillingController {
  @Get('status')
  @Public()
  getBillingStatus() {
    return {
      launchMode: 'FREE_FOR_ALL_USERS',
      paymentsEnabled: process.env.PAYMENTS_ENABLED === 'true',
      subscriptionsEnforced: process.env.SUBSCRIPTIONS_ENFORCED === 'true',
      message: 'All launch features are free. Payment collection is disabled.',
    };
  }

  @Get('plans')
  @Public()
  getMonetizationRoadmap() {
    return {
      activeAtLaunch: 'GLOBAL_FREE_LAUNCH',
      paymentsEnabled: process.env.PAYMENTS_ENABLED === 'true',
      tiersByUserType: {
        patientsAndFamilies: [
          {
            code: 'PATIENT_FREE_LAUNCH',
            price: '$0/mo',
            status: 'ACTIVE_AT_LAUNCH',
            paymentRail: 'None',
            includes: 'Vault, reminders, gov schemes, family doctor linking',
          },
          {
            code: 'MY_HEALTH_PLUS',
            price: '$4.99-$7.99/mo (Future Optional)',
            status: 'PLANNED_PHASE_5',
            paymentRail: 'Apple IAP / Google Play Billing',
            includes: 'Expanded encrypted vault storage & multi-region insights',
          },
          {
            code: 'FAMILY_CARE',
            price: '$9.99-$14.99/mo (Future Optional)',
            status: 'PLANNED_PHASE_5',
            paymentRail: 'Apple IAP / Google Play Billing',
            includes: 'Up to 6 linked family profiles & priority carer refill alerts',
          },
        ],
        doctorsAndClinics: [
          { code: 'CLINICIAN_STARTER', price: '$0/mo + booking fee or $19/mo' },
          { code: 'CLINICIAN_PRO', price: '$39-$59/mo' },
          { code: 'CLINIC_GROWTH', price: '$99-$149/mo' },
          { code: 'HOSPITAL_ENTERPRISE', price: '$399-$999+/mo' },
        ],
        pharmacyAndMobilityVendors: [
          {
            code: 'VENDOR_BASIC',
            price: '$0/mo + 8%-12% transaction fee',
            paymentRail: 'Stripe / Regional Gateway (Physical Orders & Rides)',
          },
          {
            code: 'VENDOR_PRO',
            price: '$49-$99/mo + 3%-5% transaction fee',
            paymentRail: 'Stripe / Regional Gateway (Physical Orders & Rides)',
          },
        ],
      },
    };
  }

  @Get('checkout-session')
  @Public()
  getCheckoutDisabled() {
    throw new ServiceUnavailableException(
      'Payment collection is disabled during free global launch.',
    );
  }
}
