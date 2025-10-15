import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
} from 'react-native';

interface AvatarProps {
  size: number;
  backgroundColor: string;
  initials: string;
}

const Avatar = ({size, backgroundColor, initials}: AvatarProps) => {
  const style = {
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor,
  };

  return (
    <View style={[avatarStyles.container, style]}>
      <Text style={avatarStyles.text}>{initials}</Text>
    </View>
  );
};

const getAvatarColor = (name: string): string => {
  const hexCode = name
    .split('')
    .reduce(
      (acc: number, char: string) => (acc * char.charCodeAt(0)) % 0xffffff,
      1,
    )
    .toString(16);

  return `#${'0'.repeat(6 - hexCode.length) + hexCode}`;
};

const avatarStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
});

interface ProfileScreenProps {
  onNavigate: (
    screen: string,
    user?: any,
    token?: string,
    rememberMe?: boolean,
    selectionType?: 'vehicle' | 'chassis',
  ) => void;
  onLogout: () => void;
  userData?: any;
}

interface UserData {
  name: string;
  phone: string;
  email: string;
  vehicle: string;
  chassis: string;
  driverId: string;
}

export function ProfileScreen({
  onNavigate,
  onLogout,
  userData,
}: ProfileScreenProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeMenuItem, setActiveMenuItem] = useState('profile');

  console.log('=== ProfileScreen Debug ===');
  console.log('userData:', userData);
  console.log('userData type:', typeof userData);
  console.log('userData keys:', userData ? Object.keys(userData) : 'null');

  const getUserData = (): UserData => {
    if (!userData) {
      console.log('No userData provided, using default');
      return {
        name: 'Petr Pervyi',
        phone: '+49 123 456 789',
        email: 'portus@portus-logistics.de',
        vehicle: 'HHPL1735',
        chassis: 'HHPL1735 Chassi',
        driverId: '1',
      };
    }

    const driverId =
      userData.driverId ||
      userData.driverid ||
      userData.driverID ||
      userData.id?.toString() ||
      'No Driver ID';

    console.log('Driver ID debug:', {
      driverId,
      userDataKeys: Object.keys(userData),
      allUserData: userData,
    });

    const name =
      userData.name ||
      `${userData.firstName || ''} ${userData.lastName || ''}`.trim() ||
      'No Name';
    const phone = userData.phone || 'No Phone';
    const email = userData.email || 'No Email';
    const vehicle = userData.vehicle || userData.vehicleDepot || 'No Vehicle';
    const chassis = userData.chassis || userData.chassisPlate || 'No Chassis';

    console.log('Processed user data:', {
      name,
      phone,
      email,
      vehicle,
      chassis,
      driverId,
    });

    return {
      name,
      phone,
      email,
      vehicle,
      chassis,
      driverId: driverId.toString(),
    };
  };

  const user = getUserData();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleMenuItemPress = (menuItem: string) => {
    setActiveMenuItem(menuItem);
    setIsMenuOpen(false);

    if (menuItem === 'logout') {
      onLogout();
    }
  };

  const menuItems = [
    {id: 'profile', label: 'Мой профиль'},
    {id: 'settings', label: 'Настройки'},
    {id: 'documents', label: 'Документы'},
    {id: 'support', label: 'Поддержка'},
    {id: 'logout', label: 'Выйти'},
  ];

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase();
  };

  return (
    <View style={{flex: 1}}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.menuContainer}>
          <TouchableOpacity style={styles.menuButton} onPress={toggleMenu}>
            <View style={styles.menuIcon}>
              <View style={styles.menuIconLine} />
              <View style={styles.menuIconLine} />
              <View style={styles.menuIconLine} />
            </View>
          </TouchableOpacity>
        </View>

        <Text style={styles.navbarCompanyTitle}>PORTUS LOGISTICS GMBH</Text>

        <Text style={styles.companyTitle}>Driver Portal</Text>

        <View style={styles.profileHeader}>
          <Avatar
            size={80}
            backgroundColor={getAvatarColor(user.name)}
            initials={getInitials(user.name)}
          />
          <Text style={styles.profileName}>{user.name}</Text>
        </View>

        <View style={styles.profileInfo}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Телефон:</Text>
            <Text style={styles.infoValue}>{user.phone}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{user.email}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Машина:</Text>
            <Text style={styles.infoValue}>{user.vehicle}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Шасси:</Text>
            <Text style={styles.infoValue}>{user.chassis}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>ID Водителя:</Text>
            <Text style={styles.infoValue}>{user.driverId}</Text>
          </View>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() =>
              onNavigate(
                'vehicleSelection',
                userData,
                undefined,
                undefined,
                'vehicle',
              )
            }>
            <Text style={styles.actionButtonText}>Поменять Машину</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() =>
              onNavigate(
                'vehicleSelection',
                userData,
                undefined,
                undefined,
                'chassis',
              )
            }>
            <Text style={styles.actionButtonText}>Поменять Шасси</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={isMenuOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsMenuOpen(false)}>
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setIsMenuOpen(false)}>
          <View style={styles.dropdownMenu}>
            {menuItems.map((item, index) => (
              <View key={item.id}>
                <TouchableOpacity
                  style={[
                    styles.menuItem,
                    activeMenuItem === item.id && styles.menuItemActive,
                  ]}
                  onPress={() => handleMenuItemPress(item.id)}>
                  <Text
                    style={[
                      styles.menuItemText,
                      item.id === 'logout' && styles.menuItemTextLogout,
                    ]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>

                {index < menuItems.length - 1 && (
                  <View style={styles.menuDivider} />
                )}
              </View>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  menuContainer: {
    alignSelf: 'flex-start',
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  menuButton: {
    padding: 6,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  menuIcon: {
    width: 20,
    height: 14,
    justifyContent: 'space-between',
  },
  menuIconLine: {
    width: 20,
    height: 2,
    backgroundColor: '#333',
    borderRadius: 1,
  },
  navbarCompanyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 15,
  },
  companyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
    color: '#333',
    marginTop: 10,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 15,
  },
  profileInfo: {
    marginBottom: 30,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  infoValue: {
    fontSize: 16,
    color: '#666',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#e6f2ff',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  actionButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
  },
  dropdownMenu: {
    position: 'absolute',
    top: 80,
    left: 20,
    right: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    zIndex: 1000,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 4,
  },
  menuItemActive: {
    backgroundColor: '#f0f0f0',
  },
  menuItemText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
    fontWeight: '500',
  },
  menuItemTextLogout: {
    color: '#FF3B30',
    fontWeight: '600',
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 8,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 999,
  },
});
