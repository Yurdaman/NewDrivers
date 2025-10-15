import React, {useEffect, useRef} from 'react';
import {View, Text, StyleSheet, Animated, Easing} from 'react-native';

interface SplashScreenProps {
  onAnimationComplete: () => void;
}

export function SplashScreen({onAnimationComplete}: SplashScreenProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current; // Заменили rotateAnim на pulseAnim
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Прогресс-бар длится 8 секунд
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 8000,
      useNativeDriver: false,
      easing: Easing.linear,
    }).start();

    // Основная анимация логотипа - 8 секунд
    Animated.sequence([
      // Появление + подъём + масштаб (2 секунды)
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }),
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 1800,
          useNativeDriver: true,
          easing: Easing.out(Easing.back(1.5)),
        }),
      ]),
      // Лёгкое возвращение в нормальный размер (0.5 секунды)
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      // Плавное пульсирующее увеличение буквы "P" (2 секунды)
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3, // Увеличиваем размер
          duration: 1000,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }),
        Animated.timing(pulseAnim, {
          toValue: 1, // Возвращаем к нормальному размеру
          duration: 1000,
          useNativeDriver: true,
          easing: Easing.in(Easing.cubic),
        }),
      ]),
      // Пауза перед завершением (3.5 секунды)
      Animated.delay(3500), // 8000 - (2000 + 500 + 2000) = 3500
    ]).start(() => onAnimationComplete());
  }, []);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        {/* Буква "P" с пульсирующей анимацией */}
        <Animated.View
          style={[
            styles.logo,
            {
              opacity: fadeAnim,
              transform: [
                {scale: scaleAnim},
                {translateY: slideAnim},
              ],
            },
          ]}>
          {/* Отдельная анимация для текста буквы "P" */}
          <Animated.Text 
            style={[
              styles.logoText,
              {
                transform: [{scale: pulseAnim}]
              }
            ]}>
            P
          </Animated.Text>
        </Animated.View>

        {/* Текст — без анимации масштабирования */}
        <Animated.View style={{opacity: fadeAnim}}>
          <Text style={styles.companyName}>PORTUS LOGISTICS GMBH</Text>
          <Text style={styles.subtitle}>Driver Portal</Text>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <View style={styles.progressContainer}>
          <Animated.View style={[styles.progressBar, {width: progressWidth}]} />
        </View>
        <Animated.Text style={[styles.footerText, {opacity: progressAnim}]}>
          Loading your driver portal...
        </Animated.Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 100,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  logoText: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  companyName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 60,
    width: '80%',
    alignItems: 'center',
  },
  progressContainer: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    marginBottom: 18,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#fff',
  },
  footerText: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.8)',
  },
});