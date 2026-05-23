import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';

const LoginScreen = ({ navigation }) => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { loginUser, resendVerificationEmail } = useContext(AppContext);

  const validate = () => {
    let isValid = true;
    let newErrors = {};

    if (!email) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
      isValid = false;
    }

    if (!password) {
      newErrors.password = 'Password is required';
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await loginUser(email, password);
    } catch (e) {
      const message = e.message;
      if (message.includes('verify your email')) {
        Alert.alert(
          'Email Not Verified',
          message + '\n\nWould you like to resend the verification email?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Resend', onPress: async () => {
                try {
                  await resendVerificationEmail();
                  Alert.alert('Sent', 'Verification email resent. Please check your inbox.');
                } catch (err) {
                  Alert.alert('Error', 'Failed to resend verification email.');
                }
              }
            }
          ]
        );
      } else {
        setErrors({ form: message });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Ionicons name="fitness" size={80} color={COLORS.primary} style={styles.icon} />
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Log in to continue your journey</Text>
        </View>

        <View style={styles.form}>
          {errors.form && (
            <Text style={styles.formError}>{errors.form}</Text>
          )}

          <Input
            label="Email"
            icon="mail"
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={(text) => { setEmail(text); setErrors(prev => ({...prev, email: null, form: null})); }}
            error={errors.email}
          />
          <Input
            label="Password"
            icon="lock-closed"
            placeholder="Enter your password"
            isPassword
            value={password}
            onChangeText={(text) => { setPassword(text); setErrors(prev => ({...prev, password: null, form: null})); }}
            error={errors.password}
          />

          <TouchableOpacity style={styles.forgotPassword} onPress={() => Alert.alert('Coming Soon', 'Password reset will be available in a future update.')}>
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          <Button title="Login" onPress={handleLogin} loading={loading} style={{ marginTop: SIZES.large }} />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={styles.footerLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SIZES.padding,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  icon: {
    marginBottom: SIZES.base,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  title: {
    fontSize: SIZES.huge,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: SIZES.medium,
    color: COLORS.textSecondary,
    marginTop: SIZES.base,
  },
  form: {
    width: '100%',
  },
  formError: {
    color: COLORS.error,
    fontSize: SIZES.font,
    textAlign: 'center',
    marginBottom: SIZES.medium,
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
    padding: SIZES.small,
    borderRadius: SIZES.radius,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: SIZES.base,
  },
  forgotPasswordText: {
    color: COLORS.primary,
    fontSize: SIZES.font,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SIZES.padding,
  },
  footerText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.font,
  },
  footerLink: {
    color: COLORS.primary,
    fontSize: SIZES.font,
    fontWeight: 'bold',
  },
});

export default LoginScreen;
