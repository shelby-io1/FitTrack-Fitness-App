# Fitness Tracker

A full-featured React Native (Expo) fitness tracking app with Firebase authentication, dynamic theming, workout planning, diet tracking, and interactive data visualizations.

## Features

### 🔐 Authentication
- Email/password signup and login via Firebase Auth
- Email verification required before access
- Persistent auth state across sessions
- Per-user data isolation — each user's data is scoped by UID in AsyncStorage

### 🏋️ Workout Tracking
- **Add Workout** — log workouts with name, duration, category, notes
- **Auto-calculated calories** — MET-based formula: `MET × weight × (duration / 60)`
- **Workout History** — view, edit, and delete past workouts
- **Weekly Activity Chart** — 7-day calorie burn line chart on Home screen

### 📋 Exercise Library & Workout Plans
- **50+ predefined exercises** across 8 muscle groups (chest, back, shoulders, legs, arms, core, cardio, full body), each with MET value, required equipment, and description
- **4 workout splits**: Push/Pull/Legs (6-day), Upper/Lower (4-day), Full Body (3-day), Bro Split (5-day)
- **Guided Workout Sessions** — step-through mode with per-set tracking, rest timer (with vibration), and auto-progress logging
- **Exercise Browser** — filter by muscle group, search by name

### 🥗 Diet & Nutrition
- **Diet Plans** — create daily meal plans from a 36-item food database
- **Auto carry-forward** — diet plans carry forward to future dates; overrides for specific days
- **Calorie Ring** — SVG ring showing daily calorie progress vs maintenance
- **Macro Tracking** — protein, carbs, and fat grams with animated progress bars
- **Nutrition Insights** — recommended macro split (protein/carbs/fat) based on goal (Lose/Maintain/Gain), compared against actual logged macros
- **Auto Goal Tracking** — logged diet plans automatically increment linked goals (general goals: +1, weight goals: surplus/7700 kg)

### 🎯 Goals
- **General & Weight Goals** — create goals with target values, progress tracking
- **Goal Categories** — cardio, strength, nutrition, habit, weight, general
- **Priority Levels** — high/medium/low with color indicators
- **Target Dates** — optional completion deadlines
- **SVG Progress Rings** — animated circular progress indicators
- **Filter Chips** — filter by all/active/completed
- **Auto-tracking** — goals linked to diet plans auto-advance when diet is logged

### 📊 Analytics
- **Workout Frequency** — 7-day bar chart showing daily workout count
- **Workout Distribution** — pie chart by exercise category
- **Summary Stats** — total workouts, calories, time, goal completion rate
- **All charts re-animate** on screen focus

### 📏 Body Measurements
- Track 7 body parts: waist, left/right arm, chest, hips, left/right thigh
- **Trend Line Charts** — per-body-part measurement over time
- **Measurement History** — full log with change-over-time stats
- Add measurements via simple form input

### 💧 Water Tracking
- Daily water intake logging (ml)
- **Animated fill bar** — horizontal progress toward daily target
- **Weekly water chart** — staggered vertical bars for 7-day view
- Configurable daily water target

### 📐 BMI Calculator
- Calculate BMI from height/weight
- Supports metric (kg/cm) and imperial (lbs/in)
- Visual BMI scale with color-coded segments
- Save BMI records to history

### 🔥 Calorie Calculator
- BMR calculation (Mifflin-St Jeor)
- TDEE estimation with 5 activity levels
- Goal-based calorie targets (lose/maintain/gain)

### 🎨 Theming
- Dark mode (default) and light mode
- System-wide theme toggle from Profile screen
- Dynamic status badges (Beginner → Elite) based on activity

### 📄 Profile
- Display name, email, fitness status
- Weight, height, age management
- Theme toggle (dark/light)
- Logout

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| **React Native** (0.81) | Mobile UI framework |
| **Expo** (SDK 54) | Development platform |
| **Firebase Auth** | Email/password authentication with email verification |
| **React Navigation** (v7) | Stack + Bottom Tab navigation |
| **AsyncStorage** | Local persistence (per-user scoped) |
| **react-native-chart-kit** | Line charts, bar charts, pie charts |
| **react-native-svg** | SVG circles for progress rings |
| **@expo/vector-icons** (Ionicons) | Icon set |
| **Animated API** | Staggered entrance animations for bars, rings, and charts |

## Project Structure

