import { expect, test } from '../fixtures/test-fixtures';
import { testData } from '../test-data/test-data';

test('products can be sorted from the lowest price to the highest', async ({
  loginPage,
  productsPage,
}) => {
  await loginPage.open();
  await loginPage.signIn(
    testData.standardUser.username,
    testData.standardUser.password,
  );
  await productsPage.expectLoaded();
  await productsPage.sortByPriceLowToHigh();

  const displayedPrices = await productsPage.readPricesInCents();
  const ascendingPrices = [...displayedPrices].sort((left, right) => left - right);

  expect(displayedPrices.length).toBeGreaterThan(1);
  expect(displayedPrices).toEqual(ascendingPrices);
});
