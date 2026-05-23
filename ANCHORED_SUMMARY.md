## Goal
- Build a React Native Expo fitness tracker with Firebase auth, dynamic theming, automatic diet-to-goal tracking, and animated charts/bars/rings throughout.

## Constraints & Preferences
- Only verified emails via Firebase Auth
- Logout must reliably navigate to Login screen (done via NavigationContainer key swap)
- Goal progress must be fully automatic from diet logging — no manual +1 for weight goals or any goal linked to a diet plan
- Diet plans auto-carry forward to future dates; user creates override for specific days
- All bars (vertical/horizontal), charts, and rings must animate from 0 to target with staggered delays on screen focus
- Dark/light mode toggle supported
- Real Firebase project credentials: `fitness-tracker-app-f5c2f`

## Progress
### Done
- Firebase config at `src/config/firebase.js` with real project (`fitness-tracker-app-f5c2f`)
- Full Firebase Auth flow (signup/login/verify/logout) in AppContext + auth screens
- Theme system: COLORS_DARK/COLORS_LIGHT in theme.js, useTheme() hook, wrapped in App.js
- All 18+ files use `const { colors: COLORS } = useTheme()` with `const createStyles = (COLORS) => StyleSheet.create({...})`
- Fixed onboarding scroll handler, removed Reset/Export from Profile, fixed logout via NavigationContainer key
- Dark mode toggle in ProfileScreen, dynamic status (Beginner/Elite via workout count + goals)
- Auto-calc calories in AddWorkoutScreen: `MET × weight × (duration/60)`
- Animated water fill (WaterScreen) + staggered weekly water bars (HomeScreen)
- Diet Plans module: food database (36 foods), AddDietPlanScreen, CRUD in AppContext
- CalorieCalculatorScreen (BMR/TDEE/goal)
- Linked diet plans to goals, toggleDietLog auto-updates goals
- Merged "Fitness" tab (now "Diet" tab) combining goals + diet plans + projection charts
- Rewrote FitnessScreen with SVG calorie ring, macro bars (protein/carbs/fat), weight projection bar charts (8-week), weekly kg change badges, expanded food list on diet cards
- Enhanced goals: SVG progress rings, priority bar (high/medium/low), category icons (cardio/strength/nutrition/habit), target date, notes, filter chips (all/active/completed), summary stats bar, custom progress input modal, "Auto-tracked" badge for linked goals
- Removed manual "Log Today" button — plans auto-log via useEffect on date select
- Removed header "+" button (replaced by "New Goal" btn inside goals section)
- Auto-track ALL linked goals (general + weight) from diet log: weight gets `|surplus|/7700` kg, general gets +1 per log
- Diet plans carry forward to future dates (shows last available plan when no exact match)
- General goal modal now has diet plan linking + auto-track hint
- **Staggered entrance animations on FitnessScreen**: calorie ring (AnimatedCircle, 700ms), macro bars (3 staggered via macroAnim), projection bars (per-bar per-chart via projAnim), goal progress rings (via goalAnim) — all triggered on useFocusEffect
- **HomeScreen animations**: weekly water vertical bars (Animated.stagger, 100ms), daily water horizontal bar (Animated.timing 700ms via waterBarAnim), weekly activity LineChart keyed to remount (`focusKey.current`) on each screen focus
- **AnalyticsScreen animations**: workout frequency BarChart and workout distribution PieChart both keyed to `focusKey.current` to force re-animation on each screen focus
- **Exercise Library** — `src/data/exercises.js` with 7 muscle groups (chest, back, shoulders, legs, arms, core, cardio, full_body) and 50+ exercises, each with MET value, equipment, and description. `ExerciseLibraryScreen` with muscle group filter chips and search
- **Workout Plans** — `src/data/workoutPlans.js` with 4 predefined splits: Push/Pull/Legs (6-day), Upper/Lower (4-day), Full Body (3-day), Bro Split (5-day). Each has day-by-day exercises with sets/reps/rest. `WorkoutPlansScreen` browses and starts sessions
- **Workout Session Timer** — `WorkoutSessionScreen` guides through exercises set-by-set with countdown rest timer (vibrates on completion), auto-logs workout on finish with MET-calculated calories
- **Nutrition Insights Card** — on FitnessScreen, shows recommended macro split (protein/carbs/fat grams) based on goal (Lose/Maintain/Gain) derived from diet plan surplus, compared against actual logged macros
- **Body Measurements** — `BodyMeasurementsScreen` with 7 measurement fields (waist, arms, chest, hips, thighs), trend line chart per body part, measurement history list with change-over-time stats. Data persisted per-user via `BODY_MEASUREMENTS` storage key
- **HomeScreen quick actions** expanded to 7 buttons: Add Workout, Plans, Exercises, Measure, BMI, Calories, Water — in a 2-row flex-wrap grid

