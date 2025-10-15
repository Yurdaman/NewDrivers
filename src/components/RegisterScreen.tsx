import React, {useState} from 'react';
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
import {Picker} from '@react-native-picker/picker';
import {authAPI} from '../services/api';
import {storage} from '../utils/storage';

interface RegisterScreenProps {
  onNavigate: (
    screen: string,
    user?: any,
    token?: string,
    rememberMe?: boolean,
    selectionType?: 'vehicle' | 'chassis',
  ) => void;
}

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  repeatPassword: string;
  vehicleDepot: string;
  chassisPlate: string;
  acceptTerms: boolean;
  rememberMe: boolean;
}

const VEHICLE_OPTIONS = [
  'HHPL1735',
  'HHPL1736',
  'HHPL1737',
  'HHPL1738',
  'HHPL1739',
  'HHPL1740',
  'HHPL1741',
  'HHPL1742',
  'HHPL1743',
  'HHPL1744',
];

const CHASSIS_OPTIONS = [
  'HHPL1735 Chassi',
  'HHPL1736 Chassi',
  'HHPL1737 Chassi',
  'HHPL1738 Chassi',
  'HHPL1739 Chassi',
  'HHPL1740 Chassi',
  'HHPL1741 Chassi',
  'HHPL1742 Chassi',
  'HHPL1743 Chassi',
  'HHPL1744 Chassi',
];

