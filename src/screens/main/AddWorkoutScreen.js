import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';

const CATEGORIES = ['Cardio', 'Strength', 'Yoga', 'Running', 'HIIT'];

const MET_VALUES = { Cardio: 6, Strength: 5, Yoga: 3, Running: 8, HIIT: 10 };

const AddWorkoutScreen = ({ navigation, route }) => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const { addWorkout, editWorkout, selectedDateStr, userProfile } = useContext(AppContext);
  const workoutToEdit = route.params?.workout;
  const isEditing = !!workoutToEdit;

  const [name, setName] = useState(workoutToEdit?.name || '');
  const [date, setDate] = useState(workoutToEdit?.date || selectedDateStr || new Date().toISOString().split('T')[0]);
  const [duration, setDuration] = useState(workoutToEdit?.duration?.toString() || '');
  const [calories, setCalories] = useState(workoutToEdit?.calories?.toString() || '');
  const [category, setCategory] = useState(workoutToEdit?.category || 'Cardio');
  const [notes, setNotes] = useState(workoutToEdit?.notes || '');
  const [errors, setErrors] = useState({});

  const autoCalcCalories = (cat, dur) => {
    const mins = parseInt(dur);
    if (!mins || mins <= 0) return '';
    const weight = userProfile?.weight || 70;
    const met = MET_VALUES[cat] || 5;
    return Math.round(met * weight * (mins / 60));
  };

  const handleDurationChange = (text) => {
    setDuration(text);
    if (!isEditing) {
      setCalories(autoCalcCalories(category, text).toString());
    }
    setErrors(prev => ({...prev, duration: null}));
  };

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    if (!isEditing && duration) {
      setCalories(autoCalcCalories(cat, duration).toString());
    }
  };

  const validate = () => {
    let isValid = true;
    let newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Workout name is required';
      isValid = false;
    }

    if (!date.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      newErrors.date = 'Valid date required (YYYY-MM-DD)';
      isValid = false;
    }

    if (!duration || isNaN(duration) || parseInt(duration) <= 0) {
      newErrors.duration = 'Valid duration is required';
      isValid = false;
    }

    if (calories && (isNaN(calories) || parseInt(calories) <= 0)) {
      newErrors.calories = 'Calories must be a positive number';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSave = () => {
    if (validate()) {
      const workoutData = {
        id: isEditing ? workoutToEdit.id : Date.now().toString(),
        name,
        duration: parseInt(duration),
        calories: parseInt(calories),
        category,
        notes,
        date: date,
      };

      if (isEditing) {
        editWorkout(workoutData);
      } else {
        addWorkout(workoutData);
      }

      navigation.goBack();
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEditing ? 'Edit Workout' : 'Add Workout'}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.formContainer} showsVerticalScrollIndicator={false}>
        <Input
          label="Workout Name"
          placeholder="e.g. Morning Run"
          value={name}
          onChangeText={(text) => { setName(text); setErrors(prev => ({...prev, name: null})); }}
          error={errors.name}
        />

        <Input
          label="Date (YYYY-MM-DD)"
          placeholder="e.g. 2026-05-10"
          value={date}
          onChangeText={(text) => { setDate(text); setErrors(prev => ({...prev, date: null})); }}
          error={errors.date}
        />

        <View style={styles.row}>
          <View style={styles.flexHalf}>
            <Input
              label="Duration (mins)"
              placeholder="e.g. 45"
              keyboardType="numeric"
              value={duration}
              onChangeText={handleDurationChange}
              error={errors.duration}
            />
          </View>
          <View style={{ width: SIZES.padding }} />
          <View style={styles.flexHalf}>
            <Input
              label="Calories Burned"
              placeholder="e.g. 300"
              keyboardType="numeric"
              value={calories}
              onChangeText={(text) => { setCalories(text); setErrors(prev => ({...prev, calories: null})); }}
              error={errors.calories}
            />
          </View>
        </View>

        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryContainer}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryChip,
                category === cat && styles.categoryChipActive
              ]}
              onPress={() => handleCategoryChange(cat)}
            >
              <Text style={[
                styles.categoryText,
                category === cat && styles.categoryTextActive
              ]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Input
          label="Notes (Optional)"
          placeholder="How did it feel?"
          multiline
          numberOfLines={4}
          value={notes}
          onChangeText={setNotes}
          style={styles.textArea}
        />

        <Button 
          title={isEditing ? "Update Workout" : "Save Workout"} 
          onPress={handleSave} 
          style={styles.saveBtn} 
        />
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.padding,
    paddingTop: 50,
    paddingBottom: SIZES.padding,
    backgroundColor: COLORS.surface,
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  formContainer: {
    padding: SIZES.padding,
  },
  row: {
    flexDirection: 'row',
  },
  flexHalf: {
    flex: 1,
  },
  label: {
    color: COLORS.text,
    fontSize: SIZES.font,
    marginBottom: SIZES.base,
    fontWeight: '500',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SIZES.padding,
  },
  categoryChip: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.base,
    borderRadius: 20,
    marginRight: SIZES.small,
    marginBottom: SIZES.small,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryText: {
    color: COLORS.textSecondary,
  },
  categoryTextActive: {
    color: COLORS.text,
    fontWeight: 'bold',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: SIZES.small,
  },
  saveBtn: {
    marginTop: SIZES.padding,
  },
});

export default AddWorkoutScreen;
