import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'finlay_auth_access_token';
const REFRESH_TOKEN_KEY = 'finlay_auth_refresh_token';

/**
 * Hardware-backed encrypted token storage on iOS Keychain and Android Keystore.
 * Never store sensitive authentication tokens in plain AsyncStorage.
 */
export const secureTokenStorage = {
  async setTokens(accessToken: string, refreshToken?: string): Promise<void> {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
    }
  },

  async getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  },

  async clearTokens(): Promise<void> {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  },
};
