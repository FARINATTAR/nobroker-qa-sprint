class SearchObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Property category tabs on homepage
    this.buyTab = page.locator('label[for="nb-hh-BUY"]');
    this.rentTab = page.locator('label[for="nb-hh-RENT"]');
    this.commercialTab = page.locator('label[for="nb-hh-COMMERCIAL_RENT"]');

    // City selector & landmark search input
    this.cityDropdownButton = page.locator('button[aria-label="Select"]').first();
    this.landmarkInput = page.getByPlaceholder(
      'Search upto 3 localities, societies or landmarks'
    );
    this.suggestionOptions = page.locator('[role="option"]');
    this.removeAnyLandmarkButton = page.locator('button[aria-label^="Remove "]');

    // Homepage Buy sub-filters
    this.bhkTypeDropdown = page.getByRole('button', { name: 'BHK Type' });
    this.propertyStatusDropdown = page.locator('button[aria-label="Property Status"]');

    // Search CTA button
    this.searchButton = page.locator('button', { hasText: /^Search$/ }).first();

    // Results page elements & filters (Buy/Commercial use <article>, Rent uses <h2> listing links)
    this.propertyCards = page.locator('article:visible, h2 a:visible');
    this.resultsHeading = page.locator('h1').first();
    this.sortByContainer = page.locator('#sortingSection');
    this.sortOptionList = page.locator('.nb-select__option');
  }

  /**
   * Returns the city option locator from the opened city dropdown.
   */
  cityOption(cityName) {
    return this.page.locator('li[role="option"]', { hasText: new RegExp(`^${cityName}$`, 'i') });
  }

  /**
   * Returns the remove ('x') button locator for a specific selected landmark chip.
   */
  removeLandmarkButton(landmarkName) {
    return this.page.locator(`button[aria-label*="Remove"][aria-label*="${landmarkName}" i]`).first();
  }

  /**
   * Returns a generic dropdown option locator (used for BHK Type, Property Status, etc.).
   */
  dropdownOption(optionText) {
    return this.page.locator('li[role="option"]', { hasText: new RegExp(`^${optionText}$`, 'i') });
  }

  bhkOption(bhkLabel) {
    const bhkValue = bhkLabel.match(/\d+/)?.[0];
    if (!bhkValue) {
      throw new Error(`Unsupported BHK filter: ${bhkLabel}`);
    }
    return this.page.locator(`div[name="appartment${bhkValue}BHK"]`);
  }

  /**
   * Returns the Furnishing filter label locator on the results page (Full / Semi / None).
   */
  furnishingFilterLabel(furnishingType) {
    const map = {
      full: 'furnishingFull',
      semi: 'furnishingSemi',
      none: 'furnishingNone',
    };
    const forId = map[furnishingType.toLowerCase()];
    return this.page.locator(`label[for="${forId}"]`);
  }

  /**
   * Returns the Furnishing checkbox input locator on the results page.
   */
  furnishingCheckbox(furnishingType) {
    const map = {
      full: 'furnishingFull',
      semi: 'furnishingSemi',
      none: 'furnishingNone',
    };
    return this.page.locator(`#${map[furnishingType.toLowerCase()]}`);
  }

  /**
   * Returns the Parking filter label locator on the results page (2 Wheeler / 4 Wheeler).
   */
  parkingFilterLabel(parkingType) {
    const forId = parkingType.includes('2') ? 'parking_2_wheeler' : 'parking_4_wheeler';
    return this.page.locator(`label[for="${forId}"]`);
  }

  /**
   * Returns the Parking checkbox input locator on the results page.
   */
  parkingCheckbox(parkingType) {
    const forId = parkingType.includes('2') ? 'parking_2_wheeler' : 'parking_4_wheeler';
    return this.page.locator(`#${forId}`);
  }

  /**
   * Returns a Sort By option locator inside the opened Sort By menu.
   */
  sortOption(optionLabel) {
    return this.sortOptionList.filter({ hasText: optionLabel }).first();
  }
}

module.exports = { SearchObject };