### In Progress
- None

### Blocked
- Firebase Auth may return `auth/api-key-not-valid` if Identity Toolkit API not enabled or API key has HTTP referrer restrictions (React Native sends no browser origin header)

## Key Decisions
- **Logout approach**: `NavigationContainer key={user ? 'auth' : 'guest'}` forces full navigation tree remount — abandoned navigationRef + reset() due to React 18 batching issues
- **Theme**: useTheme() hook + createStyles(COLORS) inside component to avoid module-level ReferenceError
- **Auth gate**: onAuthStateChanged only sets `user` when `emailVerified === true`; unverified users signed out with resend prompt
- **Goal auto-tracking**: toggleDietLog finds ALL incomplete goals with matching `dietPlanId`, not just weight type — general goals get +1, weight goals get `|surplus|/7700` kg
- **Diet plan carry-forward**: when selected date has no plans, shows plans from the most recent date with plans (no explicit recurring flag needed)
- **No manual log button**: useEffect auto-calls toggleDietLog for each exact-day plan on date select
- **Tab naming**: originally "Fitness" tab, renamed to "Diet" to match content
- **Profile data storage**: Added `userProfile` state + `USER_PROFILE` storage key — weight/height/age stored separately from Firebase user object (which only has uid/email/name/emailVerified)
- **Chart re-animation**: react-native-chart-kit LineChart/BarChart/PieChart only animate on mount — force remount via changing `key` prop on each useFocusEffect to trigger fresh animation
- **HomeScreen animation stagger**: water horizontal bar (700ms first) → weekly vertical bars (100ms stagger, 600ms each)
- **Per-user data isolation**: All AsyncStorage keys for user data (workouts, goals, water, BMI, diet plans, diet logs, user profile, workout plans, body measurements) are suffixed with `_${user.uid}` via `getStorageKey(keyName, uid)` in `storage.js`. Global keys (onboarding, settings) remain unscoped. On login/auth-state-change, `loadUserData(uid)` reads from scoped keys; on logout, `resetAppContext()` clears all user state. This ensures each user sees only their own data on the same device.
- **Workout session auto-log**: When all sets are completed in WorkoutSessionScreen, a workout object is created with auto-calculated duration (2 min per set) and MET-based calories (`avgMET × weight × (duration/60)`), then saved via `addWorkout`. The workout name includes both the day name and plan name.
- **Nutrition Insights macro calculation**: Recommended macros are calculated from the user's maintenance calories adjusted by goal (+15% gain, -15% loss). Macro split ratios vary by goal: Lose (40P/30C/30F), Maintain (30P/40C/30F), Gain (25P/45C/30F). Protein/carbs use 4 cal/g, fat uses 9 cal/g.
- **Exercise Library data structure**: 50+ exercises across 7 muscle groups, each with `id`, `name`, `muscleGroup`, `metValue`, `equipment`, `description`. MET values range from 2.5 (wrist curl, plank) to 10.0 (jump rope).

