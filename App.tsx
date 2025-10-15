import React, {useState, useEffect} from 'react';
import {View, StyleSheet} from 'react-native';
import {LoginScreen} from './src/components/LoginScreen';
import {RegisterScreen} from './src/components/RegisterScreen';
import {ProfileScreen} from './src/components/ProfileScreen';
import {VehicleSelectionScreen} from './src/components/VehicleSelectionScreen';
import {SplashScreen} from './src/components/SplashScreen';
import {authAPI} from './src/services/api';
import {storage} from './src/utils/storage';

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

// Расширяем тип ScreenType чтобы включить все возможные экраны
type ScreenType = 'login' | 'register' | 'profile' | 'vehicleSelection';

// Создаем общий тип для функции навигации
// Создаем общий тип для функции навигации
type NavigationHandler = (
  screen: string,
  user?: any,
  token?: string,
  rememberMe?: boolean,
  selectionType?: 'vehicle' | 'chassis',
) => void;

function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('login');
  const [isLoading, setIsLoading] = useState(true);
  const [userData, setUserData] = useState<User | null>(null);
  const [selectionType, setSelectionType] = useState<'vehicle' | 'chassis'>(
    'vehicle',
  );

  useEffect(() => {
    checkAuthAndShowSplash();
  }, []);

  const checkAuthAndShowSplash = async () => {
    const minimumSplashTime = 8000;
    const startTime = Date.now();

    try {
      await checkAuthStatus();
    } catch (error) {
      console.log('Auth check failed:', error);
      setCurrentScreen('login');
    } finally {
      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(minimumSplashTime - elapsedTime, 0);

      setTimeout(() => {
        setIsLoading(false);
      }, remainingTime);
    }
  };

  const normalizeUserData = (user: User | null | undefined): User | null => {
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

  const checkAuthStatus = async () => {
    try {
      console.log('🔐 Checking auth status...');

      const rememberMeStatus = await storage.getRememberMeStatus();
      console.log('💾 RememberMe status:', rememberMeStatus);

      if (!rememberMeStatus) {
        console.log('🚫 RememberMe disabled, clearing auth data');
        await storage.clearAuthData();
        setCurrentScreen('login');
        return;
      }

      const hasAuthData = await storage.hasAuthData();
      console.log('📁 Has auth data:', hasAuthData);

      if (!hasAuthData) {
        console.log('❌ No auth data found, going to login');
        setCurrentScreen('login');
        return;
      }

      const {token, user} = await storage.getAuthData();
      console.log('🔑 Stored token exists:', !!token);
      console.log('👤 Stored user exists:', !!user);

      if (!token || !user) {
        console.log('❌ Missing token or user data, going to login');
        await storage.clearAuthData();
        setCurrentScreen('login');
        return;
      }

      try {
        console.log('🔄 Verifying token...');
        const response = await authAPI.verifyToken();

        if (response.success) {
          console.log('✅ Token is valid');
          const normalizedUser = normalizeUserData(response.user);
          setUserData(normalizedUser);
          setCurrentScreen('profile');
        } else {
          console.log('❌ Token verification failed');
          await storage.clearAuthData();
          setCurrentScreen('login');
        }
      } catch (error) {
        console.log('🚫 Token verification error:', error);
        await storage.clearAuthData();
        setCurrentScreen('login');
      }
    } catch (error) {
      console.log('💥 Auth check failed:', error);
      setCurrentScreen('login');
    }
  };

  // ИСПРАВЛЕННАЯ ФУНКЦИЯ handleNavigation
  // ИСПРАВЛЕННАЯ ФУНКЦИЯ handleNavigation
  // ИСПРАВЛЕННАЯ ФУНКЦИЯ handleNavigation - ВЕРНИТЕ СТАРЫЙ ПОРЯДОК ПАРАМЕТРОВ
  const handleNavigation: NavigationHandler = async (
    screen: string,
    user?: any,
    token?: string,
    rememberMe?: boolean,
    selectionTypeParam?: 'vehicle' | 'chassis', // selectionTypeParam должен быть ПОСЛЕДНИМ параметром
  ) => {
    console.log(
      '🧭 Navigation to:',
      screen,
      'selectionTypeParam:',
      selectionTypeParam,
    );

    // Устанавливаем selectionType если он передан
    if (selectionTypeParam) {
      setSelectionType(selectionTypeParam);
      console.log('🎯 Selection type set to:', selectionTypeParam);
    }

    // Обновляем userData если передан новый пользователь
    if (user) {
      const normalizedUser = normalizeUserData(user);
      setUserData(normalizedUser);
      console.log('👤 User data updated:', normalizedUser);
    }

    // Сохраняем auth данные если передан токен
    if (token && user) {
      const normalizedUser = normalizeUserData(user);
      if (rememberMe !== undefined) {
        console.log('💾 Saving auth data with rememberMe:', rememberMe);
        await storage.setAuthData(token, normalizedUser, rememberMe);
      }
    }

    // Приводим screen к типу ScreenType
    setCurrentScreen(screen as ScreenType);
    console.log('✅ Navigation completed to:', screen);
  };

  const handleLogout = async () => {
    try {
      console.log('🚪 Logging out...');
      await authAPI.logout();
    } catch (error) {
      console.log('⚠️ Logout API call failed:', error);
    } finally {
      await storage.clearAuthData();
      setUserData(null);
      setCurrentScreen('login');
      console.log('✅ Logout completed');
    }
  };

  if (isLoading) {
    return <SplashScreen onAnimationComplete={() => {}} />;
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'login':
        return <LoginScreen onNavigate={handleNavigation} />;
      case 'register':
        return <RegisterScreen onNavigate={handleNavigation} />;
      case 'profile':
        return (
          <ProfileScreen
            onNavigate={handleNavigation}
            onLogout={handleLogout}
            userData={userData}
          />
        );
      case 'vehicleSelection':
        return (
          <VehicleSelectionScreen
            onNavigate={handleNavigation}
            userData={userData}
            selectionType={selectionType}
          />
        );
      default:
        return <LoginScreen onNavigate={handleNavigation} />;
    }
  };

  return <View style={styles.app}>{renderScreen()}</View>;
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default App;