```
src/
├── components/          # Reusable UI (Card, Button, Input)
├── config/
│   └── firebase.js      # Firebase initialization
├── constants/
│   └── theme.js         # Colors, sizes, fonts
├── context/
│   └── AppContext.js     # Global state (auth, data, CRUD operations)
├── data/
│   ├── exercises.js      # 50+ exercise database with MET values
│   └── workoutPlans.js   # 4 predefined workout splits
├── hooks/
│   └── useTheme.js       # Dark/light theme hook
├── navigation/
│   └── AppNavigator.js   # Stack + Tab navigator setup
├── screens/
│   ├── SplashScreen.js
│   ├── OnboardingScreen.js
│   ├── auth/             # Login, Signup, VerifyEmail
│   └── main/             # All main app screens
│       ├── HomeScreen.js
│       ├── WorkoutsScreen.js
│       ├── AddWorkoutScreen.js
│       ├── WorkoutDetailsScreen.js
│       ├── FitnessScreen.js       # Diet tab (goals + diet plans + nutrition)
│       ├── AnalyticsScreen.js
│       ├── ProfileScreen.js
│       ├── ExerciseLibraryScreen.js
│       ├── WorkoutPlansScreen.js
│       ├── WorkoutSessionScreen.js
│       ├── BodyMeasurementsScreen.js
│       ├── AddDietPlanScreen.js
│       ├── BmiScreen.js
│       ├── WaterScreen.js
│       ├── CalorieCalculatorScreen.js
│       └── GoalsScreen.js         # Legacy (no longer imported)
└── storage/
    └── storage.js        # AsyncStorage helpers with per-user key scoping
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) or Android Emulator / Expo Go app

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/fitness-tracker.git
   cd fitness-tracker
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npx expo start
   ```

4. Run on a device:
   - Scan QR code with **Expo Go** (Android/iOS)
   - Press `a` for Android emulator
   - Press `i` for iOS simulator

### Firebase Setup

The app uses a pre-configured Firebase project (`fitness-tracker-app-f5c2f`). To use your own:

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Email/Password** sign-in in Authentication → Sign-in method
3. Replace the config in `src/config/firebase.js`:
   ```js
   const firebaseConfig = {
     apiKey: 'YOUR_API_KEY',
     authDomain: 'YOUR_PROJECT.firebaseapp.com',
     projectId: 'YOUR_PROJECT_ID',
     storageBucket: 'YOUR_PROJECT.firebasestorage.app',
     messagingSenderId: 'YOUR_SENDER_ID',
     appId: 'YOUR_APP_ID',
   };
   ```

## Usage

### First Time
1. Sign up with email/password
2. Verify your email (check inbox)
3. Complete the onboarding
4. Set your weight/height/age in Profile

### Logging a Workout
- Tap **Add Workout** on Home screen or Workouts tab
- Fill in name, duration, category
- Calories auto-calculate from MET × weight × duration
- View history in Workouts tab

### Following a Workout Plan
- Tap **Plans** on Home screen
- Select a plan (e.g., Push/Pull/Legs)
- Tap **Start** on any day
- Follow the guided session: complete sets, rest timer counts down
- Workout auto-logs on completion

### Creating Diet Plans
- Go to **Diet** tab
- Tap **Add Diet Plan** (bottom button)
- Browse 36 foods, set portions, pick a date
- Plans auto-carry-forward to future dates
- Tap a plan card to toggle its log (auto-tracks linked goals)

### Tracking Measurements
- Tap **Measure** on Home screen
- Add body measurements (waist, arms, chest, hips, thighs)
- View trend charts per body part
- Track changes over time

## Architecture Decisions

- **Navigation**: `NavigationContainer key={user ? 'auth' : 'guest'}` forces a full navigation tree remount on auth change, avoiding stale state issues
- **Data Isolation**: All user data keys are suffixed with `_${user.uid}` in AsyncStorage. Global settings (theme, onboarding) remain unscoped
- **Workout Calories**: MET formula uses the user's stored weight: `calories = MET × weight_kg × (duration_min / 60)`
- **Goal Auto-Tracking**: `toggleDietLog` finds all incomplete goals linked to a diet plan. Weight goals increment by `|dailySurplus| / 7700` kg, general goals increment by 1
- **Diet Plan Carry-Forward**: When viewing a date with no plans, the app shows plans from the most recent past date
- **Chart Re-animation**: react-native-chart-kit components only animate on mount. Charts are forced to remount on screen focus via a changing `key` prop
- **Animation Strategy**: Custom bars/rings use `Animated.Value` + `interpolate` with `useFocusEffect` for staggered entrance animations

## License

MIT
