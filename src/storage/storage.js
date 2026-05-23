import AsyncStorage from '@react-native-async-storage/async-storage';

// Keys
export const STORAGE_KEYS = {
  USER: '@fitness_user',
  ONBOARDING: '@fitness_onboarding',
  WORKOUTS: '@fitness_workouts',
  GOALS: '@fitness_goals',
  WATER: '@fitness_water',
  BMI_HISTORY: '@fitness_bmi',
  SETTINGS: '@fitness_settings',
  DIET_PLANS: '@fitness_diet_plans',
  DIET_LOGS: '@fitness_diet_logs',
  USER_PROFILE: '@fitness_user_profile',
  WORKOUT_PLANS: '@fitness_workout_plans',
  BODY_MEASUREMENTS: '@fitness_body_measurements',
};

// Keys that should be scoped per user UID
const USER_SCOPED_KEYS = new Set([
  'WORKOUTS', 'GOALS', 'WATER', 'BMI_HISTORY',
  'DIET_PLANS', 'DIET_LOGS', 'USER_PROFILE', 'WORKOUT_PLANS', 'BODY_MEASUREMENTS',
]);

// Returns the storage key, scoped to the user if applicable
export const getStorageKey = (keyName, uid) => {
  const baseKey = STORAGE_KEYS[keyName];
  if (!baseKey) throw new Error(`Unknown storage key: ${keyName}`);
  if (uid && USER_SCOPED_KEYS.has(keyName)) {
    return `${baseKey}_${uid}`;
  }
  return baseKey;
};

// Generic Data Functions
export const saveData = async (key, value) => {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, jsonValue);
  } catch (e) {
    console.error(`Error saving data for key ${key}:`, e);
  }
};

export const getData = async (key) => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (e) {
    console.error(`Error reading data for key ${key}:`, e);
    return null;
  }
};

export const updateData = async (key, newValue) => {
  try {
    const jsonValue = JSON.stringify(newValue);
    await AsyncStorage.setItem(key, jsonValue);
  } catch (e) {
    console.error(`Error updating data for key ${key}:`, e);
  }
};

export const deleteData = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
  } catch (e) {
    console.error(`Error deleting data for key ${key}:`, e);
  }
};

export const clearAllData = async () => {
  try {
    await AsyncStorage.clear();
  } catch (e) {
    console.error('Error clearing all data:', e);
  }
};
