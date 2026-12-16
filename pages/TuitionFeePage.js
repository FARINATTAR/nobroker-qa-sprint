const { expect } = require('@playwright/test');
const { BasePage } = require('./MehakBasePage');

const DEFAULT_TUITION_FEE_URL = 'https://www.nobroker.in/pay-property-rent-online/';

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

class TuitionFeePage extends BasePage {
  constructor(page) {
    super(page);
    this.url = process.env.TUITION_SANDBOX_URL || process.env.TUITION_FEE_URL || DEFAULT_TUITION_FEE_URL;
    this.tuitionCard = page.locator('#tuition-fee-card');
    this.phoneInput = page.locator('#cx_phone_number');
    this.getOtpButton = page.getByRole('button', { name: 'Get OTP', exact: true });
    this.otpInputs = page.locator('input#otpformRP');
    this.proofUpload = page.locator('input[type="file"]');
    this.saveDetailsButton = page.getByRole('button', { name: /save payment details/i });
  }

  async openEntry() {
    await this.navigate(this.url);
    await expect(this.tuitionCard).toBeVisible();
    await this.page.waitForLoadState('load');
    await this.page.waitForTimeout(300);
  }

  async startTuitionFlow() {
    await this.tuitionCard.click();
    try {
      await expect
        .poll(
          async () =>
            (await this.page.locator('body').innerText()).includes('Sign in to complete the payment') ||
            (await this.page.getByLabel(fieldPatterns.studentName).count()) > 0,
          { timeout: 20000 },
        )
        .toBe(true);
    } catch (error) {
      const bodyText = (await this.page.locator('body').innerText()).slice(0, 1000);
      throw new Error(`Tuition selection did not open sign-in or details. URL: ${this.page.url()}. Page text: ${bodyText}`, {
        cause: error,
      });
    }
  }

  async enterPhoneNumber(phone) {
    await this.phoneInput.fill(phone);
  }

  async expectPhoneNumberAccepted(phone) {
    const enteredDigits = (await this.phoneInput.inputValue()).replace(/\D/g, '');
    expect(enteredDigits).toBe(phone.replace(/\D/g, ''));
    await expect(this.getOtpButton).toBeEnabled();
  }

  async observePhoneNumber(phone) {
    await this.enterPhoneNumber(phone);
    return {
      expectedDigits: phone.replace(/\D/g, ''),
      enteredDigits: (await this.phoneInput.inputValue()).replace(/\D/g, ''),
      otpEnabled: await this.getOtpButton.isEnabled(),
    };
  }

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

  async fillStudentAndInstitutionDetails() {
    await (await this.getField('studentName')).fill('Rahul Sharma');
    await (await this.getField('rollNumber')).fill('21BCE1234');
    await (await this.getField('institution')).fill('Bangalore College');
  }

  async fillBeneficiaryDetails({ accountNumber = '1234567890', ifsc = 'HDFC0001234' } = {}) {
    await (await this.getField('accountHolder')).fill('Bangalore College');
    await (await this.getField('accountNumber')).fill(accountNumber);
    await (await this.getField('ifsc')).fill(ifsc);
  }

  async saveDetails() {
    await this.saveDetailsButton.click();
  }

  async expectValidation(pattern) {
    const message = this.page.getByText(pattern).first();
    const nativeInvalidFields = this.page.locator('input:invalid, textarea:invalid, select:invalid');
    await expect(message.or(nativeInvalidFields.first())).toBeVisible();
  }

  async getVisibleText() {
    return this.page.locator('body').innerText();
  }

  async attachValidProof() {
    await this.proofUpload.setInputFiles({
      name: 'enrollment-proof.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4\n%%EOF\n'),
    });
  }
}

module.exports = { DEFAULT_TUITION_FEE_URL, TuitionFeePage };
