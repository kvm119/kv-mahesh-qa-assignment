import { test } from '../fixtures/test-fixtures';
import { testData } from '../test-data/test-data';

test('performance_glitch_user eventually reaches the product list', async ({
  loginPage,
  productsPage,
}) => {
  await loginPage.open();
  await loginPage.signIn(testData.slowUser.username, testData.slowUser.password);
  await productsPage.expectLoaded();
});
