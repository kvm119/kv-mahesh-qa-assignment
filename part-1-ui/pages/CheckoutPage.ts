import { expect, type Locator, type Page } from '@playwright/test';
import { parseCurrencyToCents } from '../utils/currency';

export class CheckoutPage {
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly postalCodeInput: Locator;
  private readonly continueButton: Locator;
  private readonly overviewHeading: Locator;
  private readonly itemTotal: Locator;
  private readonly tax: Locator;
  private readonly finalTotal: Locator;

  constructor(private readonly page: Page) {
    this.firstNameInput = page.getByRole('textbox', { name: 'First Name' });
    this.lastNameInput = page.getByRole('textbox', { name: 'Last Name' });
    this.postalCodeInput = page.getByRole('textbox', {
      name: 'Zip/Postal Code',
    });
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.overviewHeading = page.getByText('Checkout: Overview', {
      exact: true,
    });
    this.itemTotal = page.getByText(/^Item total:/);
    this.tax = page.getByText(/^Tax:/);
    this.finalTotal = page.getByText(/^Total:/);
  }

  async enterCustomerInformation(
    firstName: string,
    lastName: string,
    postalCode: string,
  ): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
    await this.continueButton.click();
  }

  async expectOverviewLoaded(): Promise<void> {
    await expect(this.overviewHeading).toBeVisible();
  }

  private async readAmount(locator: Locator): Promise<number> {
    return parseCurrencyToCents(await locator.innerText());
  }

  async readItemTotalInCents(): Promise<number> {
    return this.readAmount(this.itemTotal);
  }

  async readTaxInCents(): Promise<number> {
    return this.readAmount(this.tax);
  }

  async readFinalTotalInCents(): Promise<number> {
    return this.readAmount(this.finalTotal);
  }
}