export function RegisterScreen({onNavigate}: RegisterScreenProps) {
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    repeatPassword: '',
    vehicleDepot: VEHICLE_OPTIONS[0],
    chassisPlate: CHASSIS_OPTIONS[0],
    acceptTerms: false,
    rememberMe: true,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  const validateForm = (): boolean => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Имя обязательно';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Фамилия обязательна';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email обязателен';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Введите корректный email';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Телефон обязателен';
    }

    if (!formData.password) {
      newErrors.password = 'Пароль обязателен';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Пароль должен быть не менее 6 символов';
    }

    if (formData.password !== formData.repeatPassword) {
      newErrors.repeatPassword = 'Пароли не совпадают';
    }

    if (!formData.vehicleDepot.trim()) {
      newErrors.vehicleDepot = 'Номер машины обязателен';
    }

    if (!formData.chassisPlate.trim()) {
      newErrors.chassisPlate = 'Номер шасси обязателен';
    }

    if (!formData.acceptTerms) {
      newErrors.acceptTerms = 'Необходимо принять условия использования';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await authAPI.register(formData);

      if (response.success && response.token && response.user) {
        Alert.alert('Успех', 'Регистрация прошла успешно!');

        await storage.setAuthData(
          response.token,
          response.user,
          formData.rememberMe,
        );
        console.log('Auth data saved with rememberMe:', formData.rememberMe);

        onNavigate(
          'profile',
          response.user,
          response.token,
          formData.rememberMe,
        );
      } else {
        Alert.alert('Ошибка', response.message || 'Регистрация не удалась');
      }
    } catch (error: any) {
      Alert.alert(
        'Ошибка регистрации',
        error.message || 'Произошла ошибка при регистрации',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const checkEmailAvailability = async (email: string) => {
    if (email && validateEmail(email)) {
      try {
        const response = await authAPI.checkEmail(email);
        if (response.exists) {
          setErrors(prev => ({
            ...prev,
            email: 'Пользователь с таким email уже существует',
          }));
        } else {
          setErrors(prev => ({...prev, email: ''}));
        }
      } catch (error) {
        // Игнорируем ошибки проверки email
      }
    }
  };

  const updateFormData = (field: keyof FormData, value: any) => {
    setFormData(prev => ({...prev, [field]: value}));

    if (errors[field]) {
      setErrors(prev => ({...prev, [field]: ''}));
    }

    if (field === 'email') {
      checkEmailAvailability(value);
    }
  };

  const getInputStyle = (fieldName: string) => {
    if (errors[fieldName]) {
      return [styles.input, styles.inputError];
    }
    return styles.input;
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.companyTitle}>PORTUS LOGISTICS GMBH</Text>
      <Text style={styles.portalTitle}>Driver Portal</Text>
      <Text style={styles.subtitle}>
        Заполните форму чтобы создать учетную запись.
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>Имя (First name)</Text>
        <TextInput
          style={getInputStyle('firstName')}
          value={formData.firstName}
          onChangeText={text => updateFormData('firstName', text)}
          placeholder="Введите ваше имя"
          editable={!isLoading}
        />
        {errors.firstName && (
          <Text style={styles.errorText}>{errors.firstName}</Text>
        )}

        <Text style={styles.label}>Фамилия (Last name)</Text>
        <TextInput
          style={getInputStyle('lastName')}
          value={formData.lastName}
          onChangeText={text => updateFormData('lastName', text)}
          placeholder="Введите вашу фамилию"
          editable={!isLoading}
        />
        {errors.lastName && (
          <Text style={styles.errorText}>{errors.lastName}</Text>
        )}

        <Text style={styles.label}>Логин (Email)</Text>
        <TextInput
          style={getInputStyle('email')}
          value={formData.email}
          onChangeText={text => updateFormData('email', text)}
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!isLoading}
        />
        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

        <Text style={styles.label}>Телефон (Phone)</Text>
        <TextInput
          style={getInputStyle('phone')}
          value={formData.phone}
          onChangeText={text => updateFormData('phone', text)}
          placeholder="+49 (___) ___.___"
          keyboardType="phone-pad"
          editable={!isLoading}
        />
        {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}

        <Text style={styles.label}>Пароль (Password)</Text>
        <TextInput
          style={getInputStyle('password')}
          value={formData.password}
          onChangeText={text => updateFormData('password', text)}
          placeholder="Создайте пароль"
          secureTextEntry
          editable={!isLoading}
        />
        {errors.password && (
          <Text style={styles.errorText}>{errors.password}</Text>
        )}

        <Text style={styles.label}>Повторите пароль (Repeat password)</Text>
        <TextInput
          style={getInputStyle('repeatPassword')}
          value={formData.repeatPassword}
          onChangeText={text => updateFormData('repeatPassword', text)}
          placeholder="Повторите пароль"
          secureTextEntry
          editable={!isLoading}
        />
        {errors.repeatPassword && (
          <Text style={styles.errorText}>{errors.repeatPassword}</Text>
        )}

        <Text style={styles.label}>Номер машины (Vehicle depot)</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={formData.vehicleDepot}
            onValueChange={text => updateFormData('vehicleDepot', text)}
            style={styles.picker}
            enabled={!isLoading}>
            {VEHICLE_OPTIONS.map((vehicle, index) => (
              <Picker.Item key={index} label={vehicle} value={vehicle} />
            ))}
          </Picker>
        </View>
        {errors.vehicleDepot && (
          <Text style={styles.errorText}>{errors.vehicleDepot}</Text>
        )}

        <Text style={styles.label}>Номер Шасси (Chassis plate)</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={formData.chassisPlate}
            onValueChange={text => updateFormData('chassisPlate', text)}
            style={styles.picker}
            enabled={!isLoading}>
            {CHASSIS_OPTIONS.map((chassis, index) => (
              <Picker.Item key={index} label={chassis} value={chassis} />
            ))}
          </Picker>
        </View>
        {errors.chassisPlate && (
          <Text style={styles.errorText}>{errors.chassisPlate}</Text>
        )}

        <View style={styles.rememberContainer}>
          <Switch
            value={formData.rememberMe}
            onValueChange={value => updateFormData('rememberMe', value)}
            trackColor={{false: '#767577', true: '#81b0ff'}}
            thumbColor={formData.rememberMe ? '#007AFF' : '#f4f3f4'}
            disabled={isLoading}
          />
          <Text style={styles.rememberText}>Запомнить меня</Text>
        </View>

        <View style={styles.termsContainer}>
          <Switch
            value={formData.acceptTerms}
            onValueChange={value => updateFormData('acceptTerms', value)}
            trackColor={{false: '#767577', true: '#81b0ff'}}
            disabled={isLoading}
          />
          <Text style={styles.termsText}>Я принимаю условия использования</Text>
        </View>
        {errors.acceptTerms && (
          <Text style={styles.errorText}>{errors.acceptTerms}</Text>
        )}

        <TouchableOpacity
          style={[
            styles.registerButton,
            isLoading && styles.registerButtonDisabled,
          ]}
          onPress={handleRegister}
          disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.registerButtonText}>Зарегистрироваться</Text>
          )}
        </TouchableOpacity>

        <View style={styles.loginRow}>
          <Text style={styles.loginText}>У вас уже есть аккаунт? </Text>
          <TouchableOpacity
            onPress={() => onNavigate('login')}
            disabled={isLoading}>
            <Text style={styles.loginLink}>Войти</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
  inputError: {
    borderColor: '#FF3B30',
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
    marginTop: -10,
    marginBottom: 15,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
  },
  picker: {
    width: '100%',
  },
  rememberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  rememberText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#333',
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  termsText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#333',
  },
  registerButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  registerButtonDisabled: {
    backgroundColor: '#ccc',
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    fontSize: 14,
    color: '#666',
  },
  loginLink: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
});
