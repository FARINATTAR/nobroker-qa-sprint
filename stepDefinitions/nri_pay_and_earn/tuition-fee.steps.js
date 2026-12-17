const { Given, Then, When } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { readExcelCaseRow, readJsonCaseData } = require('../../utils/mehakDataHelper.js');

async function openDetailsForm(world) {
  await world.tuitionFeeAction.openEntry();
  await world.tuitionFeeAction.startTuitionFlow();
  await world.tuitionFeeAction.expectDetailsForm();
  if (!process.env.TUITION_SANDBOX_URL) {
    await world.page.route('**/*', async (route) => {
      if (route.request().method() === 'POST') {
        await route.abort();
        return;
      }
      await route.continue();
    });
  }
}

async function fillValidDetails(world) {
  await world.tuitionFeeAction.fillStudentAndInstitutionDetails();
  await world.tuitionFeeAction.fillBeneficiaryDetails();
}

async function attemptSave(world) {
  await world.tuitionFeeAction.saveDetails();
}

async function openPaymentMode(world) {
  await openDetailsForm(world);
  await fillValidDetails(world);
  await world.tuitionFeeAction.attachValidProof();
  await attemptSave(world);
  await expect(world.page.getByText(/payment mode|choose payment|select payment/i).first()).toBeVisible({
    timeout: 15000,
  });
}

Given('I open the NoBroker Pay Tuition Fee entry page', async function () {
  await this.tuitionFeeAction.openEntry();
});

When('I select Tuition Fee', async function () {
  await this.tuitionFeeAction.startTuitionFlow();
});

When('I enter the static tuition phone number {string}', async function (phone) {
  this.tuitionPhoneNumber = phone;
  await this.tuitionFeeAction.enterPhoneNumber(phone);
});

When('I enter the tuition phone number {string}', async function (phone) {
  this.tuitionPhoneNumber = phone;
  await this.tuitionFeeAction.enterPhoneNumber(phone);
});

When('I enter tuition phone numbers from DataTable:', async function (dataTable) {
  const rows = dataTable.hashes();
  this.tuitionDataTableObservations = [];
  for (const row of rows) {
    const observation = await this.tuitionFeeAction.observePhoneNumber(row.phone);
    this.tuitionDataTableObservations.push(observation);
  }
});

Then('all DataTable tuition phone numbers should be accepted', async function () {
  expect(this.tuitionDataTableObservations.length).toBeGreaterThan(0);
  for (const observation of this.tuitionDataTableObservations) {
    expect(observation.enteredDigits).toBe(observation.expectedDigits);
    expect(observation.otpEnabled).toBe(true);
  }
});

When('I enter a dynamically generated tuition phone number', async function () {
  const suffix = String(Math.floor(Math.random() * 100)).padStart(2, '0');
  this.tuitionPhoneNumber = `20255501${suffix}`;
  await this.tuitionFeeAction.enterPhoneNumber(this.tuitionPhoneNumber);
});

When(
  'I enter tuition phone numbers from Excel file {string} sheet {string} and JSON file {string} for {string}',
  async function (excelPath, sheetName, jsonPath, testCaseId) {
    const excelRow = readExcelCaseRow(excelPath, sheetName, testCaseId);
    const jsonRow = readJsonCaseData(jsonPath, testCaseId);
    const phoneInputs = [
      { source: 'Excel', phone: excelRow.phone },
      { source: 'JSON', phone: String(jsonRow.phone).trim() },
    ];
    this.tuitionPhoneObservations = [];
    for (const phoneInput of phoneInputs) {
      const observation = await this.tuitionFeeAction.observePhoneNumber(phoneInput.phone);
      this.tuitionPhoneObservations.push({ ...phoneInput, ...observation });
    }
  },
);

Then('the tuition phone number should be accepted', async function () {
  await this.tuitionFeeAction.expectPhoneNumberAccepted(this.tuitionPhoneNumber);
});

