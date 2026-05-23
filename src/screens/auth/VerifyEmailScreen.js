import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { Button } from '../../components/Button';

const VerifyEmailScreen = ({ navigation, route }) => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const email = route.params?.email || 'your email';
  const { checkEmailVerified, resendVerificationEmail, logoutUser } = useContext(AppContext);
  const [checking, setChecking] = useState(false);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    const interval = setInterval(async () => {
      const verified = await checkEmailVerified();
      if (verified) {
        clearInterval(interval);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleCheck = async () => {
    setChecking(true);
    const verified = await checkEmailVerified();
    setChecking(false);
    if (verified) {
      return;
    }
  };

  const handleResend = async () => {
    await resendVerificationEmail();
    setResent(true);
    setTimeout(() => setResent(false), 3000);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="mail" size={100} color={COLORS.primary} />
        </View>
        <Text style={styles.title}>Verify Your Email</Text>
        <Text style={styles.description}>
          We sent a verification email to:
        </Text>
        <Text style={styles.email}>{email}</Text>
        <Text style={styles.instruction}>
          Click the link in the email to verify your account, then come back and tap the button below.
        </Text>

        <Button
          title={checking ? 'Checking...' : "I've Verified My Email"}
          onPress={handleCheck}
          loading={checking}
          style={styles.checkBtn}
        />

        <TouchableOpacity style={styles.resendBtn} onPress={handleResend}>
          <Ionicons name="refresh" size={18} color={COLORS.textSecondary} />
          <Text style={styles.resendText}>
            {resent ? 'Email sent!' : 'Resend verification email'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.backBtn} onPress={logoutUser}>
          <Text style={styles.backText}>Use a different email</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    padding: SIZES.padding,
  },
  iconContainer: {
    marginBottom: SIZES.padding,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
  },
  title: {
    fontSize: SIZES.huge,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.medium,
    textAlign: 'center',
  },
  description: {
    fontSize: SIZES.medium,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  email: {
    fontSize: SIZES.large,
    color: COLORS.primary,
    fontWeight: 'bold',
    marginVertical: SIZES.small,
    textAlign: 'center',
  },
  instruction: {
    fontSize: SIZES.font,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SIZES.padding,
  },
  checkBtn: {
    marginTop: SIZES.large,
  },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SIZES.padding,
    padding: SIZES.small,
  },
  resendText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.font,
    marginLeft: SIZES.base,
  },
  backBtn: {
    marginTop: SIZES.large,
    padding: SIZES.small,
  },
  backText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.font,
    textDecorationLine: 'underline',
  },
});

export default VerifyEmailScreen;
