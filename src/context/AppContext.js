import React, { createContext, useState, useEffect, useMemo } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendEmailVerification,
  updateProfile,
  reload,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { STORAGE_KEYS, getStorageKey, getData, saveData } from '../storage/storage';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isOnboardingCompleted, setIsOnboardingCompleted] = useState(false);
  const [workouts, setWorkouts] = useState([]);
  const [goals, setGoals] = useState([]);
  const [waterIntake, setWaterIntake] = useState({});
  const [bmiHistory, setBmiHistory] = useState([]);
  const [settings, setSettings] = useState({ darkMode: true, units: 'kg', notifications: true });
  const [dietPlans, setDietPlans] = useState([]);
  const [dietLogs, setDietLogs] = useState({});
  const [userProfile, setUserProfile] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [dateOffset, setDateOffset] = useState(0);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState(null);
  const [workoutPlans, setWorkoutPlans] = useState([]);
  const [bodyMeasurements, setBodyMeasurements] = useState([]);

  const getSelectedDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + dateOffset);
    return d.toISOString().split('T')[0];
  };

  const selectedDateStr = useMemo(() => getSelectedDate(), [dateOffset]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        await firebaseUser.reload();
        if (firebaseUser.emailVerified) {
          const userData = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
            emailVerified: true,
          };
          setUser(userData);
          await loadUserData(firebaseUser.uid);
        }
      } else {
        setUser(null);
        resetAppContext();
      }
      setIsLoading(false);
    });
    return unsubscribe;
  }, []);

  const loadUserData = async (uid) => {
    try {
      const storedOnboarding = await getData(STORAGE_KEYS.ONBOARDING);
      const storedWorkouts = await getData(getStorageKey('WORKOUTS', uid));
      const storedGoals = await getData(getStorageKey('GOALS', uid));
      const storedWater = await getData(getStorageKey('WATER', uid));
      const storedBmi = await getData(getStorageKey('BMI_HISTORY', uid));
      const storedSettings = await getData(STORAGE_KEYS.SETTINGS);
      const storedDietPlans = await getData(getStorageKey('DIET_PLANS', uid));
      const storedDietLogs = await getData(getStorageKey('DIET_LOGS', uid));
      const storedUserProfile = await getData(getStorageKey('USER_PROFILE', uid));
      const storedWorkoutPlans = await getData(getStorageKey('WORKOUT_PLANS', uid));
      const storedBodyMeasurements = await getData(getStorageKey('BODY_MEASUREMENTS', uid));

      if (storedOnboarding) setIsOnboardingCompleted(storedOnboarding);
      if (storedWorkouts) setWorkouts(storedWorkouts);
      if (storedGoals) setGoals(storedGoals);
      if (storedWater) setWaterIntake(storedWater);
      if (storedBmi) setBmiHistory(storedBmi);
      if (storedSettings) setSettings(storedSettings);
      if (storedDietPlans) setDietPlans(storedDietPlans);
      if (storedDietLogs) setDietLogs(storedDietLogs);
      if (storedUserProfile) setUserProfile(storedUserProfile);
      if (storedWorkoutPlans) setWorkoutPlans(storedWorkoutPlans);
      if (storedBodyMeasurements) setBodyMeasurements(storedBodyMeasurements);
    } catch (e) {
      console.error('Failed to load user data', e);
    }
  };

  const signupUser = async (email, password, displayName) => {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName });
    await sendEmailVerification(credential.user);
    setPendingVerificationEmail(email);
    return email;
  };

  const loginUser = async (email, password) => {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    await credential.user.reload();
    if (!credential.user.emailVerified) {
      await signOut(auth);
      throw new Error('Please verify your email before logging in. Check your inbox.');
    }
    const userData = {
      uid: credential.user.uid,
      email: credential.user.email,
      name: credential.user.displayName || email.split('@')[0],
      emailVerified: true,
    };
    setUser(userData);
    await loadUserData(credential.user.uid);
    return userData;
  };

  const logoutUser = async () => {
    await signOut(auth);
    setUser(null);
    resetAppContext();
  };

  const resendVerificationEmail = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const checkEmailVerified = async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      if (auth.currentUser.emailVerified) {
        setUser({
          uid: auth.currentUser.uid,
          email: auth.currentUser.email,
          name: auth.currentUser.displayName || auth.currentUser.email.split('@')[0],
          emailVerified: true,
        });
        setPendingVerificationEmail(null);
        return true;
      }
    }
    return false;
  };

  const completeOnboarding = async () => {
    setIsOnboardingCompleted(true);
    await saveData(STORAGE_KEYS.ONBOARDING, true);
  };

  const addWorkout = async (workout) => {
    const updated = [workout, ...workouts];
    setWorkouts(updated);
    await saveData(getStorageKey('WORKOUTS', user?.uid), updated);
  };

  const editWorkout = async (updatedWorkout) => {
    const updated = workouts.map(w => w.id === updatedWorkout.id ? updatedWorkout : w);
    setWorkouts(updated);
    await saveData(getStorageKey('WORKOUTS', user?.uid), updated);
  };

  const deleteWorkout = async (id) => {
    const updated = workouts.filter(w => w.id !== id);
    setWorkouts(updated);
    await saveData(getStorageKey('WORKOUTS', user?.uid), updated);
  };

  const addGoal = async (goal) => {
    const updated = [goal, ...goals];
    setGoals(updated);
    await saveData(getStorageKey('GOALS', user?.uid), updated);
  };

  const updateGoal = async (updatedGoal) => {
    const updated = goals.map(g => g.id === updatedGoal.id ? updatedGoal : g);
    setGoals(updated);
    await saveData(getStorageKey('GOALS', user?.uid), updated);
  };

  const deleteGoal = async (id) => {
    const updated = goals.filter(g => g.id !== id);
    setGoals(updated);
    await saveData(getStorageKey('GOALS', user?.uid), updated);
  };

  const updateWater = async (dateStr, amount) => {
    const updated = { ...waterIntake, [dateStr]: amount };
    setWaterIntake(updated);
    await saveData(getStorageKey('WATER', user?.uid), updated);
  };

  const addBmiRecord = async (record) => {
    const updated = [record, ...bmiHistory];
    setBmiHistory(updated);
    await saveData(getStorageKey('BMI_HISTORY', user?.uid), updated);
  };

  const updateSettings = async (newSettings) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    await saveData(STORAGE_KEYS.SETTINGS, updated);
  };

  const updateProfileData = async (profile) => {
    const updated = { ...userProfile, ...profile };
    setUserProfile(updated);
    await saveData(getStorageKey('USER_PROFILE', user?.uid), updated);
  };

  const addDietPlan = async (plan) => {
    const updated = [plan, ...dietPlans];
    setDietPlans(updated);
    await saveData(getStorageKey('DIET_PLANS', user?.uid), updated);
  };

  const editDietPlan = async (updatedPlan) => {
    const updated = dietPlans.map(p => p.id === updatedPlan.id ? updatedPlan : p);
    setDietPlans(updated);
    await saveData(getStorageKey('DIET_PLANS', user?.uid), updated);
  };

  const deleteDietPlan = async (id) => {
    const updated = dietPlans.filter(p => p.id !== id);
    setDietPlans(updated);
    await saveData(getStorageKey('DIET_PLANS', user?.uid), updated);
  };

  const toggleDietLog = async (dateStr, planId) => {
    const current = dietLogs[dateStr] || [];
    const exists = current.includes(planId);
    let updatedLogs;
    if (exists) {
      updatedLogs = { ...dietLogs, [dateStr]: current.filter(id => id !== planId) };
    } else {
      updatedLogs = { ...dietLogs, [dateStr]: [...current, planId] };
    }
    setDietLogs(updatedLogs);
    await saveData(getStorageKey('DIET_LOGS', user?.uid), updatedLogs);

    if (!exists) {
      const plan = dietPlans.find(p => p.id === planId);
      if (plan) {
        const linkedGoals = goals.filter(g => g.dietPlanId === planId && !g.completed);
        for (const goal of linkedGoals) {
          if (goal.type === 'weight') {
            const dailyChange = Math.abs(goal.surplus || 0) / 7700;
            const newProgress = Math.min(goal.progress + dailyChange, goal.target);
            updateGoal({ ...goal, progress: newProgress, completed: newProgress >= goal.target });
          } else {
            const newProgress = goal.direction === 'decrease' ? goal.progress - 1 : goal.progress + 1;
            updateGoal({ ...goal, progress: newProgress, completed: goal.direction === 'decrease' ? newProgress <= goal.target : newProgress >= goal.target });
          }
        }
      }
    }
  };

  const addWorkoutPlan = async (plan) => {
    const updated = [plan, ...workoutPlans];
    setWorkoutPlans(updated);
    await saveData(getStorageKey('WORKOUT_PLANS', user?.uid), updated);
  };

  const deleteWorkoutPlan = async (id) => {
    const updated = workoutPlans.filter(p => p.id !== id);
    setWorkoutPlans(updated);
    await saveData(getStorageKey('WORKOUT_PLANS', user?.uid), updated);
  };

  const addBodyMeasurement = async (record) => {
    const updated = [record, ...bodyMeasurements];
    setBodyMeasurements(updated);
    await saveData(getStorageKey('BODY_MEASUREMENTS', user?.uid), updated);
  };

  const resetAppContext = () => {
    setWorkouts([]);
    setGoals([]);
    setWaterIntake({});
    setBmiHistory([]);
    setDietPlans([]);
    setDietLogs({});
    setUserProfile({});
    setWorkoutPlans([]);
    setBodyMeasurements([]);
    setDateOffset(0);
  };

  return (
    <AppContext.Provider
      value={{
        user, loginUser, logoutUser, signupUser,
        resendVerificationEmail, checkEmailVerified,
        pendingVerificationEmail, setPendingVerificationEmail,
        isOnboardingCompleted, completeOnboarding,
        workouts, addWorkout, editWorkout, deleteWorkout,
        goals, addGoal, updateGoal, deleteGoal,
        waterIntake, updateWater,
        bmiHistory, addBmiRecord,
        dietPlans, addDietPlan, editDietPlan, deleteDietPlan,
        dietLogs, toggleDietLog,
        settings, updateSettings,
        userProfile, updateProfileData,
        workoutPlans, addWorkoutPlan, deleteWorkoutPlan,
        bodyMeasurements, addBodyMeasurement,
        isLoading, resetAppContext,
        dateOffset, setDateOffset, selectedDateStr
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