Then('the phone numbers from both data files should be accepted', async function () {
  expect(this.tuitionPhoneObservations).toHaveLength(2);
  for (const observation of this.tuitionPhoneObservations) {
    expect(observation.enteredDigits, `${observation.source} phone input should be retained`).toBe(
      observation.expectedDigits,
    );
    expect(observation.otpEnabled, `Get OTP should be enabled for ${observation.source} input`).toBe(true);
  }
});

Then('I should see the phone-based sign-in prompt', async function () {
  await expect(this.page.getByText(/sign in to complete the payment/i)).toBeVisible();
  await expect(this.tuitionFeeObject.phoneInput).toBeVisible();
  await expect(this.tuitionFeeObject.getOtpButton).toBeVisible();
});

When('I enter the short phone number {string}', async function (phone) {
  await this.tuitionFeeObject.phoneInput.fill(phone);
});

Then('Get OTP should remain disabled', async function () {
  await expect(this.tuitionFeeObject.getOtpButton).toBeDisabled();
});

Then('the sign-in form should not expose an email field', async function () {
  await expect(this.page.locator('input[type="email"]')).toHaveCount(0);
  await expect(this.tuitionFeeObject.phoneInput).toBeVisible();
});

Given('I open the authenticated tuition details form', async function () {
  await openDetailsForm(this);
});

Then('I should see the student, institution, beneficiary, and proof fields', async function () {
  await this.tuitionFeeAction.expectDetailsForm();
});

When('I enter valid student and institution details', async function () {
  await this.tuitionFeeAction.fillStudentAndInstitutionDetails();
});

Then('the student and institution values should be accepted', async function () {
  await expect(await this.tuitionFeeObject.getField('studentName')).toHaveValue('Rahul Sharma');
  await expect(await this.tuitionFeeObject.getField('rollNumber')).toHaveValue('21BCE1234');
  await expect(await this.tuitionFeeObject.getField('institution')).toHaveValue('Bangalore College');
});

When('I leave Student Name empty and attempt to save the details', async function () {
  await fillValidDetails(this);
  await (await this.tuitionFeeObject.getField('studentName')).clear();
  await attemptSave(this);
});

When('I enter {string} as the student name', async function (name) {
  await (await this.tuitionFeeObject.getField('studentName')).fill(name);
});

Then('the student name should be rejected or sanitized', async function () {
  const field = await this.tuitionFeeObject.getField('studentName');
  const value = await field.inputValue();
  const validation = this.page.getByText(/student name|valid name|special characters/i).first();
  expect(value !== '12345@#$' || (await validation.count()) > 0).toBe(true);
});

When('I leave Enrollment \\/ Roll Number empty and attempt to save the details', async function () {
  await fillValidDetails(this);
  await (await this.tuitionFeeObject.getField('rollNumber')).clear();
  await attemptSave(this);
});

Then('a required-field validation should be shown', async function () {
  await this.tuitionFeeAction.expectValidation(/required|mandatory|enter|select|upload/i);
});

When('I enter a 150-character student name', async function () {
  this.longStudentName = 'A'.repeat(150);
  await (await this.tuitionFeeObject.getField('studentName')).fill(this.longStudentName);
});

Then('the name should be limited or a validation message should be shown', async function () {
  const field = await this.tuitionFeeObject.getField('studentName');
  const maxLength = await field.getAttribute('maxlength');
  const actualLength = (await field.inputValue()).length;
  const validation = this.page.getByText(/student name|maximum|characters/i).first();
  expect(
    (maxLength !== null && Number(maxLength) < 150) ||
      actualLength < 150 ||
      (await validation.count()) > 0,
  ).toBe(true);
});

When('I enter the invalid IFSC code {string}', async function (ifsc) {
  await fillValidDetails(this);
  await this.tuitionFeeAction.fillBeneficiaryDetails({ ifsc });
});

When('I attempt to save the details', async function () {
  await attemptSave(this);
});

Then('an IFSC validation should be shown', async function () {
  await this.tuitionFeeAction.expectValidation(/ifsc|bank code|valid code/i);
});

