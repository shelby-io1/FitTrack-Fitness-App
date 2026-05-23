import React, { useState, useContext, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';

const ACTIVITY_FACTORS = [
  { label: 'Sedentary', value: 1.2 },
  { label: 'Light', value: 1.375 },
  { label: 'Moderate', value: 1.55 },
  { label: 'Active', value: 1.725 },
  { label: 'Very Active', value: 1.9 },
];

const GoalsScreen = () => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const { goals, addGoal, updateGoal, deleteGoal, dietPlans, user } = useContext(AppContext);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);

  const [goalType, setGoalType] = useState('general');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalProgress, setGoalProgress] = useState('0');
  const [goalDirection, setGoalDirection] = useState('increase');
  const [currentWeight, setCurrentWeight] = useState(user?.weight?.toString() || '70');
  const [activityIdx, setActivityIdx] = useState(2);
  const [selectedDietId, setSelectedDietId] = useState(null);
  const [dietDuration, setDietDuration] = useState('30');

  const userAge = user?.age || 25;
  const userHeight = user?.height || 175;

  const calcMaintenance = () => {
    const w = parseFloat(currentWeight) || 70;
    const h = userHeight;
    const a = userAge;
    const bmr = 10 * w + 6.25 * h - 5 * a + 5;
    return Math.round(bmr * ACTIVITY_FACTORS[activityIdx].value);
  };

  const maintenanceCal = useMemo(calcMaintenance, [currentWeight, activityIdx, userAge, userHeight]);

  const selectedDiet = useMemo(
    () => dietPlans.find(p => p.id === selectedDietId),
    [selectedDietId, dietPlans]
  );

  const dietDailyCal = selectedDiet?.totalCalories || 0;
  const surplus = dietDailyCal - maintenanceCal;
  const durationDays = parseInt(dietDuration) || 30;
  const expectedChange = durationDays > 0 ? ((surplus * durationDays) / 7700) : 0;

  const openAddModal = () => {
    setEditingGoal(null);
    setGoalType('general');
    setGoalTitle('');
    setGoalTarget('');
    setGoalProgress('0');
    setGoalDirection('increase');
    setCurrentWeight(user?.weight?.toString() || '70');
    setActivityIdx(2);
    setSelectedDietId(null);
    setDietDuration('30');
    setModalVisible(true);
  };

  const openEditModal = (goal) => {
    setEditingGoal(goal);
    setGoalType(goal.type || 'general');
    setGoalTitle(goal.title);
    setGoalTarget(goal.targetWeight?.toString() || goal.target.toString());
    setGoalProgress(goal.progress.toString());
    setGoalDirection(goal.direction || 'increase');
    setCurrentWeight(goal.startWeight?.toString() || user?.weight?.toString() || '70');
    setActivityIdx(goal.activityIdx || 2);
    setSelectedDietId(goal.dietPlanId || null);
    setDietDuration(goal.duration?.toString() || '30');
    setModalVisible(true);
  };

  const handleSave = () => {
    if (!goalTitle || !goalTarget || isNaN(goalTarget)) {
      Alert.alert('Invalid Input', 'Please enter a valid title and target.');
      return;
    }

    const base = {
      id: editingGoal ? editingGoal.id : Date.now().toString(),
      title: goalTitle,
      completed: false,
      dateCreated: editingGoal ? editingGoal.dateCreated : new Date().toISOString().split('T')[0],
    };

    if (goalType === 'weight') {
      const w = parseFloat(currentWeight) || 70;
      const goal = parseFloat(goalTarget);
      const dir = goal >= w ? 'increase' : 'decrease';
      const diff = Math.abs(goal - w);
      const expected = Math.abs(expectedChange);
      const pct = expected > 0 ? Math.min((diff / expected) * 100, 100) : 0;
      const planData = {
        ...base,
        type: 'weight',
        direction: dir,
        target: diff,
        targetWeight: goal,
        startWeight: w,
        progress: 0,
        maintenanceCal,
        activityIdx,
        dietPlanId: selectedDietId,
        dietPlanName: selectedDiet?.name || null,
        dietDailyCal,
        surplus,
        duration: durationDays,
        expectedChange,
        completed: false,
      };
      if (editingGoal) updateGoal(planData); else addGoal(planData);
    } else {
      const t = parseFloat(goalTarget);
      const p = parseFloat(goalProgress) || 0;
      const planData = {
        ...base,
        type: 'general',
        target: t,
        progress: p,
        direction: goalDirection,
        completed: goalDirection === 'decrease' ? p <= t : p >= t,
      };
      if (editingGoal) updateGoal(planData); else addGoal(planData);
    }
    setModalVisible(false);
  };

  const handleDelete = (id) => {
    Alert.alert("Delete Goal", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteGoal(id) }
    ]);
  };

  const handleAddProgress = (goal) => {
    if (goal.type === 'weight') {
      const dailyChange = Math.abs(goal.surplus || 0) / 7700;
      const newP = Math.min(goal.progress + dailyChange, goal.target);
      updateGoal({ ...goal, progress: newP, completed: newP >= goal.target });
    } else {
      const newProgress = goal.direction === 'decrease' ? goal.progress - 1 : goal.progress + 1;
      updateGoal({
        ...goal,
        progress: newProgress,
        completed: goal.direction === 'decrease' ? newProgress <= goal.target : newProgress >= goal.target,
      });
    }
  };

  const renderGoal = ({ item }) => {
    const isWeight = item.type === 'weight';
    const isDecrease = item.direction === 'decrease';
    const isCompleted = item.completed;
    const percentage = isWeight
      ? Math.min((item.progress / item.target) * 100, 100)
      : isDecrease
        ? (item.progress <= item.target ? 100 : (item.target / item.progress) * 100)
        : Math.min((item.progress / item.target) * 100, 100);

    return (
      <Card style={styles.goalCard}>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <Ionicons
              name={isWeight ? 'fitness' : 'flag'}
              size={20}
              color={isWeight ? COLORS.warning : COLORS.primary}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.goalTitle, isCompleted && styles.goalCompletedText]}>
              {item.title}
            </Text>
          </View>
          <View style={styles.actionButtons}>
            <TouchableOpacity onPress={() => openEditModal(item)} style={styles.iconBtn}>
              <Ionicons name="pencil" size={20} color={COLORS.primary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.iconBtn}>
              <Ionicons name="trash-outline" size={20} color={COLORS.error} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBarFill, { width: `${percentage}%` }]} />
          </View>
          {isWeight ? (
            <Text style={styles.progressText}>
              {item.progress} / {item.target.toFixed(1)} kg
            </Text>
          ) : (
            <Text style={styles.progressText}>{item.progress} / {item.target}</Text>
          )}
        </View>

        {isWeight && !isCompleted && (
          <View style={styles.dietInfoRow}>
            <Ionicons name="restaurant-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.dietInfoText}>
              {item.dietPlanName || 'No diet linked'} · {item.surplus > 0 ? '+' : ''}{item.surplus} cal/day
            </Text>
          </View>
        )}

        <View style={styles.cardFooter}>
          {isCompleted ? (
            <View style={styles.completedBadge}>
              <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
              <Text style={styles.completedText}>Completed</Text>
            </View>
          ) : isWeight ? (
            <View style={styles.autoBadge}>
              <Ionicons name="sync" size={14} color={COLORS.primary} />
              <Text style={styles.autoText}>Auto-tracked via diet logs</Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.addProgressBtn} onPress={() => handleAddProgress(item)}>
              <Text style={styles.addProgressText}>+1 Progress</Text>
            </TouchableOpacity>
          )}
        </View>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Fitness Goals</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openAddModal}>
          <Ionicons name="add" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {goals.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="flag-outline" size={60} color={COLORS.border} />
          <Text style={styles.emptyText}>No goals yet.</Text>
          <Text style={styles.emptySubtext}>Set a new fitness goal!</Text>
        </View>
      ) : (
        <FlatList
          data={goals}
          keyExtractor={(item) => item.id}
          renderItem={renderGoal}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingGoal ? 'Edit Goal' : 'New Goal'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.typeToggle}>
              <TouchableOpacity
                style={[styles.typeBtn, goalType === 'general' && styles.typeBtnActive]}
                onPress={() => setGoalType('general')}
              >
                <Ionicons name="flag" size={18} color={goalType === 'general' ? COLORS.text : COLORS.textSecondary} />
                <Text style={[styles.typeBtnText, goalType === 'general' && styles.typeBtnTextActive]}>General</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, goalType === 'weight' && styles.typeBtnActive]}
                onPress={() => setGoalType('weight')}
              >
                <Ionicons name="fitness" size={18} color={goalType === 'weight' ? COLORS.text : COLORS.textSecondary} />
                <Text style={[styles.typeBtnText, goalType === 'weight' && styles.typeBtnTextActive]}>Weight Goal</Text>
              </TouchableOpacity>
            </View>

            <Input
              label="Goal Title"
              placeholder={goalType === 'weight' ? 'e.g. Gain 3kg with diet' : 'e.g. Run 50km'}
              value={goalTitle}
              onChangeText={setGoalTitle}
            />

            {goalType === 'weight' ? (
              <>
                <Input
                  label="Current Weight (kg)"
                  placeholder="e.g. 70"
                  keyboardType="numeric"
                  value={currentWeight}
                  onChangeText={setCurrentWeight}
                />
                <Input
                  label="Target Weight (kg)"
                  placeholder="e.g. 75"
                  keyboardType="numeric"
                  value={goalTarget}
                  onChangeText={setGoalTarget}
                />

                <Text style={styles.fieldLabel}>Activity Level</Text>
                <View style={styles.activityRow}>
                  {ACTIVITY_FACTORS.map((af, idx) => (
                    <TouchableOpacity
                      key={af.label}
                      style={[styles.activityChip, activityIdx === idx && styles.activityChipActive]}
                      onPress={() => setActivityIdx(idx)}
                    >
                      <Text style={[styles.activityText, activityIdx === idx && styles.activityTextActive]}>
                        {af.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.fieldLabel}>Link Diet Plan</Text>
                {dietPlans.length === 0 ? (
                  <Text style={styles.noDietText}>No diet plans yet. Create one in the Diet tab.</Text>
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dietPickerRow}>
                    {dietPlans.map(dp => (
                      <TouchableOpacity
                        key={dp.id}
                        style={[styles.dietChip, selectedDietId === dp.id && styles.dietChipActive]}
                        onPress={() => setSelectedDietId(dp.id)}
                      >
                        <Text style={[styles.dietChipText, selectedDietId === dp.id && styles.dietChipTextActive]}>
                          {dp.name}
                        </Text>
                        <Text style={[styles.dietChipCal, selectedDietId === dp.id && styles.dietChipCalActive]}>
                          {dp.totalCalories} cal
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}

                <Input
                  label="Duration (days)"
                  placeholder="e.g. 30"
                  keyboardType="numeric"
                  value={dietDuration}
                  onChangeText={setDietDuration}
                />

                {selectedDiet && (
                  <View style={styles.calcCard}>
                    <Text style={styles.calcTitle}>Projected Results</Text>
                    <View style={styles.calcRow}>
                      <Text style={styles.calcLabel}>Maintenance Calories</Text>
                      <Text style={styles.calcValue}>{maintenanceCal} cal</Text>
                    </View>
                    <View style={styles.calcRow}>
                      <Text style={styles.calcLabel}>Diet Daily Calories</Text>
                      <Text style={styles.calcValue}>{dietDailyCal} cal</Text>
                    </View>
                    <View style={styles.calcRow}>
                      <Text style={styles.calcLabel}>Daily Surplus/Deficit</Text>
                      <Text style={[styles.calcValue, { color: surplus >= 0 ? COLORS.success : COLORS.error }]}>
                        {surplus > 0 ? '+' : ''}{surplus} cal
                      </Text>
                    </View>
                    <View style={styles.calcRow}>
                      <Text style={styles.calcLabel}>Duration</Text>
                      <Text style={styles.calcValue}>{durationDays} days</Text>
                    </View>
                    <View style={[styles.calcRow, styles.calcTotalRow]}>
                      <Text style={styles.calcTotalLabel}>Expected Weight Change</Text>
                      <Text style={[styles.calcTotalValue, { color: expectedChange >= 0 ? COLORS.success : COLORS.error }]}>
                        {expectedChange > 0 ? '+' : ''}{expectedChange.toFixed(2)} kg
                      </Text>
                    </View>
                  </View>
                )}

                <Button title="Save Goal" onPress={handleSave} style={{ marginVertical: SIZES.base }} />
              </>
            ) : (
              <>
                <View style={styles.directionToggle}>
                  <Text style={styles.fieldLabel}>Goal Type:</Text>
                  <View style={styles.directionBtns}>
                    <TouchableOpacity
                      style={[styles.dirBtn, goalDirection === 'increase' && styles.dirBtnActive]}
                      onPress={() => setGoalDirection('increase')}
                    >
                      <Text style={[styles.dirBtnText, goalDirection === 'increase' && styles.dirBtnTextActive]}>Increase</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.dirBtn, goalDirection === 'decrease' && styles.dirBtnActive]}
                      onPress={() => setGoalDirection('decrease')}
                    >
                      <Text style={[styles.dirBtnText, goalDirection === 'decrease' && styles.dirBtnTextActive]}>Decrease</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.row}>
                  <View style={styles.flexHalf}>
                    <Input
                      label="Target"
                      placeholder="e.g. 5"
                      keyboardType="numeric"
                      value={goalTarget}
                      onChangeText={setGoalTarget}
                    />
                  </View>
                  <View style={{ width: SIZES.padding }} />
                  <View style={styles.flexHalf}>
                    <Input
                      label="Current"
                      placeholder="e.g. 0"
                      keyboardType="numeric"
                      value={goalProgress}
                      onChangeText={setGoalProgress}
                    />
                  </View>
                </View>

                <Button title="Save Goal" onPress={handleSave} style={{ marginTop: SIZES.base }} />
              </>
            )}

            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.padding,
    marginTop: 40,
    marginBottom: SIZES.padding,
  },
  title: {
    fontSize: SIZES.huge,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingHorizontal: SIZES.padding,
    paddingBottom: 100,
  },
  goalCard: {
    padding: SIZES.medium,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.small,
  },
  goalTitle: {
    color: COLORS.text,
    fontSize: SIZES.large,
    fontWeight: 'bold',
    flex: 1,
  },
  goalCompletedText: {
    textDecorationLine: 'line-through',
    color: COLORS.textSecondary,
  },
  actionButtons: {
    flexDirection: 'row',
  },
  iconBtn: {
    marginLeft: SIZES.medium,
  },
  progressSection: {
    marginVertical: SIZES.small,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  progressText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.small,
    textAlign: 'right',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: SIZES.base,
  },
  addProgressBtn: {
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: SIZES.medium,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  addProgressText: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 12,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    paddingHorizontal: SIZES.medium,
    paddingVertical: 6,
    borderRadius: 12,
  },
  completedText: {
    color: COLORS.success,
    marginLeft: 4,
    fontWeight: 'bold',
    fontSize: 12,
  },
  autoBadge: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: SIZES.medium, paddingVertical: 6, borderRadius: 12,
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
  },
  autoText: {
    color: COLORS.primary, marginLeft: 4, fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.text,
    fontSize: SIZES.large,
    fontWeight: 'bold',
    marginTop: SIZES.medium,
  },
  emptySubtext: {
    color: COLORS.textSecondary,
    fontSize: SIZES.font,
    marginTop: SIZES.base,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SIZES.padding,
    minHeight: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.padding,
  },
  modalTitle: {
    fontSize: SIZES.extraLarge,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  row: {
    flexDirection: 'row',
  },
  flexHalf: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  directionToggle: {
    marginBottom: SIZES.padding,
  },
  fieldLabel: {
    color: COLORS.text,
    fontSize: SIZES.font,
    marginBottom: SIZES.base,
    fontWeight: '500',
  },
  directionBtns: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dirBtn: {
    flex: 1,
    paddingVertical: SIZES.small,
    alignItems: 'center',
  },
  dirBtnActive: {
    backgroundColor: COLORS.primary,
  },
  dirBtnText: {
    color: COLORS.textSecondary,
    fontWeight: 'bold',
  },
  dirBtnTextActive: {
    color: COLORS.text,
  },
  typeToggle: {
    flexDirection: 'row',
    marginBottom: SIZES.padding,
    backgroundColor: COLORS.background,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: SIZES.small,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeBtnActive: {
    backgroundColor: COLORS.primary,
  },
  typeBtnText: {
    color: COLORS.textSecondary,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  typeBtnTextActive: {
    color: COLORS.text,
  },
  activityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SIZES.padding,
  },
  activityChip: {
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.base,
    borderRadius: 20,
    marginRight: SIZES.small,
    marginBottom: SIZES.small,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  activityChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  activityText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.small,
  },
  activityTextActive: {
    color: COLORS.text,
    fontWeight: 'bold',
  },
  noDietText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.font,
    marginBottom: SIZES.padding,
    fontStyle: 'italic',
  },
  dietPickerRow: {
    marginBottom: SIZES.padding,
  },
  dietChip: {
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.small,
    borderRadius: SIZES.radius,
    marginRight: SIZES.small,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    minWidth: 100,
  },
  dietChipActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  dietChipText: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: SIZES.font,
  },
  dietChipTextActive: {
    color: COLORS.text,
  },
  dietChipCal: {
    color: COLORS.textSecondary,
    fontSize: SIZES.small,
    marginTop: 2,
  },
  dietChipCalActive: {
    color: COLORS.text,
  },
  calcCard: {
    backgroundColor: COLORS.surfaceLight,
    borderRadius: SIZES.radius,
    padding: SIZES.medium,
    marginBottom: SIZES.padding,
  },
  calcTitle: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: SIZES.medium,
    marginBottom: SIZES.small,
  },
  calcRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  calcLabel: {
    color: COLORS.textSecondary,
    fontSize: SIZES.font,
  },
  calcValue: {
    color: COLORS.text,
    fontWeight: '500',
  },
  calcTotalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: SIZES.small,
    paddingTop: SIZES.small,
  },
  calcTotalLabel: {
    color: COLORS.text,
    fontSize: SIZES.font,
    fontWeight: 'bold',
  },
  calcTotalValue: {
    fontWeight: 'bold',
    fontSize: SIZES.medium,
  },
  dietInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.small,
  },
  dietInfoText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.small,
    marginLeft: 4,
  },
});

export default GoalsScreen;
