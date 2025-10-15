import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  USER_DATA: 'userData',
  REMEMBER_ME: 'rememberMe',
  LAST_LOGIN: 'lastLogin',
};

export const storage = {
  setAuthData: async (
    token: string,
    userData: any,
    rememberMe: boolean = false,
  ) => {
    try {
      const storageOperations = [
        AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token),
        AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData)),
        AsyncStorage.setItem(STORAGE_KEYS.LAST_LOGIN, new Date().toISOString()),
        AsyncStorage.setItem(STORAGE_KEYS.REMEMBER_ME, rememberMe.toString()),
      ];

      await Promise.all(storageOperations);
      console.log('Auth data saved, rememberMe:', rememberMe);
      return true;
    } catch (error) {
      console.log('Error saving auth data:', error);
      return false;
    }
  },

  getAuthData: async () => {
    try {
      const [token, userData, rememberMe] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN),
        AsyncStorage.getItem(STORAGE_KEYS.USER_DATA),
        AsyncStorage.getItem(STORAGE_KEYS.REMEMBER_ME),
      ]);

      return {
        token,
        user: userData ? JSON.parse(userData) : null,
        rememberMe: rememberMe === 'true',
      };
    } catch (error) {
      console.log('Error getting auth data:', error);
      return {token: null, user: null, rememberMe: false};
    }
  },

  clearAuthData: async () => {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.AUTH_TOKEN,
        STORAGE_KEYS.USER_DATA,
        STORAGE_KEYS.LAST_LOGIN,
      ]);
      // REMEMBER_ME не очищаем, чтобы пользователь мог выбрать снова
      return true;
    } catch (error) {
      console.log('Error clearing auth data:', error);
      return false;
    }
  },

  // Исправленная функция проверки
  hasAuthData: async (): Promise<boolean> => {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);

      return !!(token && userData);
    } catch (error) {
      console.log('Error checking auth data:', error);
      return false;
    }
  },

  // Новая функция для получения rememberMe статуса
  getRememberMeStatus: async (): Promise<boolean> => {
    try {
      const rememberMe = await AsyncStorage.getItem(STORAGE_KEYS.REMEMBER_ME);
      return rememberMe === 'true';
    } catch (error) {
      console.log('Error getting rememberMe status:', error);
      return false;
    }
  },
};
