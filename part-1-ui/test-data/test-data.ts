import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export interface UserCredentials {
  username: string;
  password: string;
}

export interface LoginCase extends UserCredentials {
  name: string;
  expectedError?: string;
  expectedDestination: 'products' | 'login-error';
}

export interface CheckoutTestData {
  products: readonly string[];
  customer: {
    firstName: string;
    lastName: string;
    postalCode: string;
  };
}

export interface UiTestData {
  standardUser: UserCredentials;
  slowUser: UserCredentials;
  loginCases: readonly LoginCase[];
  checkout: CheckoutTestData;
}

const rawJson = readFileSync(resolve(__dirname, 'test-data.json'), 'utf8');

export const testData: UiTestData = JSON.parse(rawJson) as UiTestData;
