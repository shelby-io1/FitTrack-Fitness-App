import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { SIZES } from '../constants/theme';

export const Button = ({ title, onPress, type = 'primary', style, textStyle, loading = false, disabled = false }) => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  return (
    <TouchableOpacity
      style={[
        styles.container,
        type === 'primary' ? styles.primary : styles.secondary,
        disabled && styles.disabled,
        style
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={type === 'primary' ? COLORS.text : COLORS.primary} />
      ) : (
        <Text style={[
          styles.text,
          type === 'primary' ? styles.textPrimary : styles.textSecondary,
          textStyle
        ]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: {
    height: 56,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginVertical: SIZES.base,
  },
  primary: {
    backgroundColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: SIZES.large,
    fontWeight: 'bold',
  },
  textPrimary: {
    color: COLORS.text,
  },
  textSecondary: {
    color: COLORS.primary,
  },
});
