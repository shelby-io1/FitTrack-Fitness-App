import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';

import { Input } from '../../components/Input';
import { Button } from '../../components/Button';

const ProfileScreen = ({ navigation }) => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const { user, logoutUser, settings, updateSettings, bmiHistory, addBmiRecord, workouts, goals, userProfile, updateProfileData } = useContext(AppContext);
  const [units, setUnits] = useState(settings?.units || 'kg');
  const [notifications, setNotifications] = useState(settings?.notifications ?? true);
  const [darkMode, setDarkMode] = useState(settings?.darkMode ?? true);

  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState(userProfile?.name || user?.name || '');
  const [editAge, setEditAge] = useState(userProfile?.age?.toString() || '');
  const [editHeight, setEditHeight] = useState(userProfile?.height?.toString() || '');
  const [editWeight, setEditWeight] = useState(userProfile?.weight?.toString() || '');

  const handleSaveProfile = () => {
    const w = parseFloat(editWeight);
    const h = parseFloat(editHeight);

    updateProfileData({
      name: editName,
      age: parseInt(editAge) || null,
      height: h || null,
      weight: w || null,
    });

    if (w > 0 && h > 0) {
      let bmiValue = 0;
      if (units === 'lbs') {
        bmiValue = ((w / (h * h)) * 703).toFixed(1);
      } else {
        const heightInMeters = h / 100;
        bmiValue = (w / (heightInMeters * heightInMeters)).toFixed(1);
      }
      
      let bmiCategory = '';
      if (bmiValue < 18.5) bmiCategory = 'Underweight';
      else if (bmiValue >= 18.5 && bmiValue < 24.9) bmiCategory = 'Normal';
      else if (bmiValue >= 25 && bmiValue < 29.9) bmiCategory = 'Overweight';
      else bmiCategory = 'Obese';

      addBmiRecord({
        id: Date.now().toString(),
        value: bmiValue,
        category: bmiCategory,
        date: new Date().toISOString().split('T')[0]
      });
    }

    setEditModalVisible(false);
  };

  const latestBmi = bmiHistory.length > 0 ? bmiHistory[0].value : 'N/A';

  const workoutCount = (workouts || []).length;
  const completedGoals = (goals || []).filter(g => g.completed).length;
  let userStatus = 'Beginner';
  if (workoutCount >= 50) userStatus = 'Elite';
  else if (workoutCount >= 30) userStatus = 'Advanced';
  else if (workoutCount >= 10) userStatus = 'Dedicated';
  else if (workoutCount >= 1) userStatus = 'Active';
  if (completedGoals >= 3 && userStatus !== 'Elite') {
    const levels = ['Beginner', 'Active', 'Dedicated', 'Advanced', 'Elite'];
    const idx = Math.min(levels.indexOf(userStatus) + 1, levels.length - 1);
    userStatus = levels[idx];
  }

  const handleLogout = () => {
    logoutUser();
  };

  const toggleUnits = () => {
    const newUnit = units === 'kg' ? 'lbs' : 'kg';
    setUnits(newUnit);
    updateSettings({ units: newUnit });
  };

  const toggleNotifications = () => {
    const newVal = !notifications;
    setNotifications(newVal);
    updateSettings({ notifications: newVal });
  };

  const toggleDarkMode = () => {
    const newVal = !darkMode;
    setDarkMode(newVal);
    updateSettings({ darkMode: newVal });
  };

  const SettingRow = ({ icon, title, isSwitch, value, onToggle, onPress, isDestructive }) => (
    <TouchableOpacity 
      style={styles.settingRow} 
      onPress={onPress} 
      disabled={isSwitch}
      activeOpacity={0.7}
    >
      <View style={styles.settingLeft}>
        <Ionicons name={icon} size={24} color={isDestructive ? COLORS.error : COLORS.primary} />
        <Text style={[styles.settingTitle, isDestructive && { color: COLORS.error }]}>{title}</Text>
      </View>
      {isSwitch ? (
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: COLORS.border, true: COLORS.primary }}
          thumbColor={COLORS.text}
        />
      ) : (
        <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <View style={styles.profileSection}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={50} color={COLORS.surface} />
        </View>
        <Text style={styles.name}>{user?.name || 'Athlete'}</Text>
        <Text style={styles.email}>{user?.email || 'user@example.com'}</Text>

        {userProfile?.age ? <Text style={styles.detailText}>Age: {userProfile.age}</Text> : null}
        {userProfile?.height ? <Text style={styles.detailText}>Height: {userProfile.height} {units === 'lbs' ? 'in' : 'cm'}</Text> : null}
        {userProfile?.weight ? <Text style={styles.detailText}>Weight: {userProfile.weight} {units}</Text> : null}

        <TouchableOpacity style={styles.editProfileBtn} onPress={() => setEditModalVisible(true)}>
          <Text style={styles.editProfileText}>Edit Profile</Text>
        </TouchableOpacity>
        
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{latestBmi}</Text>
            <Text style={styles.statLabel}>Current BMI</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{userStatus}</Text>
            <Text style={styles.statLabel}>Status</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.settingsCard}>
          <SettingRow icon="notifications-outline" title="Notifications" isSwitch value={notifications} onToggle={toggleNotifications} />
          <SettingRow icon="moon-outline" title="Dark Mode" isSwitch value={darkMode} onToggle={toggleDarkMode} />
          <SettingRow icon="speedometer-outline" title={`Units (${units})`} onPress={toggleUnits} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.settingsCard}>
          <TouchableOpacity style={styles.logoutRow} onPress={handleLogout} activeOpacity={0.7}>
            <View style={styles.settingLeft}>
              <Ionicons name="log-out-outline" size={24} color={COLORS.error} />
              <Text style={[styles.settingTitle, { color: COLORS.error }]}>Logout</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ height: 100 }} />

      <Modal
        animationType="slide"
        transparent={true}
        visible={isEditModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Input label="Name" value={editName} onChangeText={setEditName} />
              <Input label="Age" keyboardType="numeric" value={editAge} onChangeText={setEditAge} />
              <Input label={`Height (${units === 'lbs' ? 'in' : 'cm'})`} keyboardType="numeric" value={editHeight} onChangeText={setEditHeight} />
              <Input label={`Weight (${units})`} keyboardType="numeric" value={editWeight} onChangeText={setEditWeight} />
              <Button title="Save Profile" onPress={handleSaveProfile} style={{ marginTop: SIZES.base }} />
              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: SIZES.padding,
    marginTop: 40,
    marginBottom: SIZES.padding,
  },
  title: {
    fontSize: SIZES.huge,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: SIZES.padding,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SIZES.base,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  name: {
    fontSize: SIZES.extraLarge,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  email: {
    fontSize: SIZES.font,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  detailText: {
    fontSize: SIZES.font,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  editProfileBtn: {
    marginTop: SIZES.medium,
    paddingHorizontal: SIZES.large,
    paddingVertical: SIZES.small,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  editProfileText: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: SIZES.padding,
    backgroundColor: COLORS.surface,
    padding: SIZES.padding,
    borderRadius: SIZES.radius,
    width: '90%',
    justifyContent: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: SIZES.padding,
  },
  statValue: {
    fontSize: SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: SIZES.small,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  section: {
    paddingHorizontal: SIZES.padding,
    marginBottom: SIZES.padding,
  },
  sectionTitle: {
    fontSize: SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.small,
  },
  settingsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SIZES.medium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingTitle: {
    fontSize: SIZES.medium,
    color: COLORS.text,
    marginLeft: SIZES.medium,
  },
  logoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SIZES.medium,
    borderBottomWidth: 0,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SIZES.padding,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.padding,
  },
  modalTitle: {
    fontSize: SIZES.extraLarge,
    fontWeight: 'bold',
    color: COLORS.text,
  },
});

export default ProfileScreen;
