import React, { useState, useContext, useMemo, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, Dimensions, Animated } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle as SvgCircle } from 'react-native-svg';
const AnimatedCircle = Animated.createAnimatedComponent(SvgCircle);
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';

const { width } = Dimensions.get('window');
const CHART_H = 100;
const RING_RADIUS = 70;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const ACTIVITY_FACTORS = [
  { label: 'Sedentary', value: 1.2 },
  { label: 'Light', value: 1.375 },
  { label: 'Moderate', value: 1.55 },
  { label: 'Active', value: 1.725 },
  { label: 'Very Active', value: 1.9 },
];
const MACRO_GOALS = { protein: 150, carbs: 250, fat: 70 };
const CATEGORY_ICONS = { weight: 'fitness', general: 'flag', cardio: 'walk', strength: 'barbell', nutrition: 'restaurant', habit: 'repeat' };

const FitnessScreen = ({ navigation }) => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const {
    goals, addGoal, updateGoal, deleteGoal,
    dietPlans, deleteDietPlan,
    dietLogs, toggleDietLog, userProfile,
    selectedDateStr, dateOffset, setDateOffset,
  } = useContext(AppContext);

  const exactDayPlans = dietPlans.filter(p => p.date === selectedDateStr).sort((a, b) => b.id - a.id);
  const todayPlans = exactDayPlans.length > 0 ? exactDayPlans : (() => {
    const prev = [...new Set(dietPlans.filter(p => p.date < selectedDateStr).map(p => p.date))].sort().reverse();
    if (prev.length === 0) return [];
    return dietPlans.filter(p => p.date === prev[0]).sort((a, b) => b.id - a.id);
  })();
  const carriedFromDate = exactDayPlans.length === 0 && todayPlans.length > 0 ? todayPlans[0].date : null;
  const todayLogs = dietLogs[selectedDateStr] || [];

  useEffect(() => {
    if (exactDayPlans.length > 0) {
      exactDayPlans.forEach(plan => {
        if (!todayLogs.includes(plan.id)) {
          toggleDietLog(selectedDateStr, plan.id);
        }
      });
    }
  }, [selectedDateStr]);

  const loggedPlans = todayPlans.filter(p => todayLogs.includes(p.id));
  const loggedCalories = loggedPlans.reduce((sum, p) => sum + (p.totalCalories || 0), 0);

  const totalProtein = loggedPlans.reduce((sum, p) => sum + (p.totalProtein || 0), 0);
  const totalCarbs = loggedPlans.reduce((sum, p) => sum + (p.totalCarbs || 0), 0);
  const totalFat = loggedPlans.reduce((sum, p) => sum + (p.totalFat || 0), 0);

  const estimateMaintenance = () => {
    const w = parseFloat(userProfile?.weight) || 70;
    const h = parseFloat(userProfile?.height) || 175;
    const a = parseFloat(userProfile?.age) || 25;
    return Math.round(10 * w + 6.25 * h - 5 * a + 5) * 1.55;
  };
  const maintenanceCal = useMemo(estimateMaintenance, [userProfile]);
  const ringPct = Math.min(loggedCalories / maintenanceCal, 1);

  const ringAnim = useRef(new Animated.Value(0)).current;
  const macroAnim = useRef(new Animated.Value(0)).current;
  const projAnim = useRef(new Animated.Value(0)).current;
  const goalAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(useCallback(() => {
    ringAnim.setValue(0);
    macroAnim.setValue(0);
    projAnim.setValue(0);
    goalAnim.setValue(0);
    Animated.stagger(100, [
      Animated.timing(ringAnim, { toValue: 1, duration: 700, useNativeDriver: false }),
      Animated.timing(macroAnim, { toValue: 1, duration: 500, useNativeDriver: false }),
    ]).start();
  }, [loggedCalories, maintenanceCal]));

  useEffect(() => {
    projAnim.setValue(0);
    Animated.timing(projAnim, { toValue: 1 + todayPlans.length, duration: 600 + todayPlans.length * 100, useNativeDriver: false }).start();
  }, [todayPlans.length]);

  const ringOffset = ringAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [RING_CIRCUMFERENCE, RING_CIRCUMFERENCE * (1 - ringPct)],
  });

  const dietProjections = useMemo(() => todayPlans.map(plan => {
    const surplus = (plan.totalCalories || 0) - maintenanceCal;
    const dailyKg = surplus / 7700;
    const weekKg = dailyKg * 7;
    const start = parseFloat(userProfile?.weight) || 70;
    const points = [];
    for (let w = 0; w <= 8; w++) points.push({ week: w, weight: start + dailyKg * 7 * w });
    return { plan, points, dailyKg, weekKg, start, surplus };
  }), [todayPlans, maintenanceCal, userProfile]);

  const [expandedId, setExpandedId] = useState(null);
  const [goalFilter, setGoalFilter] = useState('all');

  const [modalVisible, setModalVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [goalType, setGoalType] = useState('general');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalProgress, setGoalProgress] = useState('0');
  const [goalDirection, setGoalDirection] = useState('increase');
  const [currentWeight, setCurrentWeight] = useState(userProfile?.weight?.toString() || '70');
  const [activityIdx, setActivityIdx] = useState(2);
  const [selectedDietId, setSelectedDietId] = useState(null);
  const [dietDuration, setDietDuration] = useState('30');
  const [goalPriority, setGoalPriority] = useState('medium');
  const [goalCategory, setGoalCategory] = useState('general');
  const [goalTargetDate, setGoalTargetDate] = useState('');
  const [goalNotes, setGoalNotes] = useState('');

  const userAge = userProfile?.age || 25;
  const userHeight = userProfile?.height || 175;
  const calcMaint = () => {
    const w = parseFloat(currentWeight) || 70;
    return Math.round((10 * w + 6.25 * userHeight - 5 * userAge + 5) * ACTIVITY_FACTORS[activityIdx].value);
  };
  const goalMaintCal = useMemo(calcMaint, [currentWeight, activityIdx, userAge, userHeight]);
  const selectedDiet = useMemo(() => dietPlans.find(p => p.id === selectedDietId), [selectedDietId, dietPlans]);
  const goalDailyCal = selectedDiet?.totalCalories || 0;
  const goalSurplus = goalDailyCal - goalMaintCal;
  const durationDays = parseInt(dietDuration) || 30;
  const expectedChange = durationDays > 0 ? (goalSurplus * durationDays) / 7700 : 0;
  const goalWeekKg = durationDays > 0 ? (goalSurplus * 7) / 7700 : 0;

  const openAddGoal = () => {
    setEditingGoal(null); setGoalType('general'); setGoalTitle(''); setGoalTarget('');
    setGoalProgress('0'); setGoalDirection('increase');
    setCurrentWeight(userProfile?.weight?.toString() || '70'); setActivityIdx(2);
    setSelectedDietId(null); setDietDuration('30');
    setGoalPriority('medium'); setGoalCategory('general'); setGoalTargetDate(''); setGoalNotes('');
    setModalVisible(true);
  };
  const openEditGoal = (g) => {
    setEditingGoal(g); setGoalType(g.type || 'general'); setGoalTitle(g.title);
    setGoalTarget(g.targetWeight?.toString() || g.target.toString());
    setGoalProgress(g.progress.toString()); setGoalDirection(g.direction || 'increase');
    setCurrentWeight(g.startWeight?.toString() || userProfile?.weight?.toString() || '70');
    setActivityIdx(g.activityIdx || 2); setSelectedDietId(g.dietPlanId || null);
    setDietDuration(g.duration?.toString() || '30');
    setGoalPriority(g.priority || 'medium'); setGoalCategory(g.goalCategory || 'general');
    setGoalTargetDate(g.targetDate || ''); setGoalNotes(g.notes || '');
    setModalVisible(true);
  };
  const handleSaveGoal = () => {
    if (!goalTitle || !goalTarget || isNaN(goalTarget)) { Alert.alert('Invalid Input', 'Enter title and target.'); return; }
    const base = { id: editingGoal ? editingGoal.id : Date.now().toString(), title: goalTitle, completed: false, dateCreated: editingGoal ? editingGoal.dateCreated : new Date().toISOString().split('T')[0], priority: goalPriority, goalCategory, targetDate: goalTargetDate || null, notes: goalNotes || null };
    if (goalType === 'weight') {
      const w = parseFloat(currentWeight) || 70;
      const goal = parseFloat(goalTarget);
      const dir = goal >= w ? 'increase' : 'decrease';
      const diff = Math.abs(goal - w);
      addGoal({ ...base, type: 'weight', direction: dir, target: diff, targetWeight: goal, startWeight: w, progress: 0, maintenanceCal: goalMaintCal, activityIdx, dietPlanId: selectedDietId, dietPlanName: selectedDiet?.name || null, dietDailyCal: goalDailyCal, surplus: goalSurplus, duration: durationDays, expectedChange, weekKg: goalWeekKg });
    } else {
      const t = parseFloat(goalTarget);
      const p = parseFloat(goalProgress) || 0;
      addGoal({ ...base, type: 'general', target: t, progress: p, direction: goalDirection, completed: goalDirection === 'decrease' ? p <= t : p >= t });
    }
    setModalVisible(false);
  };
  const handleDeleteGoal = (id) => {
    Alert.alert('Delete Goal', 'Are you sure?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => deleteGoal(id) }]);
  };
  const [progressModal, setProgressModal] = useState({ visible: false, goal: null, value: '' });
  const handleAddProgress = (goal) => {
    if (goal.type === 'weight') return;
    setProgressModal({ visible: true, goal, value: '' });
  };
  const handleProgressSubmit = () => {
    const { goal, value } = progressModal;
    const num = parseFloat(value);
    if (!value || isNaN(num) || num <= 0) { Alert.alert('Invalid', 'Enter a positive number.'); return; }
    const newP = goal.direction === 'decrease' ? goal.progress - num : goal.progress + num;
    updateGoal({ ...goal, progress: newP, completed: goal.direction === 'decrease' ? newP <= goal.target : newP >= goal.target });
    setProgressModal({ visible: false, goal: null, value: '' });
  };
  const handleDeletePlan = (plan) => {
    Alert.alert('Delete Plan', `Remove "${plan.name}"?`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => deleteDietPlan(plan.id) }]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Fitness</Text>
          <View style={styles.dateNav}>
            <TouchableOpacity onPress={() => setDateOffset(p => p - 1)}><Ionicons name="chevron-back" size={22} color={COLORS.primary} /></TouchableOpacity>
            <Text style={styles.dateText}>{dateOffset === 0 ? 'Today' : new Date(selectedDateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</Text>
            <TouchableOpacity onPress={() => setDateOffset(p => p + 1)} disabled={dateOffset >= 0}><Ionicons name="chevron-forward" size={22} color={dateOffset >= 0 ? COLORS.surfaceLight : COLORS.primary} /></TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Calorie Ring + Macros */}
      <Card style={styles.nutritionCard}>
        <View style={styles.ringRow}>
          <View style={styles.ringWrap}>
            <Svg width={170} height={170}>
              <SvgCircle cx={85} cy={85} r={RING_RADIUS} stroke={COLORS.surfaceLight} strokeWidth={14} fill="none" />
              <AnimatedCircle cx={85} cy={85} r={RING_RADIUS} stroke={loggedCalories > maintenanceCal ? COLORS.error : COLORS.primary} strokeWidth={14} fill="none" strokeDasharray={RING_CIRCUMFERENCE} strokeDashoffset={ringOffset} strokeLinecap="round" transform="rotate(-90 85 85)" />
            </Svg>
            <View style={styles.ringCenter}>
              <Text style={styles.ringCalories}>{loggedCalories}</Text>
              <Text style={styles.ringLabel}>consumed</Text>
            </View>
          </View>
          <View style={styles.ringStats}>
            <Text style={styles.ringTarget}>{maintenanceCal} kcal</Text>
            <Text style={styles.ringTargetLabel}>maintenance</Text>
            <View style={styles.ringDiff}>
              <Ionicons name={loggedCalories > maintenanceCal ? 'trending-up' : 'trending-down'} size={16} color={loggedCalories > maintenanceCal ? COLORS.error : COLORS.success} />
              <Text style={[styles.ringDiffText, { color: loggedCalories > maintenanceCal ? COLORS.error : COLORS.success }]}>
                {Math.abs(loggedCalories - maintenanceCal)} cal {loggedCalories > maintenanceCal ? 'over' : 'under'}
              </Text>
            </View>
          </View>
        </View>
            {loggedPlans.length > 0 && (
              <View style={styles.macroSection}>
                {[
                  { label: 'Protein', grams: totalProtein, goal: MACRO_GOALS.protein, color: '#FF6B6B' },
                  { label: 'Carbs', grams: totalCarbs, goal: MACRO_GOALS.carbs, color: '#4ECDC4' },
                  { label: 'Fat', grams: totalFat, goal: MACRO_GOALS.fat, color: '#FFD93D' },
                ].map((m, idx) => {
                  const pct = Math.min(m.grams / m.goal, 1);
                  const w = macroAnim.interpolate({
                    inputRange: [idx * 0.3, idx * 0.3 + 0.3],
                    outputRange: ['0%', `${pct * 100}%`],
                    extrapolate: 'clamp',
                  });
                  return (
                    <View key={m.label} style={styles.macroRow}>
                      <View style={styles.macroLabelRow}>
                        <View style={[styles.macroDot, { backgroundColor: m.color }]} />
                        <Text style={styles.macroLabel}>{m.label}</Text>
                        <Text style={styles.macroGrams}>{m.grams.toFixed(0)}g</Text>
                      </View>
                      <View style={styles.macroBarBg}>
                        <Animated.View style={[styles.macroBarFill, { width: w, backgroundColor: m.color }]} />
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
      </Card>

      {/* Nutrition Insights */}
      {loggedPlans.length > 0 && (
        <Card>
          <View style={styles.insightHeader}>
            <Ionicons name="bulb-outline" size={20} color={COLORS.warning} />
            <Text style={styles.insightTitle}>Nutrition Insights</Text>
          </View>
          {todayPlans.map(plan => {
            const surplus = (plan.totalCalories || 0) - maintenanceCal;
            const goal = surplus > 200 ? 'Gain' : surplus < -200 ? 'Lose' : 'Maintain';
            const splits = goal === 'Lose' ? { protein: 0.40, carbs: 0.30, fat: 0.30 }
              : goal === 'Gain' ? { protein: 0.25, carbs: 0.45, fat: 0.30 }
              : { protein: 0.30, carbs: 0.40, fat: 0.30 };
            const cals = loggedCalories;
            const rec = (pct) => Math.round((maintenanceCal * (surplus > 200 ? 1.15 : surplus < -200 ? 0.85 : 1)) * pct);
            const toGrams = (cal, perGram) => Math.round(cal / perGram);
            const totalCals = rec(1.0);
            const recProtein = toGrams(totalCals * splits.protein, 4);
            const recCarbs = toGrams(totalCals * splits.carbs, 4);
            const recFat = toGrams(totalCals * splits.fat, 9);
            return (
              <View key={plan.id} style={styles.insightBody}>
                <Text style={styles.insightGoal}>Goal: <Text style={{ fontWeight: 'bold', color: surplus > 200 ? COLORS.success : COLORS.error }}>{goal}</Text> · {surplus > 0 ? '+' : ''}{surplus} cal/day</Text>
                <View style={styles.insightRow}>
                  <View style={styles.insightCol}>
                    <Text style={styles.insightMacroLabel}>Protein</Text>
                    <Text style={[styles.insightMacroVal, { color: '#FF6B6B' }]}>{totalProtein.toFixed(0)}g</Text>
                    <Text style={styles.insightRec}>Goal: {recProtein}g</Text>
                  </View>
                  <View style={styles.insightCol}>
                    <Text style={styles.insightMacroLabel}>Carbs</Text>
                    <Text style={[styles.insightMacroVal, { color: '#4ECDC4' }]}>{totalCarbs.toFixed(0)}g</Text>
                    <Text style={styles.insightRec}>Goal: {recCarbs}g</Text>
                  </View>
                  <View style={styles.insightCol}>
                    <Text style={styles.insightMacroLabel}>Fat</Text>
                    <Text style={[styles.insightMacroVal, { color: '#FFD93D' }]}>{totalFat.toFixed(0)}g</Text>
                    <Text style={styles.insightRec}>Goal: {recFat}g</Text>
                  </View>
                </View>
                <View style={styles.insightCalRow}>
                  <Text style={styles.insightCalText}>{cals} cal logged</Text>
                  <Text style={styles.insightCalText}>· {totalCals} cal target</Text>
                </View>
              </View>
            );
          })}
        </Card>
      )}

      {/* Weight Projections */}
      {dietProjections.map(({ plan, points, weekKg, start, surplus }, planIdx) => {
        const maxW = Math.max(...points.map(p => p.weight));
        const minW = Math.min(...points.map(p => p.weight));
        const range = maxW - minW || 1;
        const isUp = surplus >= 0;
        const endW = points[points.length - 1]?.weight || start;
        const baseOff = planIdx * 10;
        return (
          <Card key={plan.id} style={styles.chartCard}>
            <View style={styles.chartHeaderRow}>
              <View style={styles.chartTitleCol}>
                <Text style={styles.chartTitle}>{plan.name}</Text>
                <Text style={styles.chartCal}>{plan.totalCalories} cal/day</Text>
              </View>
              <View style={[styles.weeklyBadge, { backgroundColor: isUp ? 'rgba(76,175,80,0.15)' : 'rgba(244,67,54,0.15)' }]}>
                <Ionicons name={isUp ? 'arrow-up' : 'arrow-down'} size={14} color={isUp ? COLORS.success : COLORS.error} />
                <Text style={[styles.weeklyText, { color: isUp ? COLORS.success : COLORS.error }]}>
                  {isUp ? '+' : ''}{weekKg.toFixed(2)} kg/week
                </Text>
              </View>
            </View>
            <Text style={styles.weeklyDesc}>
              {surplus > 0
                ? `You'll gain ~${weekKg.toFixed(2)} kg per week with this ${surplus > 0 ? 'calorie surplus' : 'calorie deficit'}`
                : surplus < 0
                  ? `You'll lose ~${Math.abs(weekKg).toFixed(2)} kg per week with this calorie deficit`
                  : 'Maintenance calories — weight stays stable'}
            </Text>
            <View style={styles.chartArea}>
              {points.map((pt, i) => {
                const barH = ((pt.weight - minW) / range) * 100;
                const h = projAnim.interpolate({
                  inputRange: [baseOff + i * 1.1, baseOff + i * 1.1 + 1],
                  outputRange: ['0%', `${Math.max(barH, 2)}%`],
                  extrapolate: 'clamp',
                });
                return (
                  <View key={i} style={styles.chartCol}>
                    <View style={styles.chartBarBg}>
                      <Animated.View style={[styles.chartBarFill, { height: h, backgroundColor: isUp ? COLORS.success : COLORS.error }]} />
                    </View>
                    <Text style={styles.chartLabel}>W{pt.week}</Text>
                  </View>
                );
              })}
            </View>
            <View style={styles.chartFooter}>
              <Text style={styles.chartFooterText}>{start} kg</Text>
              <Ionicons name="arrow-forward" size={12} color={COLORS.textSecondary} />
              <Text style={[styles.chartFooterText, { fontWeight: 'bold', color: isUp ? COLORS.success : COLORS.error }]}>{endW.toFixed(1)} kg</Text>
            </View>
          </Card>
        );
      })}

      {/* Diet Plans */}
      <View style={styles.dietSectionHeader}>
        <Text style={styles.sectionTitle}>Diet Plans</Text>
        {carriedFromDate && (
          <Text style={styles.carriedNote}>from {carriedFromDate}</Text>
        )}
      </View>
      <View style={styles.addDietRow}>
        <TouchableOpacity style={styles.addDietBtn} onPress={() => navigation.navigate('AddDietPlan')}>
          <Ionicons name="add-circle-outline" size={16} color={COLORS.primary} />
          <Text style={styles.addDietBtnText}>Create plan for {dateOffset === 0 ? 'today' : selectedDateStr}</Text>
        </TouchableOpacity>
        {exactDayPlans.length > 0 && todayPlans.length > 0 && (
          <TouchableOpacity style={styles.addDietBtn} onPress={() => navigation.navigate('AddDietPlan')}>
            <Ionicons name="create-outline" size={16} color={COLORS.textSecondary} />
            <Text style={[styles.addDietBtnText, { color: COLORS.textSecondary }]}>Override</Text>
          </TouchableOpacity>
        )}
      </View>
      {todayPlans.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="fast-food-outline" size={40} color={COLORS.border} />
          <Text style={styles.emptyText}>No plans today.</Text>
          <TouchableOpacity style={styles.emptyAction} onPress={() => navigation.navigate('AddDietPlan')}>
            <Text style={styles.emptyActionText}>+ Create a diet plan</Text>
          </TouchableOpacity>
        </Card>
      ) : todayPlans.map(plan => {
        const isExpanded = expandedId === plan.id;
        const isLogged = todayLogs.includes(plan.id);
        const surplus = (plan.totalCalories || 0) - maintenanceCal;
        const linkedGoals = goals.filter(g => g.type === 'weight' && g.dietPlanId === plan.id);
        return (
          <Card key={plan.id} style={styles.planCard}>
            <TouchableOpacity style={styles.planHeader} onPress={() => setExpandedId(isExpanded ? null : plan.id)}>
              <View style={styles.planInfo}>
                <Text style={styles.planName}>{plan.name}</Text>
                <Text style={styles.planCal}>{plan.totalCalories} cal · {surplus > 0 ? '+' : ''}{surplus} cal surplus</Text>
              </View>
              <View style={styles.planActions}>
                <TouchableOpacity onPress={() => handleDeletePlan(plan)} style={styles.iconBtn}><Ionicons name="trash-outline" size={18} color={COLORS.error} /></TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.navigate('AddDietPlan', { plan })} style={styles.iconBtn}><Ionicons name="create-outline" size={18} color={COLORS.primary} /></TouchableOpacity>
                <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.textSecondary} />
              </View>
            </TouchableOpacity>
            <View style={styles.logRow}>
              <View style={styles.autoLogBadge}>
                <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
                <Text style={styles.autoLogText}>Auto-tracked</Text>
              </View>
              {linkedGoals.map(g => (
                <Text key={g.id} style={styles.loggedImpact}>
                  +{(Math.abs(surplus) / 7700).toFixed(3)} kg to "{g.title}"
                </Text>
              ))}
            </View>
            {isExpanded && plan.foods && (
              <View style={styles.foodList}>
                <View style={styles.macroTotalRow}>
                  <Text style={styles.macroTotalLabel}>Calories</Text>
                  <Text style={styles.macroTotalValue}>{plan.totalCalories}</Text>
                </View>
                <View style={styles.macroTotalRow}>
                  <Text style={styles.macroTotalLabel}>Protein</Text>
                  <Text style={styles.macroTotalValue}>{plan.totalProtein?.toFixed(0) || 0}g</Text>
                </View>
                <View style={styles.macroTotalRow}>
                  <Text style={styles.macroTotalLabel}>Carbs</Text>
                  <Text style={styles.macroTotalValue}>{plan.totalCarbs?.toFixed(0) || 0}g</Text>
                </View>
                <View style={styles.macroTotalRow}>
                  <Text style={styles.macroTotalLabel}>Fat</Text>
                  <Text style={styles.macroTotalValue}>{plan.totalFat?.toFixed(0) || 0}g</Text>
                </View>
                <View style={styles.foodDivider} />
                {plan.foods.map((food, idx) => (
                  <View key={food.id || idx} style={styles.foodRow}>
                    <View style={styles.foodDot} />
                    <Text style={styles.foodName}>{food.name}</Text>
                    <Text style={styles.foodServing}>x{food.servings}</Text>
                    <Text style={styles.foodCal}>{food.calories * food.servings} cal</Text>
                  </View>
                ))}
              </View>
            )}
            {!isExpanded && plan.foods && (
              <Text style={styles.foodPreview}>{plan.foods.length} items · {plan.totalProtein?.toFixed(0) || 0}g protein</Text>
            )}
          </Card>
        );
      })}

      {/* Goals */}
      <View style={styles.goalsSectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Goals</Text>
          <Text style={styles.goalsCount}>{goals.filter(g => !g.completed).length} active · {goals.length} total</Text>
        </View>
        <TouchableOpacity style={styles.goalAddBtn} onPress={openAddGoal}>
          <Ionicons name="add" size={18} color={COLORS.text} />
          <Text style={styles.goalAddBtnText}>New Goal</Text>
        </TouchableOpacity>
      </View>

      {/* Goals Summary Bar */}
      {goals.length > 0 && (
        <View style={styles.goalsSummary}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: COLORS.primary }]}>{goals.filter(g => !g.completed).length}</Text>
            <Text style={styles.summaryLabel}>Active</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: COLORS.success }]}>{goals.filter(g => g.completed).length}</Text>
            <Text style={styles.summaryLabel}>Done</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{goals.length > 0 ? Math.round((goals.filter(g => g.completed).length / goals.length) * 100) : 0}%</Text>
            <Text style={styles.summaryLabel}>Rate</Text>
          </View>
        </View>
      )}

      {/* Filter Chips */}
      <View style={styles.goalFilters}>
        {['all', 'active', 'completed'].map(f => (
          <TouchableOpacity key={f} style={[styles.filterChip, goalFilter === f && styles.filterChipActive]} onPress={() => setGoalFilter(f)}>
            <Text style={[styles.filterChipText, goalFilter === f && styles.filterChipTextActive]}>{f.charAt(0).toUpperCase() + f.slice(1)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {goals.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="flag-outline" size={40} color={COLORS.border} />
          <Text style={styles.emptyText}>No goals yet. Tap + to create one.</Text>
        </Card>
      ) : (
        goals
          .filter(g => goalFilter === 'all' ? true : goalFilter === 'active' ? !g.completed : g.completed)
          .map(goal => {
            const isWeight = goal.type === 'weight';
            const isCompleted = goal.completed;
            const pct = isWeight
              ? Math.min((goal.progress / goal.target) * 100, 100)
              : goal.direction === 'decrease'
                ? (goal.progress <= goal.target ? 100 : (goal.target / goal.progress) * 100)
                : Math.min((goal.progress / goal.target) * 100, 100);
            const linkedPlan = isWeight ? dietPlans.find(p => p.id === goal.dietPlanId) : null;
            const weekKg = isWeight && goal.surplus ? (goal.surplus * 7) / 7700 : 0;
            const PRIORITY_COLORS = { high: COLORS.error, medium: COLORS.warning, low: COLORS.success };
            const CATEGORY_ICONS = { weight: 'fitness', general: 'flag', cardio: 'walk', strength: 'barbell', nutrition: 'restaurant', habit: 'repeat' };
            const catIcon = isWeight ? 'fitness' : CATEGORY_ICONS[goal.goalCategory] || 'flag';
            const daysSince = Math.ceil((new Date() - new Date(goal.dateCreated)) / (1000 * 60 * 60 * 24));
            const daysLeft = goal.targetDate ? Math.ceil((new Date(goal.targetDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;
            return (
              <Card key={goal.id} style={[styles.goalCard, isCompleted && styles.goalCardDone]}>
                {/* Priority Bar */}
                <View style={[styles.priorityBar, { backgroundColor: PRIORITY_COLORS[goal.priority] || COLORS.textSecondary }]} />

                <View style={styles.goalMainRow}>
                  {/* Progress Ring */}
                  <View style={styles.goalRingCol}>
                    <Svg width={52} height={52}>
                      <SvgCircle cx={26} cy={26} r={22} stroke={COLORS.surfaceLight} strokeWidth={4} fill="none" />
                      <AnimatedCircle cx={26} cy={26} r={22} stroke={isCompleted ? COLORS.success : COLORS.primary} strokeWidth={4} fill="none" strokeDasharray={138.23} strokeDashoffset={goalAnim.interpolate({ inputRange: [0, 1], outputRange: [138.23, 138.23 * (1 - pct / 100)] })} strokeLinecap="round" transform="rotate(-90 26 26)" />
                    </Svg>
                    <Text style={styles.goalRingPct}>{Math.round(pct)}%</Text>
                  </View>

                  {/* Info */}
                  <View style={styles.goalInfoCol}>
                    <View style={styles.goalTopRow}>
                      <Ionicons name={catIcon} size={14} color={isWeight ? COLORS.warning : COLORS.primary} />
                      <Text style={[styles.goalTitle, isCompleted && styles.goalDone]} numberOfLines={1}>{goal.title}</Text>
                      <View style={[styles.priorityDot, { backgroundColor: PRIORITY_COLORS[goal.priority] || COLORS.textSecondary }]} />
                    </View>
                    <Text style={styles.goalProgressText}>
                      {isWeight
                        ? `${goal.progress.toFixed(3)} / ${goal.target.toFixed(1)} kg`
                        : `${goal.progress} / ${goal.target}`}
                    </Text>
                    {isWeight && !isCompleted && (
                      <Text style={styles.goalMetaText}>
                        {weekKg > 0 ? '+' : ''}{weekKg.toFixed(3)} kg/week{goal.dietPlanName ? ` · ${goal.dietPlanName}` : ''}
                      </Text>
                    )}
                    <View style={styles.goalBadgeRow}>
                      <View style={styles.goalDaysBadge}>
                        <Ionicons name="time-outline" size={10} color={COLORS.textSecondary} />
                        <Text style={styles.goalDaysText}>{daysSince}d ago</Text>
                      </View>
                      {daysLeft !== null && daysLeft > 0 && (
                        <View style={[styles.goalDaysBadge, { backgroundColor: daysLeft <= 7 ? 'rgba(244,67,54,0.1)' : COLORS.surfaceLight }]}>
                          <Ionicons name="alarm-outline" size={10} color={daysLeft <= 7 ? COLORS.error : COLORS.textSecondary} />
                          <Text style={[styles.goalDaysText, daysLeft <= 7 && { color: COLORS.error }]}>{daysLeft}d left</Text>
                        </View>
                      )}
                      {linkedPlan && (
                        <View style={styles.goalDaysBadge}>
                          <Ionicons name="restaurant-outline" size={10} color={COLORS.textSecondary} />
                          <Text style={styles.goalDaysText}>{linkedPlan.totalCalories} cal</Text>
                        </View>
                      )}
                    </View>
                  </View>

                  {/* Actions */}
                  <View style={styles.goalActionCol}>
                    <TouchableOpacity onPress={() => openEditGoal(goal)} style={styles.goalActionBtn}><Ionicons name="pencil" size={15} color={COLORS.textSecondary} /></TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeleteGoal(goal.id)} style={styles.goalActionBtn}><Ionicons name="trash-outline" size={15} color={COLORS.error} /></TouchableOpacity>
                  </View>
                </View>

                {/* Progress Bar */}
                <View style={styles.goalProgressBarBg}>
                  <View style={[styles.goalProgressBarFill, { width: `${pct}%`, backgroundColor: isCompleted ? COLORS.success : COLORS.primary }]} />
                </View>

                {/* Footer Badge */}
                <View style={styles.goalFooter}>
                  {isCompleted ? (
                    <View style={styles.completedBadge}><Ionicons name="checkmark-circle" size={12} color={COLORS.success} /><Text style={styles.completedText}>Completed</Text></View>
                  ) : isWeight || goal.dietPlanId ? (
                    <View style={styles.autoBadge}><Ionicons name="sync" size={12} color={COLORS.primary} /><Text style={styles.autoText}>Auto-tracked</Text></View>
                  ) : (
                    <TouchableOpacity style={styles.progressBtn} onPress={() => handleAddProgress(goal)}>
                      <Ionicons name="add-circle-outline" size={12} color={COLORS.primary} />
                      <Text style={styles.progressBtnText}>Log Progress</Text>
                    </TouchableOpacity>
                  )}
                  {goal.notes && (
                    <Text style={styles.goalNotePreview} numberOfLines={1}>{goal.notes}</Text>
                  )}
                </View>
              </Card>
            );
          })
      )}

      {/* Progress Input Modal */}
      <Modal animationType="fade" transparent visible={progressModal.visible} onRequestClose={() => setProgressModal({ visible: false, goal: null, value: '' })}>
        <View style={styles.progressOverlay}>
          <View style={styles.progressModal}>
            <Text style={styles.progressModalTitle}>Log Progress</Text>
            <Text style={styles.progressModalGoal}>{progressModal.goal?.title}</Text>
            <Input label={`Amount (current: ${progressModal.goal?.progress || 0})`} keyboardType="numeric" value={progressModal.value} onChangeText={(t) => setProgressModal(p => ({ ...p, value: t }))} placeholder="e.g. 5" />
            <View style={styles.progressModalActions}>
              <Button title="Cancel" type="secondary" onPress={() => setProgressModal({ visible: false, goal: null, value: '' })} />
              <View style={{ width: SIZES.small }} />
              <Button title="Add Progress" onPress={handleProgressSubmit} />
            </View>
          </View>
        </View>
      </Modal>

      <View style={{ height: 80 }} />

      {/* Goal Modal */}
      <Modal animationType="slide" transparent visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingGoal ? 'Edit' : 'New'} Goal</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}><Ionicons name="close" size={24} color={COLORS.text} /></TouchableOpacity>
            </View>

            {/* Priority */}
            <Text style={styles.fieldLabel}>Priority</Text>
            <View style={styles.priorityRow}>
              {['low', 'medium', 'high'].map(p => (
                <TouchableOpacity key={p} style={[styles.priorityChip, goalPriority === p && styles.priorityChipActive, { borderColor: goalPriority === p ? (p === 'high' ? COLORS.error : p === 'medium' ? COLORS.warning : COLORS.success) : COLORS.border }]} onPress={() => setGoalPriority(p)}>
                  <View style={[styles.priorityDotSm, { backgroundColor: p === 'high' ? COLORS.error : p === 'medium' ? COLORS.warning : COLORS.success }]} />
                  <Text style={[styles.priorityChipText, goalPriority === p && { color: COLORS.text }]}>{p.charAt(0).toUpperCase() + p.slice(1)}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Input label="Title" placeholder={goalType === 'weight' ? 'e.g. Gain 3kg' : 'e.g. Run 50km'} value={goalTitle} onChangeText={setGoalTitle} />
            <Input label="Target Date (YYYY-MM-DD, optional)" placeholder="e.g. 2026-07-01" value={goalTargetDate} onChangeText={setGoalTargetDate} />
            <Input label="Notes (optional)" placeholder="Why this goal? How will you achieve it?" value={goalNotes} onChangeText={setGoalNotes} multiline />

            {goalType === 'weight' ? (
              <>
                <Input label="Current Weight (kg)" keyboardType="numeric" value={currentWeight} onChangeText={setCurrentWeight} />
                <Input label="Target Weight (kg)" keyboardType="numeric" value={goalTarget} onChangeText={setGoalTarget} />
                <Text style={styles.fieldLabel}>Activity Level</Text>
                <View style={styles.chipRow}>
                  {ACTIVITY_FACTORS.map((af, idx) => (
                    <TouchableOpacity key={af.label} style={[styles.chip, activityIdx === idx && styles.chipActive]} onPress={() => setActivityIdx(idx)}>
                      <Text style={[styles.chipText, activityIdx === idx && styles.chipTextActive]}>{af.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={styles.fieldLabel}>Link Diet Plan</Text>
                {dietPlans.length === 0 ? (
                  <Text style={styles.noDietText}>No diet plans yet. Create one first.</Text>
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dietPicker}>
                    {dietPlans.map(dp => (
                      <TouchableOpacity key={dp.id} style={[styles.dietChip, selectedDietId === dp.id && styles.dietChipActive]} onPress={() => setSelectedDietId(dp.id)}>
                        <Text style={[styles.dietChipText, selectedDietId === dp.id && styles.dietChipTextActive]}>{dp.name}</Text>
                        <Text style={[styles.dietChipCal, selectedDietId === dp.id && styles.dietChipCalActive]}>{dp.totalCalories} cal</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
                <Input label="Duration (days)" keyboardType="numeric" value={dietDuration} onChangeText={setDietDuration} />
                {selectedDiet && (
                  <View style={styles.calcCard}>
                    <Text style={styles.calcTitle}>Projection</Text>
                    <View style={styles.calcRow}><Text style={styles.calcLabel}>Maintenance</Text><Text style={styles.calcValue}>{goalMaintCal} cal</Text></View>
                    <View style={styles.calcRow}><Text style={styles.calcLabel}>Diet</Text><Text style={styles.calcValue}>{goalDailyCal} cal</Text></View>
                    <View style={styles.calcRow}><Text style={styles.calcLabel}>Surplus/Deficit</Text><Text style={[styles.calcValue, { color: goalSurplus >= 0 ? COLORS.success : COLORS.error }]}>{goalSurplus > 0 ? '+' : ''}{goalSurplus} cal</Text></View>
                    <View style={styles.calcRow}><Text style={styles.calcLabel}>Per week</Text><Text style={[styles.calcValue, { color: goalSurplus >= 0 ? COLORS.success : COLORS.error }]}>{goalWeekKg > 0 ? '+' : ''}{goalWeekKg.toFixed(3)} kg</Text></View>
                    <View style={[styles.calcRow, styles.calcTotalRow]}><Text style={styles.calcTotalLabel}>Expected Change ({durationDays} days)</Text><Text style={[styles.calcValue, { color: expectedChange >= 0 ? COLORS.success : COLORS.error, fontWeight: 'bold' }]}>{expectedChange > 0 ? '+' : ''}{expectedChange.toFixed(2)} kg</Text></View>
                  </View>
                )}
                <Button title="Save Goal" onPress={handleSaveGoal} style={{ marginVertical: SIZES.base }} />
              </>
            ) : (
              <>
                <Text style={styles.fieldLabel}>Category</Text>
                <View style={styles.categoryRow}>
                  {['general', 'cardio', 'strength', 'nutrition', 'habit'].map(c => (
                    <TouchableOpacity key={c} style={[styles.goalCatChip, goalCategory === c && styles.goalCatChipActive]} onPress={() => setGoalCategory(c)}>
                      <Ionicons name={CATEGORY_ICONS[c]} size={14} color={goalCategory === c ? COLORS.text : COLORS.textSecondary} />
                      <Text style={[styles.goalCatText, goalCategory === c && styles.goalCatTextActive]}>{c.charAt(0).toUpperCase() + c.slice(1)}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={styles.fieldLabel}>Link Diet Plan (auto-track)</Text>
                {dietPlans.length === 0 ? (
                  <Text style={styles.noDietText}>No diet plans yet. Create one first for auto-tracking.</Text>
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dietPicker}>
                    {dietPlans.map(dp => (
                      <TouchableOpacity key={dp.id} style={[styles.dietChip, selectedDietId === dp.id && styles.dietChipActive]} onPress={() => setSelectedDietId(dp.id)}>
                        <Text style={[styles.dietChipText, selectedDietId === dp.id && styles.dietChipTextActive]}>{dp.name}</Text>
                        <Text style={[styles.dietChipCal, selectedDietId === dp.id && styles.dietChipCalActive]}>{dp.totalCalories} cal</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
                {selectedDietId && <Text style={styles.autoHint}>Each time you log "{dietPlans.find(p => p.id === selectedDietId)?.name}", this goal auto-advances.</Text>}
                <View style={styles.directionToggle}>
                  <Text style={styles.fieldLabel}>Direction:</Text>
                  <View style={styles.dirBtns}>
                    <TouchableOpacity style={[styles.dirBtn, goalDirection === 'increase' && styles.dirBtnActive]} onPress={() => setGoalDirection('increase')}><Text style={[styles.dirBtnText, goalDirection === 'increase' && styles.dirBtnTextActive]}>Increase</Text></TouchableOpacity>
                    <TouchableOpacity style={[styles.dirBtn, goalDirection === 'decrease' && styles.dirBtnActive]} onPress={() => setGoalDirection('decrease')}><Text style={[styles.dirBtnText, goalDirection === 'decrease' && styles.dirBtnTextActive]}>Decrease</Text></TouchableOpacity>
                  </View>
                </View>
                <View style={styles.row}>
                  <View style={styles.half}><Input label="Target" keyboardType="numeric" value={goalTarget} onChangeText={setGoalTarget} /></View>
                  <View style={{ width: SIZES.padding }} />
                  <View style={styles.half}><Input label="Current" keyboardType="numeric" value={goalProgress} onChangeText={setGoalProgress} /></View>
                </View>
                <Button title="Save Goal" onPress={handleSaveGoal} style={{ marginTop: SIZES.base }} />
              </>
            )}
            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SIZES.padding },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 40, marginBottom: SIZES.padding },
  title: { fontSize: SIZES.extraLarge, fontWeight: 'bold', color: COLORS.text },
  dateNav: { flexDirection: 'row', alignItems: 'center', marginTop: 4, marginLeft: -4 },
  dateText: { color: COLORS.textSecondary, fontSize: SIZES.font, marginHorizontal: 8 },
  sectionTitle: { fontSize: SIZES.large, fontWeight: 'bold', color: COLORS.text, marginTop: SIZES.padding, marginBottom: SIZES.small },
  dietSectionHeader: { flexDirection: 'row', alignItems: 'baseline', marginTop: SIZES.padding },
  carriedNote: { color: COLORS.textSecondary, fontSize: 11, marginLeft: SIZES.small, fontStyle: 'italic' },
  addDietRow: { flexDirection: 'row', marginBottom: SIZES.small, flexWrap: 'wrap' },
  addDietBtn: { flexDirection: 'row', alignItems: 'center', marginRight: SIZES.medium, paddingVertical: 4 },
  addDietBtnText: { color: COLORS.primary, fontSize: 12, fontWeight: '500', marginLeft: 4 },
  emptyCard: { alignItems: 'center', padding: SIZES.padding, marginBottom: SIZES.small },
  emptyText: { color: COLORS.textSecondary, fontSize: SIZES.font, marginTop: SIZES.small },
  emptyAction: { marginTop: SIZES.small, paddingHorizontal: SIZES.medium, paddingVertical: SIZES.base, borderRadius: 20, backgroundColor: COLORS.surfaceLight, borderWidth: 1, borderColor: COLORS.primary },
  emptyActionText: { color: COLORS.primary, fontWeight: 'bold', fontSize: SIZES.font },

  // Nutrition Card
  nutritionCard: { marginBottom: SIZES.small },
  ringRow: { flexDirection: 'row', alignItems: 'center' },
  ringWrap: { width: 170, height: 170, justifyContent: 'center', alignItems: 'center' },
  ringCenter: { position: 'absolute', alignItems: 'center' },
  ringCalories: { fontSize: 28, fontWeight: 'bold', color: COLORS.text },
  ringLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: -2 },
  ringStats: { flex: 1, marginLeft: SIZES.small },
  ringTarget: { fontSize: 22, fontWeight: 'bold', color: COLORS.text },
  ringTargetLabel: { fontSize: 11, color: COLORS.textSecondary },
  ringDiff: { flexDirection: 'row', alignItems: 'center', marginTop: SIZES.base },
  ringDiffText: { fontSize: 13, fontWeight: 'bold', marginLeft: 4 },

  // Macros
  macroSection: { marginTop: SIZES.medium, paddingTop: SIZES.medium, borderTopWidth: 1, borderTopColor: COLORS.border },
  macroRow: { marginBottom: SIZES.small },
  macroLabelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  macroDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  macroLabel: { color: COLORS.text, fontSize: SIZES.font, flex: 1 },
  macroGrams: { color: COLORS.textSecondary, fontSize: SIZES.font, fontWeight: '500' },
  macroBarBg: { height: 6, backgroundColor: COLORS.surfaceLight, borderRadius: 3, overflow: 'hidden' },
  macroBarFill: { height: '100%', borderRadius: 3 },

  // Chart
  chartCard: { padding: SIZES.medium, marginBottom: SIZES.small },
  chartHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  chartTitleCol: { flex: 1 },
  chartTitle: { color: COLORS.text, fontWeight: 'bold', fontSize: SIZES.font },
  chartCal: { color: COLORS.textSecondary, fontSize: 11, marginTop: 1 },
  weeklyBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIZES.small, paddingVertical: 4, borderRadius: 12 },
  weeklyText: { fontSize: 12, fontWeight: 'bold', marginLeft: 4 },
  weeklyDesc: { color: COLORS.textSecondary, fontSize: 11, marginBottom: 8, fontStyle: 'italic' },
  chartArea: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: CHART_H, marginVertical: 4 },
  chartCol: { flex: 1, alignItems: 'center' },
  chartBarBg: { width: '60%', maxWidth: 16, height: '100%', backgroundColor: COLORS.surfaceLight, borderRadius: 3, justifyContent: 'flex-end', overflow: 'hidden' },
  chartBarFill: { width: '100%', borderRadius: 3, minHeight: 2 },
  chartLabel: { color: COLORS.textSecondary, fontSize: 8, marginTop: 2 },
  chartFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 4, gap: 6 },
  chartFooterText: { color: COLORS.textSecondary, fontSize: 12 },

  // Diet plans
  planCard: { marginBottom: SIZES.small },
  planHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planInfo: { flex: 1 },
  planName: { color: COLORS.text, fontWeight: 'bold', fontSize: SIZES.font },
  planCal: { color: COLORS.primary, fontSize: 11, marginTop: 1 },
  planActions: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { marginLeft: SIZES.small, padding: 4 },
  logRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: COLORS.border },
  autoLogBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(76,175,80,0.1)', paddingHorizontal: SIZES.small, paddingVertical: 3, borderRadius: 10 },
  autoLogText: { color: COLORS.success, marginLeft: 4, fontSize: 10, fontWeight: '600' },
  loggedImpact: { color: COLORS.textSecondary, fontSize: 10, fontStyle: 'italic' },
  foodPreview: { color: COLORS.textSecondary, fontSize: 10, marginTop: 4 },
  foodList: { marginTop: SIZES.small, paddingTop: SIZES.small, borderTopWidth: 1, borderTopColor: COLORS.border },
  macroTotalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 },
  macroTotalLabel: { color: COLORS.textSecondary, fontSize: 11 },
  macroTotalValue: { color: COLORS.text, fontWeight: '500', fontSize: 11 },
  foodDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 4 },
  foodRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 3 },
  foodDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: COLORS.primary, marginRight: 6 },
  foodName: { flex: 1, color: COLORS.text, fontSize: SIZES.font },
  foodServing: { color: COLORS.textSecondary, fontSize: 11, marginRight: 6 },
  foodCal: { color: COLORS.text, fontWeight: '500', minWidth: 40, textAlign: 'right' },

  // Goals Section Header
  goalsSectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SIZES.padding },
  goalAddBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary, paddingHorizontal: SIZES.medium, paddingVertical: 6, borderRadius: 16 },
  goalAddBtnText: { color: COLORS.text, fontWeight: 'bold', fontSize: 12, marginLeft: 4 },
  goalsCount: { color: COLORS.textSecondary, fontSize: SIZES.font },
  goalsSummary: { flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: SIZES.radius, padding: SIZES.medium, marginBottom: SIZES.small },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryValue: { fontSize: SIZES.large, fontWeight: 'bold' },
  summaryLabel: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  summaryDivider: { width: 1, backgroundColor: COLORS.border, marginVertical: 4 },
  goalFilters: { flexDirection: 'row', marginBottom: SIZES.small },
  filterChip: { paddingHorizontal: SIZES.medium, paddingVertical: 6, borderRadius: 16, marginRight: SIZES.small, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterChipText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '500' },
  filterChipTextActive: { color: COLORS.text },

  // Goals Cards
  goalCard: { padding: 0, overflow: 'hidden', marginBottom: SIZES.small },
  goalCardDone: { opacity: 0.7 },
  priorityBar: { height: 3, width: '100%' },
  goalMainRow: { flexDirection: 'row', padding: SIZES.medium, paddingBottom: SIZES.small },
  goalRingCol: { alignItems: 'center', justifyContent: 'center', marginRight: SIZES.small },
  goalRingPct: { fontSize: 9, fontWeight: 'bold', color: COLORS.text, marginTop: 2 },
  goalInfoCol: { flex: 1, justifyContent: 'center' },
  goalTopRow: { flexDirection: 'row', alignItems: 'center' },
  goalTitle: { color: COLORS.text, fontWeight: 'bold', fontSize: SIZES.font, marginLeft: 4, flex: 1 },
  goalDone: { textDecorationLine: 'line-through', color: COLORS.textSecondary },
  priorityDot: { width: 6, height: 6, borderRadius: 3, marginLeft: 4 },
  goalProgressText: { color: COLORS.textSecondary, fontSize: 11, marginTop: 1, marginLeft: 18 },
  goalMetaText: { color: COLORS.textSecondary, fontSize: 10, marginTop: 1, marginLeft: 18 },
  goalBadgeRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4, marginLeft: 18 },
  goalDaysBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surfaceLight, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, marginRight: 4, marginTop: 2 },
  goalDaysText: { color: COLORS.textSecondary, fontSize: 9, marginLeft: 3 },
  goalActionCol: { justifyContent: 'flex-start', alignItems: 'center', marginLeft: SIZES.small },
  goalActionBtn: { padding: 4, marginBottom: 2 },
  goalProgressBarBg: { height: 4, backgroundColor: COLORS.surfaceLight, marginHorizontal: SIZES.medium, marginBottom: SIZES.small, borderRadius: 2, overflow: 'hidden' },
  goalProgressBarFill: { height: '100%', borderRadius: 2 },
  goalFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SIZES.medium, paddingBottom: SIZES.small },
  goalNotePreview: { color: COLORS.textSecondary, fontSize: 10, flex: 1, marginLeft: SIZES.small, fontStyle: 'italic' },
  progressBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surfaceLight, paddingHorizontal: SIZES.small, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: COLORS.primary },
  progressBtnText: { color: COLORS.primary, fontWeight: 'bold', fontSize: 10, marginLeft: 3 },
  completedBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(76,175,80,0.1)', paddingHorizontal: SIZES.small, paddingVertical: 3, borderRadius: 10 },
  completedText: { color: COLORS.success, marginLeft: 3, fontWeight: 'bold', fontSize: 10 },
  autoBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(33,150,243,0.1)', paddingHorizontal: SIZES.small, paddingVertical: 3, borderRadius: 10 },
  autoText: { color: COLORS.primary, marginLeft: 3, fontSize: 10 },

  // Progress Input Modal
  progressOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: SIZES.padding },
  progressModal: { backgroundColor: COLORS.surface, borderRadius: SIZES.radius, padding: SIZES.padding, width: '100%', maxWidth: 320 },
  // Nutrition Insights
  insightHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: SIZES.base },
  insightTitle: { fontSize: SIZES.medium, fontWeight: 'bold', color: COLORS.text, marginLeft: SIZES.base },
  insightBody: { marginTop: SIZES.base },
  insightGoal: { fontSize: SIZES.font, color: COLORS.textSecondary, marginBottom: SIZES.base },
  insightRow: { flexDirection: 'row', justifyContent: 'space-between' },
  insightCol: { alignItems: 'center', flex: 1 },
  insightMacroLabel: { fontSize: 11, color: COLORS.textSecondary },
  insightMacroVal: { fontSize: SIZES.large, fontWeight: 'bold', marginTop: 2 },
  insightRec: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  insightCalRow: { flexDirection: 'row', justifyContent: 'center', marginTop: SIZES.base, paddingTop: SIZES.base, borderTopWidth: 1, borderTopColor: COLORS.border },
  insightCalText: { fontSize: SIZES.small, color: COLORS.textSecondary },

  progressModalTitle: { fontSize: SIZES.large, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  progressModalGoal: { color: COLORS.textSecondary, fontSize: SIZES.font, marginBottom: SIZES.medium },
  progressModalActions: { flexDirection: 'row', marginTop: SIZES.small },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SIZES.padding, minHeight: 350 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SIZES.padding },
  modalTitle: { fontSize: SIZES.extraLarge, fontWeight: 'bold', color: COLORS.text },
  priorityRow: { flexDirection: 'row', marginBottom: SIZES.medium },
  priorityChip: { flexDirection: 'row', alignItems: 'center', flex: 1, paddingVertical: 8, borderRadius: SIZES.radius, borderWidth: 1, marginRight: 6, justifyContent: 'center', backgroundColor: COLORS.surface },
  priorityChipActive: { backgroundColor: COLORS.surfaceLight },
  priorityDotSm: { width: 8, height: 8, borderRadius: 4, marginRight: 4 },
  priorityChipText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: SIZES.medium },
  goalCatChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIZES.small, paddingVertical: 6, borderRadius: 16, marginRight: 6, marginBottom: 4, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  goalCatChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  goalCatText: { color: COLORS.textSecondary, fontSize: 11, marginLeft: 4, fontWeight: '500' },
  goalCatTextActive: { color: COLORS.text },
  typeToggle: { flexDirection: 'row', marginBottom: SIZES.padding, backgroundColor: COLORS.background, borderRadius: SIZES.radius, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border },
  typeBtn: { flex: 1, flexDirection: 'row', paddingVertical: SIZES.small, alignItems: 'center', justifyContent: 'center' },
  typeBtnActive: { backgroundColor: COLORS.primary },
  typeBtnText: { color: COLORS.textSecondary, fontWeight: 'bold', marginLeft: 6 },
  typeBtnTextActive: { color: COLORS.text },
  fieldLabel: { color: COLORS.text, fontSize: SIZES.font, fontWeight: '500', marginBottom: 6, marginTop: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: SIZES.small },
  chip: { paddingHorizontal: SIZES.medium, paddingVertical: 4, borderRadius: 16, marginRight: 6, marginBottom: 4, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.textSecondary, fontSize: 11 },
  chipTextActive: { color: COLORS.text, fontWeight: 'bold' },
  noDietText: { color: COLORS.textSecondary, fontSize: SIZES.font, fontStyle: 'italic', marginBottom: SIZES.small },
  autoHint: { color: COLORS.textSecondary, fontSize: 11, fontStyle: 'italic', marginBottom: SIZES.small, marginTop: -4 },
  dietPicker: { marginBottom: SIZES.small },
  dietChip: { paddingHorizontal: SIZES.medium, paddingVertical: 6, borderRadius: SIZES.radius, marginRight: 6, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, minWidth: 80 },
  dietChipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  dietChipText: { color: COLORS.text, fontWeight: 'bold', fontSize: SIZES.font },
  dietChipTextActive: { color: COLORS.text },
  dietChipCal: { color: COLORS.textSecondary, fontSize: 10, marginTop: 1 },
  dietChipCalActive: { color: COLORS.text },
  calcCard: { backgroundColor: COLORS.surfaceLight, borderRadius: SIZES.radius, padding: SIZES.medium, marginBottom: SIZES.small },
  calcTitle: { color: COLORS.text, fontWeight: 'bold', fontSize: SIZES.medium, marginBottom: 4 },
  calcRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  calcLabel: { color: COLORS.textSecondary, fontSize: SIZES.font },
  calcValue: { color: COLORS.text, fontWeight: '500' },
  calcTotalRow: { borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 4, paddingTop: 4 },
  calcTotalLabel: { color: COLORS.text, fontWeight: 'bold' },
  directionToggle: { marginBottom: SIZES.padding },
  dirBtns: { flexDirection: 'row', backgroundColor: COLORS.background, borderRadius: SIZES.radius, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border },
  dirBtn: { flex: 1, paddingVertical: SIZES.small, alignItems: 'center' },
  dirBtnActive: { backgroundColor: COLORS.primary },
  dirBtnText: { color: COLORS.textSecondary, fontWeight: 'bold' },
  dirBtnTextActive: { color: COLORS.text },
  row: { flexDirection: 'row' },
  half: { flex: 1 },
});

export default FitnessScreen;
