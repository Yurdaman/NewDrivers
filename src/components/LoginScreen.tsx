import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import {authAPI} from '../services/api';
import {storage} from '../utils/storage';

// Интерфейс для пользовательских данных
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

interface LoginScreenProps {
  onNavigate: (
    screen: string,
    user?: any,
    token?: string,
    rememberMe?: boolean,
    selectionType?: 'vehicle' | 'chassis',
  ) => void;
}

export function LoginScreen({onNavigate}: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // Загружаем сохраненные данные при монтировании
  useEffect(() => {
    loadSavedData();
  }, []);

  const loadSavedData = async () => {
    try {
      // Загружаем статус rememberMe
      const savedRememberMe = await storage.getRememberMeStatus();
      console.log('Loaded rememberMe status:', savedRememberMe);
      setRememberMe(savedRememberMe);

      // Если rememberMe true, загружаем сохраненные данные пользователя
      if (savedRememberMe) {
        const {user} = await storage.getAuthData();
        if (user && user.email) {
          setEmail(user.email);
          console.log('Loaded saved email:', user.email);
        }
      }
    } catch (error) {
      console.log('Error loading saved data:', error);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Ошибка', 'Пожалуйста, заполните все поля');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert('Ошибка', 'Пожалуйста, введите корректный email');
      return;
    }

    setIsLoading(true);

    try {
      const response = await authAPI.login({email, password});

      console.log('Login response:', JSON.stringify(response, null, 2));

      if (response.success && response.token && response.user) {
        console.log('Login successful, rememberMe:', rememberMe);

        // Сохраняем данные авторизации с учетом rememberMe
        await storage.setAuthData(response.token, response.user, rememberMe);
        console.log('Auth data saved with rememberMe:', rememberMe);

        // Переходим на профиль
        onNavigate('profile', response.user, response.token, rememberMe);
      } else {
        Alert.alert('Ошибка', 'Неверный email или пароль');
      }
    } catch (error: any) {
      console.log('Login error:', error);
      Alert.alert(
        'Ошибка входа',
        error.message || 'Произошла ошибка при входе',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleRememberMeToggle = (value: boolean) => {
    setRememberMe(value);
    console.log('RememberMe toggled to:', value);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.companyTitle}>PORTUS LOGISTICS GMBH</Text>
      <Text style={styles.portalTitle}>Driver Portal</Text>
      <Text style={styles.subtitle}>
        Введите свои учетные данные для входа в систему.
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>Логин (Email)</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Введите ваш email"
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!isLoading}
        />

        <Text style={styles.label}>Пароль (Password)</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Введите ваш пароль"
          secureTextEntry
          editable={!isLoading}
          autoCapitalize="none"
        />

        <View style={styles.rememberRow}>
          <View style={styles.switchContainer}>
            <Switch
              value={rememberMe}
              onValueChange={handleRememberMeToggle}
              trackColor={{false: '#767577', true: '#81b0ff'}}
              thumbColor={rememberMe ? '#007AFF' : '#f4f3f4'}
              disabled={isLoading}
            />
            <Text style={styles.rememberText}>Запомнить меня</Text>
          </View>
          <TouchableOpacity disabled={isLoading}>
            <Text style={styles.forgotPassword}>Забыли Пароль?</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
          onPress={handleLogin}
          disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginButtonText}>Войти</Text>
          )}
        </TouchableOpacity>

        <View style={styles.registerRow}>
          <Text style={styles.registerText}>Нет аккаунта? </Text>
          <TouchableOpacity
            onPress={() => onNavigate('register')}
            disabled={isLoading}>
            <Text style={styles.registerLink}>Создать аккаунт</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loginButtonDisabled: {
    backgroundColor: '#ccc',
  },
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  companyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  portalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
    lineHeight: 20,
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  rememberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rememberText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#333',
  },
  forgotPassword: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  loginButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerText: {
    fontSize: 14,
    color: '#666',
  },
  registerLink: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
});
