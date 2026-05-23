import React, { useContext } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { AppContext } from '../context/AppContext';
import { useTheme } from '../hooks/useTheme';

import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import VerifyEmailScreen from '../screens/auth/VerifyEmailScreen';
import HomeScreen from '../screens/main/HomeScreen';
import WorkoutsScreen from '../screens/main/WorkoutsScreen';
import AddWorkoutScreen from '../screens/main/AddWorkoutScreen';
import WorkoutDetailsScreen from '../screens/main/WorkoutDetailsScreen';
import FitnessScreen from '../screens/main/FitnessScreen';
import AnalyticsScreen from '../screens/main/AnalyticsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import AddDietPlanScreen from '../screens/main/AddDietPlanScreen';
import BmiScreen from '../screens/main/BmiScreen';
import WaterScreen from '../screens/main/WaterScreen';
import CalorieCalculatorScreen from '../screens/main/CalorieCalculatorScreen';
import ExerciseLibraryScreen from '../screens/main/ExerciseLibraryScreen';
import WorkoutPlansScreen from '../screens/main/WorkoutPlansScreen';
import WorkoutSessionScreen from '../screens/main/WorkoutSessionScreen';
import BodyMeasurementsScreen from '../screens/main/BodyMeasurementsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  const { colors: COLORS } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopWidth: 0,
          elevation: 10,
          height: 60,
          paddingBottom: 5,
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Workouts') iconName = focused ? 'barbell' : 'barbell-outline';
          else if (route.name === 'Diet') iconName = focused ? 'restaurant' : 'restaurant-outline';
          else if (route.name === 'Analytics') iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
          
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Workouts" component={WorkoutsScreen} />
      <Tab.Screen name="Diet" component={FitnessScreen} />
      <Tab.Screen name="Analytics" component={AnalyticsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

export const AppNavigator = () => {
  const { colors: COLORS } = useTheme();
  const { user, isOnboardingCompleted, isLoading } = useContext(AppContext);

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer key={user ? 'authenticated' : 'guest'} theme={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: COLORS.background }}}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isOnboardingCompleted ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : !user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
            <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen name="AddWorkout" component={AddWorkoutScreen} />
            <Stack.Screen name="WorkoutDetails" component={WorkoutDetailsScreen} />
            <Stack.Screen name="BmiScreen" component={BmiScreen} />
            <Stack.Screen name="WaterScreen" component={WaterScreen} />
            <Stack.Screen name="AddDietPlan" component={AddDietPlanScreen} />
           <Stack.Screen name="CalorieCalculator" component={CalorieCalculatorScreen} />
           <Stack.Screen name="ExerciseLibrary" component={ExerciseLibraryScreen} />
           <Stack.Screen name="WorkoutPlans" component={WorkoutPlansScreen} />
           <Stack.Screen name="WorkoutSession" component={WorkoutSessionScreen} />
           <Stack.Screen name="BodyMeasurements" component={BodyMeasurementsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
