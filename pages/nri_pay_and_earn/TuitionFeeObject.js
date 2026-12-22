const DEFAULT_TUITION_FEE_URL = 'https://www.nobroker.in/pay-property-rent-online/';

// Regex patterns for resolving label/placeholder form fields on the authenticated details view
const fieldPatterns = {
  studentName: /student name/i,
  rollNumber: /enrollment|roll number/i,
  institution: /college|school/i,
  accountHolder: /account holder|beneficiary name/i,
  accountNumber: /account number/i,
  confirmAccountNumber: /confirm.*account/i,
  ifsc: /ifsc/i,
  tuitionAmount: /tuition fee amount|tuition amount|amount/i,
  cardNumber: /card number/i,
};

/**
 * Page Object for NoBroker Pay Tuition Fees (Locators only).
 */
class TuitionFeeObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.url = process.env.TUITION_SANDBOX_URL || process.env.TUITION_FEE_URL || DEFAULT_TUITION_FEE_URL;

    // ID, CSS, and role locators for the payment category card and OTP sign-in form
    this.tuitionCard = page.locator('#tuition-fee-card');
    this.phoneInput = page.locator('#cx_phone_number');
    this.getOtpButton = page.getByRole('button', { name: 'Get OTP', exact: true });
    this.otpInputs = page.locator('input#otpformRP');
    this.proofUpload = page.locator('input[type="file"]');
    this.saveDetailsButton = page.getByRole('button', { name: /save payment details/i });
    this.nativeInvalidFields = page.locator('input:invalid, textarea:invalid, select:invalid');
    this.body = page.locator('body');
  }

  /**
   * Resolve an input field by label first, falling back to placeholder text.
   * @param {keyof typeof fieldPatterns} fieldName
   * @returns {Promise<import('@playwright/test').Locator>}
   */
  async getField(fieldName) {
    const pattern = fieldPatterns[fieldName];
    if (!pattern) {
      throw new Error(`No tuition form field is configured for "${fieldName}"`);
    }

    const labeledField = this.page.getByLabel(pattern).first();
    if ((await labeledField.count()) > 0) {
      return labeledField;
    }
    return this.page.getByPlaceholder(pattern).first();
  }

  /**
   * Locate a validation message matching the given regex pattern.
   * @param {RegExp} pattern
   * @returns {import('@playwright/test').Locator}
   */
  validationMessage(pattern) {
    return this.page.getByText(pattern).first();
  }
}

module.exports = { DEFAULT_TUITION_FEE_URL, fieldPatterns, TuitionFeeObject };