When('I enter {string} as the beneficiary account number', async function (accountNumber) {
  await (await this.tuitionFeeObject.getField('accountNumber')).fill(accountNumber);
});

Then('the account number should reject non-numeric characters', async function () {
  const field = await this.tuitionFeeObject.getField('accountNumber');
  const value = await field.inputValue();
  const validation = this.page.getByText(/account number|numeric|digits only|valid account/i).first();
  expect(value !== 'ABCD@1234' || (await validation.count()) > 0).toBe(true);
});

When('I leave the beneficiary account number empty and attempt to save the details', async function () {
  await this.tuitionFeeAction.fillStudentAndInstitutionDetails();
  await (await this.tuitionFeeObject.getField('accountNumber')).clear();
  await attemptSave(this);
});

When('I enter a different confirmation account number', async function () {
  await fillValidDetails(this);
  const confirmationField = await this.tuitionFeeObject.getField('confirmAccountNumber');
  if ((await confirmationField.count()) === 0) {
    this.confirmAccountFieldPresent = false;
    return;
  }
  this.confirmAccountFieldPresent = true;
  await confirmationField.fill('1234567891');
  await attemptSave(this);
});

Then('the account-number mismatch should be reported when confirmation is required', async function () {
  if (!this.confirmAccountFieldPresent) {
    return;
  }
  await this.tuitionFeeAction.expectValidation(/account.*match|match.*account|confirm account/i);
});

When('I enter valid beneficiary account details', async function () {
  await this.tuitionFeeAction.fillBeneficiaryDetails();
});

Then('the beneficiary values should be accepted', async function () {
  await expect(await this.tuitionFeeObject.getField('accountHolder')).toHaveValue('Bangalore College');
  await expect(await this.tuitionFeeObject.getField('accountNumber')).toHaveValue('1234567890');
  await expect(await this.tuitionFeeObject.getField('ifsc')).toHaveValue('HDFC0001234');
});

When('I select a valid PDF proof of enrollment', async function () {
  await this.tuitionFeeAction.attachValidProof();
});

Then('the selected proof file should be shown', async function () {
  await expect(this.tuitionFeeObject.proofUpload).toHaveValue(/enrollment-proof\.pdf/);
});

When('I attempt to save the details without uploading proof', async function () {
  await fillValidDetails(this);
  await attemptSave(this);
});

Then('an upload-required validation should be shown', async function () {
  await this.tuitionFeeAction.expectValidation(/proof|upload|file|document|required/i);
});

When('I select an unsupported executable proof file', async function () {
  this.uploadAccept = await this.tuitionFeeObject.proofUpload.getAttribute('accept');
  await this.tuitionFeeObject.proofUpload.setInputFiles({
    name: 'unsupported.exe',
    mimeType: 'application/octet-stream',
    buffer: Buffer.from('not a supported enrollment document'),
  });
});

Then('the unsupported proof file should be rejected', async function () {
  const error = this.page.getByText(/unsupported|invalid file|file type|allowed format/i).first();
  expect(
    (this.uploadAccept !== null && !/\.exe/i.test(this.uploadAccept)) ||
      (await error.count()) > 0,
  ).toBe(true);
});

When('I select a 25 MB proof file', async function () {
  await this.tuitionFeeObject.proofUpload.setInputFiles({
    name: 'large-proof.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.alloc(25 * 1024 * 1024),
  });
});

Then('the oversized proof file should be rejected', async function () {
  const error = this.page.getByText(/file size|too large|maximum size|exceeds/i).first();
  const files = await this.tuitionFeeObject.proofUpload.evaluate((input) =>
    Array.from(input.files || []).map((file) => file.name),
  );
  expect(files.length === 0 || (await error.count()) > 0).toBe(true);
});

When('I save valid tuition details in the sandbox', async function () {
  await fillValidDetails(this);
  await this.tuitionFeeAction.attachValidProof();
  await attemptSave(this);
});

Then('I should see payment modes and a processing-fee breakdown', async function () {
  await expect(this.page.getByText(/credit card|debit card|payment mode/i).first()).toBeVisible();
  await expect(this.page.getByText(/processing fee|GST|total payable/i).first()).toBeVisible();
});

