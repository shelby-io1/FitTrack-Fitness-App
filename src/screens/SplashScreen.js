import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { SIZES } from '../constants/theme';

const SplashScreen = () => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const pulseAnim = new Animated.Value(1);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoContainer, { transform: [{ scale: pulseAnim }] }]}>
        <Ionicons name="fitness" size={100} color={COLORS.primary} style={styles.icon} />
      </Animated.View>
      <Text style={styles.title}>FITTRACK</Text>
      <Text style={styles.subtitle}>Unleash Your Potential</Text>
    </View>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 20,
  },
  icon: {
    marginBottom: SIZES.padding,
  },
  title: {
    fontSize: SIZES.huge,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: 4,
  },
  subtitle: {
    fontSize: SIZES.medium,
    color: COLORS.textSecondary,
    marginTop: SIZES.small,
    letterSpacing: 2,
  },
});

export default SplashScreen;