## Next Steps
1. Enable Firebase Email/Password sign-in in Firebase Console, check API key restrictions
2. Test full auto-tracking flow: create diet plan → auto-log → verify linked goals auto-advance
3. Test diet plan carry-forward: view future date → verify last plan appears + auto-logs
4. Test re-animation: navigate away and back to Home/Analytics — verify all bars/charts animate fresh

## Critical Context
- Firebase project: `fitness-tracker-app-f5c2f`, API key `AIzaSyAOKnpLWa29GhKig6xe9u7NEDSV861SOi8`
- `auth/api-key-not-valid` means Identity Toolkit API may be disabled or API key has HTTP referrer restrictions
- `user` object in AppContext = `{ uid, email, name, emailVerified }` only; weight/height/age lives in `userProfile` (persisted under `@fitness_user_profile`)
- All diet plans are date-stamped; carry-forward uses `max(date < selectedDateStr)` fallback when no exact match
- `toggleDietLog` is idempotent — calling it when already logged is harmless
- `totalCarbs` and `totalFat` are stored on diet plans (added to AddDietPlanScreen)
- **Animation pattern for chart-kit**: increment `focusKey.current` in useFocusEffect, use `key={name-${focusKey.current}}` on the chart component to force remount + re-animation
- **Animation pattern for custom bars/rings**: use `Animated.Value` + `interpolate` + `useFocusEffect` to reset and animate from 0 on each focus

## Relevant Files
- `src/screens/main/HomeScreen.js`: Animated weekly activity LineChart (key remount), animated daily water horizontal bar (waterBarAnim), staggered weekly water bars (barAnims), 7-button quick action grid linking to ExerciseLibrary, WorkoutPlans, BodyMeasurements, BMI, Calories, Water, AddWorkout
- `src/data/exercises.js`: 50+ exercises across 7 muscle groups with MET values, equipment, descriptions. Exports `getExercisesByGroup`, `getExerciseById`, `getMETValue`
- `src/data/workoutPlans.js`: 4 predefined splits (PPL, Upper/Lower, Full Body, Bro Split) with day-by-day exercises, sets, reps, rest times. Exports `getPlanById`
- `src/screens/main/ExerciseLibraryScreen.js`: Browse/search exercises with muscle group filter chips, MET badges, equipment tags
- `src/screens/main/WorkoutPlansScreen.js`: Browse plans, expand to see day details, tap "Start" to launch workout session
- `src/screens/main/WorkoutSessionScreen.js`: Step-by-step set tracking with rest countdown timer (vibrates on 0), auto-logs workout via addWorkout on completion
- `src/screens/main/BodyMeasurementsScreen.js`: 7 measurement fields, per-body-part trend line chart, measurement history list, change-over-time stats
- `src/screens/main/AnalyticsScreen.js`: Animated workout frequency BarChart + distribution PieChart (key remount via focusKey)
- `src/screens/main/FitnessScreen.js`: Diet tab — animated calorie ring (AnimatedCircle), macro bars (macroAnim), projection bars (projAnim), goal rings (goalAnim) — all staggered via useFocusEffect
- `src/screens/main/AddDietPlanScreen.js`: Food browser, now stores totalCarbs + totalFat
- `src/screens/main/WaterScreen.js`: Animated water fill (Animated.timing)
- `src/context/AppContext.js`: toggleDietLog auto-increments ALL linked goals (general + weight), userProfile state + updateProfileData
- `src/storage/storage.js`: USER_PROFILE, DIET_PLANS, DIET_LOGS keys
- `src/navigation/AppNavigator.js`: Tab name changed from "Fitness" to "Diet"
- `src/screens/main/ProfileScreen.js`: Uses updateProfileData instead of loginUser for edits
- `src/screens/main/AddWorkoutScreen.js`: Uses userProfile for weight
- `src/config/firebase.js`: Firebase init
