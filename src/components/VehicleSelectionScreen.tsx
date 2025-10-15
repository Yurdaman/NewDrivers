import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {Picker} from '@react-native-picker/picker';
import {authAPI} from '../services/api';

interface VehicleSelectionScreenProps {
  onNavigate: (screen: string, user?: any) => void;
  userData?: any;
  selectionType: 'vehicle' | 'chassis';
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

export function VehicleSelectionScreen({
  onNavigate,
  userData,
  selectionType,
}: VehicleSelectionScreenProps) {
  const [selectedVehicle, setSelectedVehicle] = useState(VEHICLE_OPTIONS[0]);
  const [selectedChassis, setSelectedChassis] = useState(CHASSIS_OPTIONS[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Инициализация выбранных значений при загрузке
  useEffect(() => {
    if (userData && !isInitialized) {
      console.log('Initializing with userData:', userData);

      if (selectionType === 'vehicle') {
        const currentVehicle = userData.vehicle || userData.vehicleDepot;
        if (currentVehicle && VEHICLE_OPTIONS.includes(currentVehicle)) {
          setSelectedVehicle(currentVehicle);
        }
      } else {
        const currentChassis = userData.chassis || userData.chassisPlate;
        if (currentChassis && CHASSIS_OPTIONS.includes(currentChassis)) {
          setSelectedChassis(currentChassis);
        }
      }
      setIsInitialized(true);
    }
  }, [userData, selectionType, isInitialized]);

  const handleSelect = async () => {
    setIsLoading(true);

    try {
      const updateData: any = {};

      if (selectionType === 'vehicle') {
        updateData.vehicleDepot = selectedVehicle;
        console.log('Updating vehicle to:', selectedVehicle);
      } else if (selectionType === 'chassis') {
        updateData.chassisPlate = selectedChassis;
        console.log('Updating chassis to:', selectedChassis);
      }

      console.log('Sending update data:', updateData);

      const response = await authAPI.updateUserProfile(updateData);

      if (response.success && response.user) {
        Alert.alert('Успех', 'Данные успешно обновлены!');
        console.log('Profile updated successfully:', response.user);

        // ВАЖНО: Передаем обновленные данные пользователя обратно в профиль
        onNavigate('profile', response.user);
      } else {
        Alert.alert('Ошибка', response.message || 'Не удалось обновить данные');
      }
    } catch (error: any) {
      console.error('Update error:', error);
      Alert.alert('Ошибка', error.message || 'Произошла ошибка при обновлении');
    } finally {
      setIsLoading(false);
    }
  };

  const getTitle = () => {
    return selectionType === 'vehicle' ? 'Выбор машины' : 'Выбор шасси';
  };

  const getDescription = () => {
    return selectionType === 'vehicle'
      ? 'Выберите номер машины из списка'
      : 'Выберите номер шасси из списка';
  };

  const getCurrentValue = () => {
    if (selectionType === 'vehicle') {
      return userData?.vehicle || userData?.vehicleDepot || 'Не выбрано';
    } else {
      return userData?.chassis || userData?.chassisPlate || 'Не выбрано';
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.companyTitle}>PORTUS LOGISTICS GMBH</Text>
      <Text style={styles.portalTitle}>Driver Portal</Text>

      <View style={styles.header}>
        <Text style={styles.title}>{getTitle()}</Text>
        <Text style={styles.description}>{getDescription()}</Text>

        <View style={styles.currentValueContainer}>
          <Text style={styles.currentValueLabel}>Текущее значение:</Text>
          <Text style={styles.currentValue}>{getCurrentValue()}</Text>
        </View>
      </View>

      <View style={styles.pickerContainer}>
        {selectionType === 'vehicle' ? (
          <>
            <Text style={styles.label}>Номер машины (Vehicle depot)</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={selectedVehicle}
                onValueChange={setSelectedVehicle}
                style={styles.picker}
                enabled={!isLoading}>
                {VEHICLE_OPTIONS.map((vehicle, index) => (
                  <Picker.Item key={index} label={vehicle} value={vehicle} />
                ))}
              </Picker>
            </View>
            <Text style={styles.selectedValue}>Выбрано: {selectedVehicle}</Text>
          </>
        ) : (
          <>
            <Text style={styles.label}>Номер шасси (Chassis plate)</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={selectedChassis}
                onValueChange={setSelectedChassis}
                style={styles.picker}
                enabled={!isLoading}>
                {CHASSIS_OPTIONS.map((chassis, index) => (
                  <Picker.Item key={index} label={chassis} value={chassis} />
                ))}
              </Picker>
            </View>
            <Text style={styles.selectedValue}>Выбрано: {selectedChassis}</Text>
          </>
        )}
      </View>

      <TouchableOpacity
        style={[styles.selectButton, isLoading && styles.selectButtonDisabled]}
        onPress={handleSelect}
        disabled={isLoading}>
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.selectButtonText}>Выбрать</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => onNavigate('profile', userData)}
        disabled={isLoading}>
        <Text style={styles.backButtonText}>Назад к профилю</Text>
      </TouchableOpacity>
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
    marginBottom: 30,
    color: '#333',
  },
  header: {
    marginBottom: 30,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    lineHeight: 20,
    marginBottom: 15,
  },
  currentValueContainer: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  currentValueLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 5,
  },
  currentValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  pickerContainer: {
    marginBottom: 30,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: '#f9f9f9',
  },
  picker: {
    width: '100%',
  },
  selectedValue: {
    fontSize: 14,
    color: '#007AFF',
    textAlign: 'center',
    fontWeight: '500',
  },
  selectButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  selectButtonDisabled: {
    backgroundColor: '#ccc',
  },
  selectButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
  },
});
