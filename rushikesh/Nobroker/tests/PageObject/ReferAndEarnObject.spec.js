class ReferAndEarnObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Homepage entry & authentication state indicators
    this.referAndEarnHomeTile = page
      .locator('a[data-nb-ga="PageOpen|Click&Earn_home_tile-rent"], a[href*="/refer-and-earn"]')
      .first();
    this.logInLink = page.getByText(/Log\s*in/i).first();

    // Refer and Earn page primary CTA buttons
    this.referOwnerDetailsButton = page.getByRole('button', { name: 'Enter Owner Details' });
    this.uploadPhotoButton = page.getByRole('button', { name: 'Upload Photo' });
    this.imInButton = page.getByRole('button', { name: "I'm In" });

    // Login / signup popup triggered from Refer CTA
    this.loginPopupHeading = page.getByText('Enter phone to continue', { exact: false }).first();
    this.mobileNumberInput = page.locator('#signUp-phoneNumber');
    this.continueLoginButton = page.locator('#signUpSubmit');
    this.invalidPhoneError = page.getByText(/Please enter valid phone number/i).first();
  }

  /**
   * Returns an FAQ question header locator by zero-based index.
   */
  faqQuestionByIndex(index = 0) {
    return this.page.locator('.nb__1aa1A').nth(index);
  }

  /**
   * Returns an FAQ answer panel locator by zero-based index.
   */
  faqAnswerByIndex(index = 0) {
    return this.page.locator('.nb__3U-Ey').nth(index);
  }
}

module.exports = { ReferAndEarnObject };
