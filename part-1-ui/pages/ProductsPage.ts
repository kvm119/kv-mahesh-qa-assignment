import { expect, type Locator, type Page } from '@playwright/test';
import { parseCurrencyToCents } from '../utils/currency';

export class ProductsPage {
  private readonly productsHeading: Locator;
  private readonly productCards: Locator;
  private readonly sortSelect: Locator;
  private readonly cartBadge: Locator;
  private readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.productsHeading = page.getByText('Products', { exact: true });
    this.productCards = page.locator('.inventory_item');
    this.sortSelect = page.getByRole('combobox', { name: 'Sort products' });
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.cartLink = page.getByRole('button', { name: /^Cart/ });
  }

  async expectLoaded(): Promise<void> {
    await expect(this.productsHeading).toBeVisible();
    await expect(this.productCards.first()).toBeVisible();
  }

  async sortByPriceLowToHigh(): Promise<void> {
    await this.sortSelect.selectOption({ label: 'Price (low to high)' });
  }

  async readPricesInCents(): Promise<number[]> {
    const displayedPrices = await this.page
      .locator('.inventory_item_price')
      .allInnerTexts();

    return displayedPrices.map(parseCurrencyToCents);
  }

  // Match the product card by name instead of positional index
  async addProductToCart(productName: string): Promise<void> {
    const productCard = this.productCards.filter({
      has: this.page.getByText(productName, { exact: true }),
    });

    await expect(productCard).toHaveCount(1);
    await productCard.getByRole('button', { name: 'Add to cart' }).click();
  }

  async readProductPriceInCents(productName: string): Promise<number> {
    const productCard = this.productCards.filter({
      has: this.page.getByText(productName, { exact: true }),
    });
    await expect(productCard).toHaveCount(1);

    const displayedPrice = await productCard
      .locator('.inventory_item_price')
      .innerText();

    return parseCurrencyToCents(displayedPrice);
  }

  async expectCartCount(count: number): Promise<void> {
    await expect(this.cartBadge).toHaveText(String(count));
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
