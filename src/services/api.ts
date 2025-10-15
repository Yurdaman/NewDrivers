import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://192.168.100.23:3000/api';

interface User {
  id?: number | string;
  driverId?: string;
  driverid?: string;
  driverID?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
  vehicle?: string;
  vehicleDepot?: string;
  chassis?: string;
  chassisPlate?: string;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  user?: User;
  token?: string;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

api.interceptors.request.use(
  async config => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.log('Error getting token:', error);
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

const normalizeUserData = (user: User | null): User | null => {
  if (!user) return null;

  return {
    ...user,
    driverId:
      user.driverId ||
      user.driverid ||
      user.driverID ||
      user.id?.toString() ||
      'No Driver ID',
    name:
      user.name ||
      `${user.firstName || ''} ${user.lastName || ''}`.trim() ||
      'No Name',
    phone: user.phone || 'No Phone',
    email: user.email || 'No Email',
    vehicle: user.vehicle || user.vehicleDepot || 'No Vehicle',
    chassis: user.chassis || user.chassisPlate || 'No Chassis',
  };
};

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  repeatPassword: string;
  vehicleDepot: string;
  chassisPlate: string;
  acceptTerms: boolean;
}

interface UpdateProfileData {
  vehicleDepot?: string;
  chassisPlate?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}

export const authAPI = {
  login: async (credentials: LoginCredentials): Promise<ApiResponse> => {
    try {
      const response = await api.post('/auth/login', credentials);

      if (response.data.success && response.data.user) {
        response.data.user = normalizeUserData(response.data.user);
      }

      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  },

  register: async (userData: RegisterData): Promise<ApiResponse> => {
    try {
      const response = await api.post('/auth/register', userData);

      if (response.data.success && response.data.user) {
        response.data.user = normalizeUserData(response.data.user);
      }

      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Registration failed');
    }
  },

  checkEmail: async (email: string): Promise<{exists: boolean}> => {
    try {
      const response = await api.get(`/auth/check-email/${email}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Email check failed');
    }
  },

  verifyToken: async (): Promise<ApiResponse> => {
    try {
      const response = await api.get('/auth/verify');

      if (response.data.success && response.data.user) {
        response.data.user = normalizeUserData(response.data.user);
      }

      return response.data;
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error('Invalid token');
      }
      throw new Error(
        error.response?.data?.message || 'Token verification failed',
      );
    }
  },

  logout: async (): Promise<ApiResponse> => {
    try {
      const response = await api.post('/auth/logout');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Logout failed');
    }
  },

  // Исправленная функция для обновления профиля
  updateUserProfile: async (
    userData: UpdateProfileData,
  ): Promise<ApiResponse> => {
    try {
      console.log('Updating profile with data:', userData);

      const response = await api.put('/auth/profile', userData);

      if (response.data.success && response.data.user) {
        response.data.user = normalizeUserData(response.data.user);
        console.log('Profile updated successfully:', response.data.user);
      }

      return response.data;
    } catch (error: any) {
      console.error('Profile update error:', error);
      throw new Error(error.response?.data?.message || 'Profile update failed');
    }
  },
};
