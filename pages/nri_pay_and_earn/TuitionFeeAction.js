const { expect } = require('@playwright/test');
const { BasePage } = require('./MehakBasePage');
const { DEFAULT_TUITION_FEE_URL, fieldPatterns, TuitionFeeObject } = require('./TuitionFeeObject');

/**
 * Page Actions for the NoBroker Pay Tuition Fees module.
 * Handles selecting the Tuition Fee flow, phone sign-in validation, and fee details entry.
 */
class TuitionFeeAction extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.tuitionFeeObject = new TuitionFeeObject(page);
    this.url = this.tuitionFeeObject.url;
  }

  /**
   * Open the NoBroker Pay entry page and wait for the Tuition Fee card.
   */
  async openEntry() {
    await this.navigate(this.tuitionFeeObject.url);
    await expect(this.tuitionFeeObject.tuitionCard).toBeVisible();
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
          (await this.tuitionFeeObject.body.innerText()).includes('Sign in to complete the payment') ||
          (await this.page.getByLabel(fieldPatterns.studentName).count()) > 0;
        if (!alreadyOpen) {
          await this.tuitionFeeObject.tuitionCard.click();
        }
        const opened =
          (await this.tuitionFeeObject.body.innerText()).includes('Sign in to complete the payment') ||
          (await this.page.getByLabel(fieldPatterns.studentName).count()) > 0;
        expect(opened).toBe(true);
      }).toPass({ timeout: 25000 });
    } catch (error) {
      const bodyText = (await this.tuitionFeeObject.body.innerText()).slice(0, 1000);
      throw new Error(
        `Tuition selection did not open sign-in or details. URL: ${this.page.url()}. Page text: ${bodyText}`,
        { cause: error },
      );
    }
  }

  /**
   * Enter a phone number into the sign-in phone input.
   * @param {string} phone
   */
  async enterPhoneNumber(phone) {
    await this.tuitionFeeObject.phoneInput.fill(phone);
  }

  /**
   * Verify entered digits are retained and the Get OTP button is enabled.
   * @param {string} phone
   */
  async expectPhoneNumberAccepted(phone) {
    const enteredDigits = (await this.tuitionFeeObject.phoneInput.inputValue()).replace(/\D/g, '');
    expect(enteredDigits).toBe(phone.replace(/\D/g, ''));
    await expect(this.tuitionFeeObject.getOtpButton).toBeEnabled();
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
      enteredDigits: (await this.tuitionFeeObject.phoneInput.inputValue()).replace(/\D/g, ''),
      otpEnabled: await this.tuitionFeeObject.getOtpButton.isEnabled(),
    };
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
      await expect(await this.tuitionFeeObject.getField(fieldName)).toBeVisible();
    }
    await expect(this.tuitionFeeObject.proofUpload).toBeVisible();
    await expect(this.tuitionFeeObject.saveDetailsButton).toBeVisible();
  }

  /**
   * Fill default valid student and institution details.
   */
  async fillStudentAndInstitutionDetails() {
    await (await this.tuitionFeeObject.getField('studentName')).fill('Rahul Sharma');
    await (await this.tuitionFeeObject.getField('rollNumber')).fill('21BCE1234');
    await (await this.tuitionFeeObject.getField('institution')).fill('Bangalore College');
  }

  /**
   * Fill beneficiary bank account and IFSC details.
   * @param {{ accountNumber?: string, ifsc?: string }} [options]
   */
  async fillBeneficiaryDetails({ accountNumber = '1234567890', ifsc = 'HDFC0001234' } = {}) {
    await (await this.tuitionFeeObject.getField('accountHolder')).fill('Bangalore College');
    await (await this.tuitionFeeObject.getField('accountNumber')).fill(accountNumber);
    await (await this.tuitionFeeObject.getField('ifsc')).fill(ifsc);
  }

  /**
   * Click the Save Payment Details button.
   */
  async saveDetails() {
    await this.tuitionFeeObject.saveDetailsButton.click();
  }

  /**
   * Verify either a matching validation message or native HTML5 invalid state is visible.
   * @param {RegExp} pattern
   */
  async expectValidation(pattern) {
    const message = this.tuitionFeeObject.validationMessage(pattern);
    await expect(message.or(this.tuitionFeeObject.nativeInvalidFields.first())).toBeVisible();
  }

  /**
   * Read all visible text content from the page body.
   * @returns {Promise<string>}
   */
  async getVisibleText() {
    return this.tuitionFeeObject.body.innerText();
  }

  /**
   * Attach a minimal valid in-memory PDF as proof of enrollment.
   */
  async attachValidProof() {
    await this.tuitionFeeObject.proofUpload.setInputFiles({
      name: 'enrollment-proof.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4\n%%EOF\n'),
    });
  }
}

module.exports = { DEFAULT_TUITION_FEE_URL, TuitionFeeAction };
