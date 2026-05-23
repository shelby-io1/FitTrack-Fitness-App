import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';

const SignupScreen = ({ navigation }) => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { signupUser } = useContext(AppContext);

  const validate = () => {
    let isValid = true;
    let newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
      isValid = false;
    }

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

  const handleSignup = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await signupUser(email, password, name.trim());
      navigation.replace('VerifyEmail', { email });
    } catch (e) {
      const msg = e.message;
      if (msg.includes('email-already-in-use')) {
        setErrors({ form: 'An account with this email already exists.' });
      } else if (msg.includes('weak-password')) {
        setErrors({ form: 'Password is too weak. Use at least 6 characters.' });
      } else if (msg.includes('invalid-email')) {
        setErrors({ form: 'Please enter a valid email address.' });
      } else {
        setErrors({ form: msg });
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
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Start your fitness journey today</Text>
        </View>

        <View style={styles.form}>
          {errors.form && (
            <Text style={styles.formError}>{errors.form}</Text>
          )}

          <Input
            label="Full Name"
            icon="person"
            placeholder="Enter your name"
            value={name}
            onChangeText={(text) => { setName(text); setErrors(prev => ({...prev, name: null, form: null})); }}
            error={errors.name}
          />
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
            placeholder="Create a password (min 6 chars)"
            isPassword
            value={password}
            onChangeText={(text) => { setPassword(text); setErrors(prev => ({...prev, password: null, form: null})); }}
            error={errors.password}
          />

          <Button title="Sign Up" onPress={handleSignup} loading={loading} style={{ marginTop: SIZES.large }} />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.footerLink}>Log In</Text>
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
    marginBottom: 40,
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

export default SignupScreen;
