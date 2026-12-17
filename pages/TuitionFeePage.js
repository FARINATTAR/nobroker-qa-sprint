const { expect } = require('@playwright/test');
const { BasePage } = require('./MehakBasePage');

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
 * Page Object for the NoBroker Pay Tuition Fees module.
 * Handles selecting the Tuition Fee flow, phone sign-in validation, and fee details entry.
 */
class TuitionFeePage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.url = process.env.TUITION_SANDBOX_URL || process.env.TUITION_FEE_URL || DEFAULT_TUITION_FEE_URL;
    // ID, CSS, and role locators for the payment category card and OTP sign-in form
    this.tuitionCard = page.locator('#tuition-fee-card');
    this.phoneInput = page.locator('#cx_phone_number');
    this.getOtpButton = page.getByRole('button', { name: 'Get OTP', exact: true });
    this.otpInputs = page.locator('input#otpformRP');
    this.proofUpload = page.locator('input[type="file"]');
    this.saveDetailsButton = page.getByRole('button', { name: /save payment details/i });
  }

  /**
   * Open the NoBroker Pay entry page and wait for the Tuition Fee card.
   */
  async openEntry() {
    await this.navigate(this.url);
    await expect(this.tuitionCard).toBeVisible();
    await this.page.waitForLoadState('load');
    await this.page.waitForTimeout(300);
  }

  /**
   * Select the Tuition Fee card and wait until sign-in prompt or details form renders.
   */
  async startTuitionFlow() {
    await this.page.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
    try {
      await expect(async () => {
        const alreadyOpen =
          (await this.page.locator('body').innerText()).includes('Sign in to complete the payment') ||
          (await this.page.getByLabel(fieldPatterns.studentName).count()) > 0;
        if (!alreadyOpen) {
          await this.tuitionCard.click();
        }
        const opened =
          (await this.page.locator('body').innerText()).includes('Sign in to complete the payment') ||
          (await this.page.getByLabel(fieldPatterns.studentName).count()) > 0;
        expect(opened).toBe(true);
      }).toPass({ timeout: 25000 });
    } catch (error) {
      const bodyText = (await this.page.locator('body').innerText()).slice(0, 1000);
      throw new Error(`Tuition selection did not open sign-in or details. URL: ${this.page.url()}. Page text: ${bodyText}`, {
        cause: error,
      });
    }
  }

  /**
   * Enter a phone number into the sign-in phone input.
   * @param {string} phone
   */
  async enterPhoneNumber(phone) {
    await this.phoneInput.fill(phone);
  }

  /**
   * Verify entered digits are retained and the Get OTP button is enabled.
   * @param {string} phone
   */
  async expectPhoneNumberAccepted(phone) {
    const enteredDigits = (await this.phoneInput.inputValue()).replace(/\D/g, '');
    expect(enteredDigits).toBe(phone.replace(/\D/g, ''));
    await expect(this.getOtpButton).toBeEnabled();
  }

  /**
   * Fill a phone number and return the observed digit value plus OTP button state.
   * @param {string} phone
   * @returns {Promise<{ expectedDigits: string, enteredDigits: string, otpEnabled: boolean }>}
   */
  async observePhoneNumber(phone) {
    await this.enterPhoneNumber(phone);
    return {
      expectedDigits: phone.replace(/\D/g, ''),
      enteredDigits: (await this.phoneInput.inputValue()).replace(/\D/g, ''),
      otpEnabled: await this.getOtpButton.isEnabled(),
    };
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
   * Verify all required student, institution, beneficiary, and proof fields are visible.
   */
  async expectDetailsForm() {
    for (const fieldName of [
      'studentName',
      'rollNumber',
      'institution',
      'accountHolder',
      'accountNumber',
      'ifsc',
    ]) {
      await expect(await this.getField(fieldName)).toBeVisible();
    }
    await expect(this.proofUpload).toBeVisible();
    await expect(this.saveDetailsButton).toBeVisible();
  }

  /**
   * Fill default valid student and institution details.
   */
  async fillStudentAndInstitutionDetails() {
    await (await this.getField('studentName')).fill('Rahul Sharma');
    await (await this.getField('rollNumber')).fill('21BCE1234');
    await (await this.getField('institution')).fill('Bangalore College');
  }

  /**
   * Fill beneficiary bank account and IFSC details.
   * @param {{ accountNumber?: string, ifsc?: string }} [options]
   */
  async fillBeneficiaryDetails({ accountNumber = '1234567890', ifsc = 'HDFC0001234' } = {}) {
    await (await this.getField('accountHolder')).fill('Bangalore College');
    await (await this.getField('accountNumber')).fill(accountNumber);
    await (await this.getField('ifsc')).fill(ifsc);
  }

  /**
   * Click the Save Payment Details button.
   */
  async saveDetails() {
    await this.saveDetailsButton.click();
  }

  /**
   * Verify either a matching validation message or native HTML5 invalid state is visible.
   * @param {RegExp} pattern
   */
  async expectValidation(pattern) {
    const message = this.page.getByText(pattern).first();
    const nativeInvalidFields = this.page.locator('input:invalid, textarea:invalid, select:invalid');
    await expect(message.or(nativeInvalidFields.first())).toBeVisible();
  }

  /**
   * Read all visible text content from the page body.
   * @returns {Promise<string>}
   */
  async getVisibleText() {
    return this.page.locator('body').innerText();
  }

  /**
   * Attach a minimal valid in-memory PDF as proof of enrollment.
   */
  async attachValidProof() {
    await this.proofUpload.setInputFiles({
      name: 'enrollment-proof.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4\n%%EOF\n'),
    });
  }
}

module.exports = { DEFAULT_TUITION_FEE_URL, TuitionFeePage };
