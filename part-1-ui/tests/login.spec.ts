import { test } from '../fixtures/test-fixtures';
import { testData } from '../test-data/test-data';

for (const loginCase of testData.loginCases) {
  test(loginCase.name, async ({ loginPage, productsPage }) => {
    await loginPage.open();
    await loginPage.signIn(loginCase.username, loginCase.password);

    if (loginCase.expectedDestination === 'products') {
      await productsPage.expectLoaded();
      return;
    }

    if (!loginCase.expectedError) {
      throw new Error(`Login case "${loginCase.name}" needs an expected error.`);
    }

    await loginPage.expectError(loginCase.expectedError);
  });
}
