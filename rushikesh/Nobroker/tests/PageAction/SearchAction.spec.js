const { BaseClass } = require('../BaseClass/BaseClassLibrary.spec');
const { SearchObject } = require('../PageObject/SearchObject.spec');

class SearchAction extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').Expect} expect
   */
  constructor(page, expect) {
    super(page, expect);
    this.searchObj = new SearchObject(page);
  }

  /**
   * Opens the NoBroker home page.
   */
  async openHomePage(url = 'https://www.nobroker.in/') {
    await this.launchbrowserandgotourl(url);
    await this.searchObj.landmarkInput.waitFor({ state: 'visible', timeout: 30000 });
  }

  async openBuyResultsPage() {
    const resultsUrl =
      'https://www.nobroker.in/property/sale/bangalore/Indiranagar?' +
      'searchParam=W3sibGF0IjoxMi45NzgzNjkyLCJsb24iOjc3LjY0MDgzNTYsInBsYWNlSWQiOiJDaElKa1FOM0dLUVdyanNSTmhCUUpyaEdEN1UiLCJwbGFjZU5hbWUiOiJJbmRpcmFuYWdhciJ9XQ%3D%3D&' +
      'radius=2.0&city=bangalore&locality=Indiranagar';
    await this.launchbrowserandgotourl(resultsUrl);
    await this.searchObj.propertyCards.first().waitFor({ state: 'visible', timeout: 30000 });
  }

  /**
   * Selects one of the property categories: Buy, Rent, or Commercial.
   */
  async selectPropertyCategory(category) {
    const normalized = category.trim().toLowerCase();
    let categoryId;
    if (normalized === 'buy') {
      categoryId = 'BUY';
      await this.searchObj.buyTab.click();
    } else if (normalized === 'rent') {
      categoryId = 'RENT';
      await this.searchObj.rentTab.click();
    } else if (normalized === 'commercial') {
      categoryId = 'COMMERCIAL_RENT';
      await this.searchObj.commercialTab.click();
    } else {
      throw new Error(`Unsupported property category: ${category}`);
    }
    await this.expect(this.page.locator(`#nb-hh-${categoryId}`)).toBeChecked();
    await this.searchObj.landmarkInput.waitFor({ state: 'visible', timeout: 30000 });
    await this.humanPause(300, 500);
  }

  /**
   * Opens the City dropdown and selects the requested city (e.g., Pune).
   */
  async selectCity(cityName) {
    const cityButton = this.searchObj.cityDropdownButton;
    const cityOpt = this.searchObj.cityOption(cityName);
    await cityButton.waitFor({ state: 'visible', timeout: 30000 });
    if (!(await cityOpt.isVisible().catch(() => false))) {
      await this.humanClick(cityButton);
    }
    await cityOpt.waitFor({ state: 'visible', timeout: 15000 });
    await this.humanClick(cityOpt);

    await this.expect(cityButton).toContainText(cityName);
  }

  /**
   * Types a landmark into the locality search bar with human-like typing
   * and selects the first matching autocomplete suggestion.
   */
  async enterAndSelectLandmark(landmark) {
    await this.humanType(this.searchObj.landmarkInput, landmark, 70);
    const firstSuggestion = this.searchObj.suggestionOptions.first();
    await firstSuggestion.waitFor({ state: 'visible', timeout: 15000 });
    await this.humanClick(firstSuggestion);
    await this.expect(this.searchObj.removeAnyLandmarkButton.first()).toBeVisible({ timeout: 10000 });
  }

  /**
   * Clicks the 'x' remove button on a selected landmark chip and verifies removal.
   */
  async removeSelectedLandmark(landmarkName) {
    const removeBtn = this.searchObj.removeLandmarkButton(landmarkName);
    await this.humanClick(removeBtn);
    await this.expect(this.searchObj.removeAnyLandmarkButton).toHaveCount(0);
  }

  /**
   * Opens the BHK Type dropdown and selects the requested BHK (e.g., '1 BHK').
   */
  async selectBhkType(bhkLabel) {
    const bhkOption = this.searchObj.bhkOption(bhkLabel);
    await this.humanClick(bhkOption);
    await this.expect(bhkOption).toHaveClass(/selected/, { timeout: 10000 });
  }

  /**
   * Opens the Property Status dropdown and selects the requested status (e.g., 'Under Construction').
   */
  async selectPropertyStatus(statusLabel) {
    await this.humanClick(this.searchObj.propertyStatusDropdown);
    await this.humanClick(this.searchObj.dropdownOption(statusLabel));
  }

  /**
   * Clicks the Search button.
   */
  async clickSearch() {
    await this.humanClick(this.searchObj.searchButton);
  }

  /**
   * Verifies that the search results page loaded with property cards.
   */
  async verifyResultsDisplayed(expectedUrlPart) {
    await this.page.waitForURL((url) => url.href.includes(expectedUrlPart), {
      timeout: 30000,
      waitUntil: 'domcontentloaded',
    });
    await this.searchObj.propertyCards.first().waitFor({ state: 'visible', timeout: 25000 });
    const count = await this.searchObj.propertyCards.count();
    this.expect(count).toBeGreaterThan(0);
  }

  /**
   * Selects a Furnishing filter (Full / Semi / None) on the results page.
   */
  async applyFurnishingFilter(furnishingType) {
    const label = this.searchObj.furnishingFilterLabel(furnishingType);
    await this.humanClick(label);
    await this.expect(this.searchObj.furnishingCheckbox(furnishingType)).toBeChecked({ timeout: 10000 });
    await this.humanPause(700, 1200);
    await this.searchObj.propertyCards.first().waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Selects a Parking filter (2 Wheeler / 4 Wheeler) on the results page.
   */
  async applyParkingFilter(parkingType) {
    const label = this.searchObj.parkingFilterLabel(parkingType);
    await this.humanClick(label);
    await this.expect(this.searchObj.parkingCheckbox(parkingType)).toBeChecked({ timeout: 10000 });
    await this.humanPause(700, 1200);
    await this.searchObj.propertyCards.first().waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Opens the Sort By dropdown on the results page and picks the requested sort order.
   */
  async sortResultsBy(sortLabel) {
    await this.humanClick(this.searchObj.sortByContainer);
    const option = this.searchObj.sortOption(sortLabel);
    await this.humanClick(option);
    await this.expect(this.searchObj.sortByContainer).toContainText(sortLabel, { timeout: 10000 });
    await this.humanPause(700, 1200);
    await this.searchObj.propertyCards.first().waitFor({ state: 'visible', timeout: 15000 });
  }
}

module.exports = { SearchAction };
