import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { PREDEFINED_PLANS } from '../../data/workoutPlans';
import { Card } from '../../components/Card';

const WorkoutPlansScreen = () => {
  const navigation = useNavigation();
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const { workoutPlans, addWorkoutPlan, deleteWorkoutPlan } = useContext(AppContext);
  const [expandedPlan, setExpandedPlan] = useState(null);

  const combined = [...PREDEFINED_PLANS, ...workoutPlans.filter(up => !PREDEFINED_PLANS.find(pp => pp.id === up.id))];

  const handleStart = (planId, dayIdx) => {
    navigation.navigate('WorkoutSession', { planId, dayIdx });
  };

  const handleDeleteCustom = (id) => {
    Alert.alert('Delete Plan', 'Remove this workout plan?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteWorkoutPlan(id) },
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Ionicons name="close" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Workout Plans</Text>
        <View style={{ width: 28 }} />
      </View>

      <Text style={styles.sectionTitle}>Select a plan and tap a day to start your workout</Text>

      {combined.map(plan => {
        const isPredefined = PREDEFINED_PLANS.find(pp => pp.id === plan.id);
        const isExpanded = expandedPlan === plan.id;
        return (
          <Card key={plan.id} style={styles.planCard}>
            <TouchableOpacity onPress={() => setExpandedPlan(isExpanded ? null : plan.id)} style={styles.planHeader}>
              <View style={styles.planInfo}>
                <Text style={styles.planName}>{plan.name}</Text>
                <Text style={styles.planDesc}>{plan.description}</Text>
                <Text style={styles.planMeta}>
                  {plan.days.length} days ·{' '}
                  {plan.days.map(d => d.exercises.length).reduce((a, b) => a + b, 0)} exercises total
                </Text>
              </View>
              <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>

            {isExpanded && (
              <View style={styles.dayList}>
                {plan.days.map((day, idx) => (
                  <TouchableOpacity key={idx} style={styles.dayRow} onPress={() => handleStart(plan.id, idx)}>
                    <View style={styles.dayInfo}>
                      <Text style={styles.dayName}>{day.name}</Text>
                      <Text style={styles.dayFocus}>{day.focus}</Text>
                      <Text style={styles.dayMeta}>{day.exercises.length} exercises</Text>
                    </View>
                    <View style={styles.startBadge}>
                      <Ionicons name="play" size={14} color={COLORS.background} />
                      <Text style={styles.startText}>Start</Text>
                    </View>
                  </TouchableOpacity>
                ))}
                {!isPredefined && (
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteCustom(plan.id)}>
                    <Ionicons name="trash-outline" size={16} color={COLORS.error} />
                    <Text style={styles.deleteText}>Delete Plan</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </Card>
        );
      })}
      <View style={{ height: 60 }} />
    </ScrollView>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SIZES.padding },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 40, marginBottom: SIZES.base },
  closeBtn: { padding: 8 },
  title: { fontSize: SIZES.extraLarge, fontWeight: 'bold', color: COLORS.text },
  sectionTitle: { fontSize: SIZES.font, color: COLORS.textSecondary, marginBottom: SIZES.padding },
  planCard: { marginBottom: SIZES.base },
  planHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planInfo: { flex: 1 },
  planName: { fontSize: SIZES.large, fontWeight: 'bold', color: COLORS.text },
  planDesc: { fontSize: SIZES.small, color: COLORS.textSecondary, marginTop: 2 },
  planMeta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  dayList: { marginTop: SIZES.medium, borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: SIZES.base },
  dayRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SIZES.base, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  dayInfo: { flex: 1 },
  dayName: { fontSize: SIZES.font, fontWeight: 'bold', color: COLORS.text },
  dayFocus: { fontSize: SIZES.small, color: COLORS.textSecondary },
  dayMeta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  startBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  startText: { color: COLORS.background, fontWeight: 'bold', fontSize: SIZES.small, marginLeft: 4 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: SIZES.base, marginTop: SIZES.base },
  deleteText: { color: COLORS.error, fontSize: SIZES.small, marginLeft: 4 },
});

export default WorkoutPlansScreen;
