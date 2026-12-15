module.exports = {
  baseUrl: process.env.BASE_URL || 'https://www.nobroker.in',
  routes: {
    home: '/',
    corporateSolutions: '/prophub/corporate-partnership/comprehensive-corporate-solutions/',
    corporateOffers: '/prophub/corporate-partnership/corporate-offers/',
    rentalAgreement: '/rental-agreement',
    rentalAgreementPune: '/rental-agreement-in-pune',
    rentalAgreementMumbai: '/rental-agreement-in-mumbai',
    rentalAgreementBangalore: '/rental-agreement-in-bangalore',
    freeListing: '/list-your-property-for-rent-sale',
    homeLoanEligibility: '/home-loan/eligibility-calculator/',
    commercialTenantPlans: '/commercial/tenant/plans',
    commercialOwnerPlans: '/commercial/owner/plans',
  },
  browser: {
    name: (process.env.BROWSER || 'chromium').toLowerCase(),
    headless: process.env.HEADLESS !== 'false',
    slowMo: Number(process.env.SLOW_MO || 0),
    viewport: { width: 1440, height: 900 },
  },
  timeouts: {
    defaultAction: 15000,
    navigation: 30000,
    test: 90000,
  },
};
