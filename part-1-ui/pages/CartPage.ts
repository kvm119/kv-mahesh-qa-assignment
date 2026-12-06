import { expect, type Locator, type Page } from '@playwright/test';
import { parseCurrencyToCents } from '../utils/currency';

export class CartPage {
  private readonly cartHeading: Locator;
  private readonly cartItems: Locator;
  private readonly checkoutButton: Locator;
  private readonly cartBadge: Locator;

  constructor(private readonly page: Page) {
    this.cartHeading = page.getByText('Your Cart', { exact: true });
    this.cartItems = page.locator('.cart_item');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
    this.cartBadge = page.locator('.shopping_cart_badge');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.cartHeading).toBeVisible();
  }

  async expectBadgeCount(count: number): Promise<void> {
    await expect(this.cartBadge).toHaveText(String(count));
  }

  async readItems(): Promise<Array<{ name: string; priceInCents: number }>> {
    const itemCount = await this.cartItems.count();
    const items: Array<{ name: string; priceInCents: number }> = [];

    for (let index = 0; index < itemCount; index += 1) {
      const item = this.cartItems.nth(index);
      const name = await item.locator('.inventory_item_name').innerText();
      const displayedPrice = await item
        .locator('.inventory_item_price')
        .innerText();

      items.push({
        name,
        priceInCents: parseCurrencyToCents(displayedPrice),
      });
    }

    return items;
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