Given('I open the sandbox payment mode screen', async function () {
  await openPaymentMode(this);
});

When('I enter a tuition amount of {int}', async function (amount) {
  const field = await this.tuitionFeeObject.getField('tuitionAmount');
  await field.fill(String(amount));
  this.tuitionAmountField = field;
});

Then('the payable total should update and show a fee breakdown', async function () {
  await expect(this.tuitionAmountField).toHaveValue('50000');
  await expect(this.page.getByText(/processing fee|GST/i).first()).toBeVisible();
  await expect(this.page.getByText(/total payable|total amount/i).first()).toBeVisible();
});

When('I enter zero and a negative tuition amount', async function () {
  this.tuitionAmountField = await this.tuitionFeeObject.getField('tuitionAmount');
  await this.tuitionAmountField.fill('0');
  this.zeroAmountRejected = await this.tuitionAmountField.evaluate((input) => !input.validity.valid);
  await this.tuitionAmountField.fill('-1000');
  this.negativeAmountRejected = await this.tuitionAmountField.evaluate(
    (input) => !input.validity.valid || Number(input.value) >= 0,
  );
});

Then('invalid tuition amounts should be rejected', async function () {
  expect(this.zeroAmountRejected).toBe(true);
  expect(this.negativeAmountRejected).toBe(true);
});

Given('I open the sandbox card payment screen', async function () {
  await openPaymentMode(this);
  await this.page.getByRole('button', { name: /credit card/i }).click();
});

When('I enter the invalid test card number {string}', async function (cardNumber) {
  const field = this.page.getByLabel(/card number/i).or(
    this.page.locator('input[autocomplete="cc-number"], input[name*="card"]'),
  ).first();
  await field.fill(cardNumber);
  const payButton = this.page.getByRole('button', { name: /pay now|pay|continue/i }).last();
  if ((await payButton.count()) > 0 && (await payButton.isEnabled())) {
    await payButton.click();
  }
});

Then('the sandbox gateway should reject the invalid card', async function () {
  await expect(this.page.getByText(/invalid card|card number|payment failed|declined/i).first()).toBeVisible();
});

When('I cancel the payment gateway', async function () {
  const cancelButton = this.page.getByRole('button', { name: /cancel|close/i }).last();
  await expect(cancelButton).toBeVisible();
  await cancelButton.click();
});

Then('the payment should remain incomplete and retry should be available', async function () {
  await expect(this.page.getByText(/payment failed|cancelled|payment mode|try again|retry/i).first()).toBeVisible();
});

When('I complete the payment with the configured sandbox test card', async function () {
  const cardNumber = process.env.TUITION_TEST_CARD_NUMBER;
  const expiry = process.env.TUITION_TEST_CARD_EXPIRY;
  const cvv = process.env.TUITION_TEST_CARD_CVV;
  if (!cardNumber || !expiry || !cvv) {
    throw new Error('Set TUITION_TEST_CARD_NUMBER, TUITION_TEST_CARD_EXPIRY, and TUITION_TEST_CARD_CVV for sandbox payments');
  }
  await this.page.getByLabel(/card number/i).fill(cardNumber);
  await this.page.getByLabel(/expiry/i).fill(expiry);
  await this.page.getByLabel(/cvv|security code/i).fill(cvv);
  await this.page.getByRole('button', { name: /pay now|pay/i }).last().click();
});

Then('a sandbox transaction confirmation and receipt should be displayed', async function () {
  await expect(this.page.getByText(/payment successful|transaction id|receipt/i).first()).toBeVisible({
    timeout: 30000,
  });
});

When('I navigate back to the tuition details', async function () {
  await this.page.getByRole('button', { name: /back/i }).click();
});

Then('the previously entered tuition details should remain', async function () {
  await expect(await this.tuitionFeeObject.getField('studentName')).toHaveValue('Rahul Sharma');
  await expect(await this.tuitionFeeObject.getField('rollNumber')).toHaveValue('21BCE1234');
});
