import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';

const ACTIVITY_FACTORS = [
  { label: 'Sedentary', value: 1.2, desc: 'Little/no exercise' },
  { label: 'Light', value: 1.375, desc: '1-3 days/week' },
  { label: 'Moderate', value: 1.55, desc: '3-5 days/week' },
  { label: 'Active', value: 1.725, desc: '6-7 days/week' },
  { label: 'Very Active', value: 1.9, desc: 'Twice daily' },
];

const CalorieCalculatorScreen = ({ navigation }) => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const [weight, setWeight] = useState('70');
  const [height, setHeight] = useState('175');
  const [age, setAge] = useState('25');
  const [gender, setGender] = useState('male');
  const [activityIdx, setActivityIdx] = useState(2);
  const [goal, setGoal] = useState('maintain');
  const [result, setResult] = useState(null);

  const calculate = () => {
    const w = parseFloat(weight) || 70;
    const h = parseFloat(height) || 175;
    const a = parseFloat(age) || 25;
    let bmr;
    if (gender === 'male') {
      bmr = 10 * w + 6.25 * h - 5 * a + 5;
    } else {
      bmr = 10 * w + 6.25 * h - 5 * a - 161;
    }
    const tdee = Math.round(bmr * ACTIVITY_FACTORS[activityIdx].value);
    let cal;
    switch (goal) {
      case 'lose': cal = tdee - 500; break;
      case 'gain': cal = tdee + 500; break;
      default: cal = tdee;
    }
    setResult({ bmr: Math.round(bmr), tdee, goalCal: cal });
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Calorie Calculator</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.genderRow}>
          <TouchableOpacity style={[styles.genderBtn, gender === 'male' && styles.genderActive]} onPress={() => setGender('male')}>
            <Ionicons name="male" size={28} color={gender === 'male' ? COLORS.text : COLORS.textSecondary} />
            <Text style={[styles.genderText, gender === 'male' && styles.genderTextActive]}>Male</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.genderBtn, gender === 'female' && styles.genderActive]} onPress={() => setGender('female')}>
            <Ionicons name="female" size={28} color={gender === 'female' ? COLORS.text : COLORS.textSecondary} />
            <Text style={[styles.genderText, gender === 'female' && styles.genderTextActive]}>Female</Text>
          </TouchableOpacity>
        </View>
        <Input label="Weight (kg)" keyboardType="numeric" value={weight} onChangeText={setWeight} />
        <Input label="Height (cm)" keyboardType="numeric" value={height} onChangeText={setHeight} />
        <Input label="Age" keyboardType="numeric" value={age} onChangeText={setAge} />
        <Text style={styles.fieldLabel}>Activity Level</Text>
        <View style={styles.activityRow}>
          {ACTIVITY_FACTORS.map((af, idx) => (
            <TouchableOpacity key={af.label} style={[styles.chip, activityIdx === idx && styles.chipActive]} onPress={() => setActivityIdx(idx)}>
              <Text style={[styles.chipLabel, activityIdx === idx && styles.chipLabelActive]}>{af.label}</Text>
              <Text style={[styles.chipDesc, activityIdx === idx && styles.chipDescActive]}>{af.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.fieldLabel}>Goal</Text>
        <View style={styles.goalRow}>
          {['lose', 'maintain', 'gain'].map(g => (
            <TouchableOpacity key={g} style={[styles.goalBtn, goal === g && styles.goalActive]} onPress={() => setGoal(g)}>
              <Text style={[styles.goalText, goal === g && styles.goalTextActive]}>
                {g === 'lose' ? 'Lose Weight' : g === 'gain' ? 'Gain Weight' : 'Maintain'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <Button title="Calculate" onPress={calculate} style={{ marginTop: SIZES.padding }} />
        {result && (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>Your Daily Calories</Text>
            <Text style={styles.resultBig}>{result.goalCal}</Text>
            <Text style={styles.resultUnit}>kcal/day</Text>
            <View style={styles.resultDivider} />
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Basal Metabolic Rate</Text>
              <Text style={styles.resultValue}>{result.bmr} kcal</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Total Daily Energy</Text>
              <Text style={styles.resultValue}>{result.tdee} kcal</Text>
            </View>
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SIZES.padding, paddingTop: 50, paddingBottom: SIZES.padding, backgroundColor: COLORS.surface,
  },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: SIZES.large, fontWeight: 'bold', color: COLORS.text },
  body: { padding: SIZES.padding },
  fieldLabel: { color: COLORS.text, fontSize: SIZES.font, fontWeight: '500', marginBottom: SIZES.base, marginTop: SIZES.small },
  genderRow: { flexDirection: 'row', marginBottom: SIZES.medium, gap: SIZES.small },
  genderBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: SIZES.medium, borderRadius: SIZES.radius, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface,
  },
  genderActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  genderText: { color: COLORS.textSecondary, fontWeight: 'bold', marginLeft: SIZES.small },
  genderTextActive: { color: COLORS.text },
  activityRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: SIZES.medium },
  chip: {
    width: '48%', padding: SIZES.small, borderRadius: SIZES.radius, borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.surface, marginRight: '2%', marginBottom: SIZES.small,
  },
  chipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  chipLabel: { color: COLORS.text, fontWeight: 'bold', fontSize: SIZES.font },
  chipLabelActive: { color: COLORS.text },
  chipDesc: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  chipDescActive: { color: COLORS.text },
  goalRow: { flexDirection: 'row', marginBottom: SIZES.medium, gap: SIZES.small },
  goalBtn: {
    flex: 1, paddingVertical: SIZES.small, borderRadius: SIZES.radius, borderWidth: 1,
    borderColor: COLORS.border, alignItems: 'center', backgroundColor: COLORS.surface,
  },
  goalActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  goalText: { color: COLORS.textSecondary, fontWeight: 'bold', fontSize: 12 },
  goalTextActive: { color: COLORS.text },
  resultCard: {
    backgroundColor: COLORS.surfaceLight, borderRadius: SIZES.radius, padding: SIZES.padding, marginTop: SIZES.padding, alignItems: 'center',
  },
  resultTitle: { color: COLORS.textSecondary, fontSize: SIZES.font },
  resultBig: { fontSize: 56, fontWeight: 'bold', color: COLORS.primary, marginTop: SIZES.base },
  resultUnit: { color: COLORS.textSecondary, fontSize: SIZES.medium },
  resultDivider: { height: 1, backgroundColor: COLORS.border, width: '100%', marginVertical: SIZES.medium },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingVertical: 4 },
  resultLabel: { color: COLORS.textSecondary, fontSize: SIZES.font },
  resultValue: { color: COLORS.text, fontWeight: 'bold' },
});

export default CalorieCalculatorScreen;
