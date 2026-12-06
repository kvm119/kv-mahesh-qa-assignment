import { expect, test } from '../fixtures/test-fixtures';
import { testData } from '../test-data/test-data';

test('checkout subtotal and final total match the selected product prices', async ({
  loginPage,
  productsPage,
  cartPage,
  checkoutPage,
}) => {
  const { products, customer } = testData.checkout;

  await loginPage.open();
  await loginPage.signIn(
    testData.standardUser.username,
    testData.standardUser.password,
  );
  await productsPage.expectLoaded();

  const selectedPrices = [];
  for (const productName of products) {
    selectedPrices.push(await productsPage.readProductPriceInCents(productName));
    await productsPage.addProductToCart(productName);
  }

  await productsPage.expectCartCount(products.length);
  await productsPage.openCart();
  await cartPage.expectLoaded();
  await cartPage.expectBadgeCount(products.length);

  const cartItems = await cartPage.readItems();
  expect(cartItems.map((item) => item.name)).toEqual([...products]);

  await cartPage.proceedToCheckout();
  await checkoutPage.enterCustomerInformation(
    customer.firstName,
    customer.lastName,
    customer.postalCode,
  );
  await checkoutPage.expectOverviewLoaded();

  const expectedItemTotal = selectedPrices.reduce(
    (total, price) => total + price,
    0,
  );
  const displayedItemTotal = await checkoutPage.readItemTotalInCents();
  const displayedTax = await checkoutPage.readTaxInCents();
  const displayedFinalTotal = await checkoutPage.readFinalTotalInCents();

  expect(
    displayedItemTotal,
    'The overview item total should equal the sum of selected UI prices.',
  ).toBe(expectedItemTotal);
  expect(
    displayedFinalTotal,
    'The final total should equal the displayed item total plus displayed tax.',
  ).toBe(displayedItemTotal + displayedTax);
});
