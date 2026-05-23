export const MUSCLE_GROUPS = [
  { id: 'chest', name: 'Chest', icon: 'fitness' },
  { id: 'back', name: 'Back', icon: 'fitness' },
  { id: 'shoulders', name: 'Shoulders', icon: 'fitness' },
  { id: 'legs', name: 'Legs', icon: 'walk' },
  { id: 'arms', name: 'Arms', icon: 'barbell' },
  { id: 'core', name: 'Core', icon: 'fitness' },
  { id: 'cardio', name: 'Cardio', icon: 'heart' },
  { id: 'full_body', name: 'Full Body', icon: 'body' },
];

export const EXERCISES = [
  // Chest
  { id: 'bench_press', name: 'Barbell Bench Press', muscleGroup: 'chest', metValue: 5.5, equipment: 'Barbell', description: 'Lie on bench, lower bar to chest, press up.' },
  { id: 'dumbbell_bench', name: 'Dumbbell Bench Press', muscleGroup: 'chest', metValue: 5.0, equipment: 'Dumbbells', description: 'Lie on bench with dumbbells, press up from chest.' },
  { id: 'incline_bench', name: 'Incline Barbell Press', muscleGroup: 'chest', metValue: 5.3, equipment: 'Barbell', description: 'Bench at 30-45 deg incline, press bar up.' },
  { id: 'cable_fly', name: 'Cable Fly', muscleGroup: 'chest', metValue: 4.0, equipment: 'Cable Machine', description: 'Stand between cables, bring hands together forward.' },
  { id: 'pushup', name: 'Push-up', muscleGroup: 'chest', metValue: 4.0, equipment: 'Bodyweight', description: 'Hands shoulder-width, lower chest to floor, push up.' },
  { id: 'decline_bench', name: 'Decline Bench Press', muscleGroup: 'chest', metValue: 5.2, equipment: 'Barbell', description: 'Bench at decline angle, press bar from lower chest.' },
  { id: 'dumbbell_fly', name: 'Dumbbell Fly', muscleGroup: 'chest', metValue: 3.8, equipment: 'Dumbbells', description: 'Lie on bench, arms wide, bring dumbbells together overhead.' },

  // Back
  { id: 'deadlift', name: 'Deadlift', muscleGroup: 'back', metValue: 6.0, equipment: 'Barbell', description: 'Hinge at hips, pull bar from floor to standing.' },
  { id: 'pullup', name: 'Pull-up', muscleGroup: 'back', metValue: 5.0, equipment: 'Bodyweight', description: 'Hang from bar, pull chin over bar.' },
  { id: 'barbell_row', name: 'Barbell Row', muscleGroup: 'back', metValue: 5.5, equipment: 'Barbell', description: 'Bent over, pull bar to lower chest.' },
  { id: 'lat_pulldown', name: 'Lat Pulldown', muscleGroup: 'back', metValue: 4.8, equipment: 'Cable Machine', description: 'Seated, pull bar down to upper chest.' },
  { id: 'seated_row', name: 'Seated Cable Row', muscleGroup: 'back', metValue: 4.5, equipment: 'Cable Machine', description: 'Seated, pull handle to torso, squeeze back.' },
  { id: 'dumbbell_row', name: 'One-Arm Dumbbell Row', muscleGroup: 'back', metValue: 4.8, equipment: 'Dumbbell', description: 'One knee on bench, pull dumbbell to hip.' },
  { id: 'face_pull', name: 'Face Pull', muscleGroup: 'back', metValue: 3.5, equipment: 'Cable Machine', description: 'Pull rope toward face, squeeze rear delts.' },

  // Shoulders
  { id: 'overhead_press', name: 'Overhead Press', muscleGroup: 'shoulders', metValue: 5.0, equipment: 'Barbell', description: 'Standing, press bar from shoulders overhead.' },
  { id: 'lateral_raise', name: 'Lateral Raise', muscleGroup: 'shoulders', metValue: 3.0, equipment: 'Dumbbells', description: 'Standing, raise dumbbells to sides to shoulder height.' },
  { id: 'front_raise', name: 'Front Raise', muscleGroup: 'shoulders', metValue: 3.0, equipment: 'Dumbbells', description: 'Raise dumbbells in front to shoulder height.' },
  { id: 'reverse_fly', name: 'Reverse Fly', muscleGroup: 'shoulders', metValue: 3.0, equipment: 'Dumbbells', description: 'Bent over, raise arms out to sides.' },
  { id: 'arnold_press', name: 'Arnold Press', muscleGroup: 'shoulders', metValue: 4.8, equipment: 'Dumbbells', description: 'Start palms facing you, rotate as you press overhead.' },
  { id: 'upright_row', name: 'Upright Row', muscleGroup: 'shoulders', metValue: 4.5, equipment: 'Barbell', description: 'Pull bar up along body to chin.' },
  { id: 'shrug', name: 'Barbell Shrug', muscleGroup: 'shoulders', metValue: 3.5, equipment: 'Barbell', description: 'Hold bar at hips, shrug shoulders up.' },

  // Legs
  { id: 'squat', name: 'Barbell Back Squat', muscleGroup: 'legs', metValue: 6.0, equipment: 'Barbell', description: 'Bar on back, squat to parallel, stand up.' },
  { id: 'leg_press', name: 'Leg Press', muscleGroup: 'legs', metValue: 5.0, equipment: 'Machine', description: 'Seated, press platform away with feet.' },
  { id: 'romanian_deadlift', name: 'Romanian Deadlift', muscleGroup: 'legs', metValue: 5.0, equipment: 'Barbell', description: 'Hinge at hips, slide bar down legs, feel hamstring stretch.' },
  { id: 'lunges', name: 'Walking Lunges', muscleGroup: 'legs', metValue: 4.5, equipment: 'Dumbbells', description: 'Step forward into lunge, alternating legs.' },
  { id: 'leg_extension', name: 'Leg Extension', muscleGroup: 'legs', metValue: 4.0, equipment: 'Machine', description: 'Seated, extend legs against weight stack.' },
  { id: 'leg_curl', name: 'Leg Curl', muscleGroup: 'legs', metValue: 4.0, equipment: 'Machine', description: 'Lying face down, curl heels toward glutes.' },
  { id: 'calf_raise', name: 'Standing Calf Raise', muscleGroup: 'legs', metValue: 3.5, equipment: 'Machine', description: 'Stand on edge, push up onto toes.' },
  { id: 'goblet_squat', name: 'Goblet Squat', muscleGroup: 'legs', metValue: 4.5, equipment: 'Dumbbell', description: 'Hold dumbbell at chest, squat down.' },

  // Arms
  { id: 'bicep_curl', name: 'Barbell Bicep Curl', muscleGroup: 'arms', metValue: 3.5, equipment: 'Barbell', description: 'Standing, curl bar from thighs to chest.' },
  { id: 'hammer_curl', name: 'Hammer Curl', muscleGroup: 'arms', metValue: 3.5, equipment: 'Dumbbells', description: 'Neutral grip, curl dumbbells, palms facing each other.' },
  { id: 'tricep_pushdown', name: 'Tricep Pushdown', muscleGroup: 'arms', metValue: 3.5, equipment: 'Cable Machine', description: 'Push cable bar down, extending arms fully.' },
  { id: 'skull_crusher', name: 'Skull Crusher', muscleGroup: 'arms', metValue: 3.5, equipment: 'EZ Bar', description: 'Lying, lower bar to forehead, extend back up.' },
  { id: 'preacher_curl', name: 'Preacher Curl', muscleGroup: 'arms', metValue: 3.5, equipment: 'EZ Bar', description: 'Seated at preacher bench, curl bar up.' },
  { id: 'dip', name: 'Tricep Dip', muscleGroup: 'arms', metValue: 4.0, equipment: 'Bodyweight', description: 'On parallel bars, lower body, press back up.' },
  { id: 'wrist_curl', name: 'Wrist Curl', muscleGroup: 'arms', metValue: 2.5, equipment: 'Barbell', description: 'Forearms on bench, curl bar with wrists.' },
  { id: 'concentration_curl', name: 'Concentration Curl', muscleGroup: 'arms', metValue: 3.0, equipment: 'Dumbbell', description: 'Seated, curl dumbbell across thigh.' },

  // Core
  { id: 'crunch', name: 'Crunch', muscleGroup: 'core', metValue: 3.0, equipment: 'Bodyweight', description: 'Lie back, crunch upper body toward knees.' },
  { id: 'plank', name: 'Plank', muscleGroup: 'core', metValue: 2.5, equipment: 'Bodyweight', description: 'Hold push-up position, keep body straight.' },
  { id: 'leg_raise', name: 'Hanging Leg Raise', muscleGroup: 'core', metValue: 3.0, equipment: 'Bodyweight', description: 'Hang from bar, raise legs to parallel.' },
  { id: 'russian_twist', name: 'Russian Twist', muscleGroup: 'core', metValue: 3.0, equipment: 'Bodyweight', description: 'Seated, lean back, rotate torso side to side.' },
  { id: 'cable_woodchop', name: 'Cable Woodchop', muscleGroup: 'core', metValue: 3.5, equipment: 'Cable Machine', description: 'Pull cable diagonally across body.' },
  { id: 'ab_wheel', name: 'Ab Wheel Rollout', muscleGroup: 'core', metValue: 3.5, equipment: 'Ab Wheel', description: 'Kneeling, roll wheel forward, return.' },
  { id: 'bicycle_crunch', name: 'Bicycle Crunch', muscleGroup: 'core', metValue: 3.0, equipment: 'Bodyweight', description: 'Lie back, alternate elbow to opposite knee.' },

  // Cardio
  { id: 'treadmill_run', name: 'Treadmill Running', muscleGroup: 'cardio', metValue: 8.0, equipment: 'Treadmill', description: 'Run on treadmill at moderate pace.' },
  { id: 'cycling', name: 'Stationary Cycling', muscleGroup: 'cardio', metValue: 7.0, equipment: 'Bike', description: 'Cycle at moderate-high intensity.' },
  { id: 'elliptical', name: 'Elliptical Trainer', muscleGroup: 'cardio', metValue: 5.5, equipment: 'Elliptical', description: 'Use elliptical at steady pace.' },
  { id: 'jumping_jacks', name: 'Jumping Jacks', muscleGroup: 'cardio', metValue: 5.0, equipment: 'Bodyweight', description: 'Jump feet out, arms overhead, return.' },
  { id: 'burpees', name: 'Burpees', muscleGroup: 'cardio', metValue: 8.0, equipment: 'Bodyweight', description: 'Squat down, kick feet back, return, jump up.' },
  { id: 'rowing_machine', name: 'Rowing Machine', muscleGroup: 'cardio', metValue: 7.0, equipment: 'Rower', description: 'Row at moderate-high intensity.' },
  { id: 'jump_rope', name: 'Jump Rope', muscleGroup: 'cardio', metValue: 10.0, equipment: 'Rope', description: 'Jump rope at moderate pace.' },

  // Full Body
  { id: 'clean_and_press', name: 'Clean and Press', muscleGroup: 'full_body', metValue: 7.0, equipment: 'Barbell', description: 'Pull bar from floor, catch at shoulders, press overhead.' },
  { id: 'thruster', name: 'Barbell Thruster', muscleGroup: 'full_body', metValue: 7.0, equipment: 'Barbell', description: 'Front squat then press bar overhead in one motion.' },
  { id: 'kettlebell_swing', name: 'Kettlebell Swing', muscleGroup: 'full_body', metValue: 6.0, equipment: 'Kettlebell', description: 'Hinge at hips, swing bell to chest height.' },
  { id: 'box_jump', name: 'Box Jump', muscleGroup: 'full_body', metValue: 6.0, equipment: 'Box', description: 'Jump onto box from standing, step down.' },
  { id: 'battle_ropes', name: 'Battle Ropes', muscleGroup: 'full_body', metValue: 6.5, equipment: 'Ropes', description: 'Whip ropes alternately or together at high intensity.' },
  { id: 'sled_push', name: 'Sled Push', muscleGroup: 'full_body', metValue: 7.0, equipment: 'Sled', description: 'Push weighted sled across floor.' },
];

export const getExercisesByGroup = (muscleGroup) =>
  EXERCISES.filter(e => e.muscleGroup === muscleGroup);

export const getExerciseById = (id) =>
  EXERCISES.find(e => e.id === id);

export const getMETValue = (exerciseId) => {
  const ex = EXERCISES.find(e => e.id === exerciseId);
  return ex ? ex.metValue : 5.0;
};
