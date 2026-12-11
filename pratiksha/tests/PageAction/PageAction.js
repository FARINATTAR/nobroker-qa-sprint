const BaseLibrary = require('../BaseLibrary/BaseLibrary');

class PageAction extends BaseLibrary {
  async fillFields(fields) {
    for (const { locator, value } of fields) {
      if (value !== undefined) {
        await this.fillInput(locator, value);
      }
    }
  }

  async selectDropdownOption(locator, label) {
    await this.selectByLabel(locator, label);
  }

  async submitForm(submitButton) {
    await this.click(submitButton);
  }
}

module.exports = PageAction;
