import React, { useContext, useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { Card } from '../../components/Card';

const CHART_H = 150;

const DietPlansScreen = ({ navigation }) => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const { dietPlans, deleteDietPlan, selectedDateStr, dateOffset, setDateOffset, goals, dietLogs, toggleDietLog, user } = useContext(AppContext);
  const [expandedId, setExpandedId] = useState(null);

  const todayPlans = dietPlans.filter(p => p.date === selectedDateStr).sort((a, b) => b.id - a.id);
  const todayCalories = todayPlans.reduce((sum, p) => sum + (p.totalCalories || 0), 0);
  const todayLogs = dietLogs[selectedDateStr] || [];

  const estimateMaintenance = () => {
    const w = parseFloat(user?.weight) || 70;
    const h = parseFloat(user?.height) || 175;
    const a = parseFloat(user?.age) || 25;
    return Math.round(10 * w + 6.25 * h - 5 * a + 5) * 1.55;
  };

  const maintenanceCal = useMemo(estimateMaintenance, [user]);

  const dietProjections = useMemo(() => {
    return todayPlans.map(plan => {
      const cal = plan.totalCalories || 0;
      const surplus = cal - maintenanceCal;
      const dailyKg = surplus / 7700;
      const weeks = 8;
      const start = parseFloat(user?.weight) || 70;
      const points = [];
      for (let w = 0; w <= weeks; w++) {
        points.push({ week: w, weight: start + dailyKg * 7 * w });
      }
      return { plan, points, dailyKg, start, surplus };
    });
  }, [todayPlans, maintenanceCal, user]);

  const handleDelete = (plan) => {
    Alert.alert('Delete Plan', `Remove "${plan.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteDietPlan(plan.id) },
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Diet Plans</Text>
          <View style={styles.dateNav}>
            <TouchableOpacity onPress={() => setDateOffset(prev => prev - 1)}>
              <Ionicons name="chevron-back" size={22} color={COLORS.primary} />
            </TouchableOpacity>
            <Text style={styles.dateText}>
              {dateOffset === 0 ? 'Today' : new Date(selectedDateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </Text>
            <TouchableOpacity onPress={() => setDateOffset(prev => prev + 1)} disabled={dateOffset >= 0}>
              <Ionicons name="chevron-forward" size={22} color={dateOffset >= 0 ? COLORS.surfaceLight : COLORS.primary} />
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AddDietPlan')}>
          <Ionicons name="add" size={28} color={COLORS.background} />
        </TouchableOpacity>
      </View>

      <Card style={styles.summaryCard}>
        <Ionicons name="restaurant-outline" size={28} color={COLORS.primary} />
        <Text style={styles.summaryLabel}>Today's Total Calories</Text>
        <Text style={styles.summaryValue}>{todayCalories}</Text>
        <Text style={styles.summaryUnit}>kcal</Text>
      </Card>

      {dietProjections.map(({ plan, points, dailyKg, start, surplus }) => {
        const maxW = Math.max(...points.map(p => p.weight));
        const minW = Math.min(...points.map(p => p.weight));
        const range = maxW - minW || 1;
        const isUp = surplus >= 0;
        const weeks = points.length - 1;
        const endW = points[weeks]?.weight || start;
        return (
          <Card key={plan.id} style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <Ionicons name="trending-up" size={18} color={isUp ? COLORS.success : COLORS.error} />
              <Text style={styles.chartTitle}>{plan.name} · Projection</Text>
            </View>
            <Text style={styles.chartSubtitle}>
              {surplus > 0 ? '+' : ''}{surplus} cal/day · {isUp ? '+' : ''}{(dailyKg * 7).toFixed(2)} kg/week · {start}kg → {endW.toFixed(1)}kg
            </Text>
            <View style={styles.chartArea}>
              {points.map((pt, i) => {
                const barH = ((pt.weight - minW) / range) * 100;
                return (
                  <View key={i} style={styles.chartCol}>
                    <View style={styles.chartBarBg}>
                      <View style={[styles.chartBarFill, { height: `${Math.max(barH, 2)}%`, backgroundColor: isUp ? COLORS.success : COLORS.error }]} />
                    </View>
                    <Text style={styles.chartLabel}>W{pt.week}</Text>
                  </View>
                );
              })}
            </View>
            <View style={styles.legendRow}>
              <Text style={styles.legendText}>Maintenance: {maintenanceCal} cal</Text>
              <Text style={styles.legendText}>Diet: {plan.totalCalories} cal</Text>
            </View>
          </Card>
        );
      })}

      {todayPlans.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="fast-food-outline" size={64} color={COLORS.border} />
          <Text style={styles.emptyText}>No diet plans for today</Text>
          <Text style={styles.emptySubtext}>Tap + to create one</Text>
        </View>
      ) : (
        todayPlans.map(plan => {
          const isExpanded = expandedId === plan.id;
          const isLogged = todayLogs.includes(plan.id);
          const linkedGoals = goals.filter(g => g.type === 'weight' && g.dietPlanId === plan.id);
          return (
            <Card key={plan.id} style={styles.planCard}>
              <TouchableOpacity style={styles.planHeader} onPress={() => setExpandedId(isExpanded ? null : plan.id)}>
                <View style={styles.planInfo}>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planCalories}>{plan.totalCalories} cal</Text>
                </View>
                <View style={styles.planActions}>
                  <TouchableOpacity onPress={() => handleDelete(plan)} style={styles.iconBtn}>
                    <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => navigation.navigate('AddDietPlan', { plan })} style={styles.iconBtn}>
                    <Ionicons name="create-outline" size={20} color={COLORS.primary} />
                  </TouchableOpacity>
                  <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color={COLORS.textSecondary} />
                </View>
              </TouchableOpacity>

              <View style={styles.logRow}>
                <TouchableOpacity
                  style={[styles.logBtn, isLogged && styles.logBtnActive]}
                  onPress={() => toggleDietLog(selectedDateStr, plan.id)}
                >
                  <Ionicons name={isLogged ? 'checkmark-circle' : 'ellipse-outline'} size={18} color={isLogged ? COLORS.background : COLORS.textSecondary} />
                  <Text style={[styles.logText, isLogged && styles.logTextActive]}>
                    {isLogged ? 'Logged Today' : 'Log Today'}
                  </Text>
                </TouchableOpacity>
                {linkedGoals.map(g => (
                  <Text key={g.id} style={styles.goalHint}>
                    {isLogged ? `+${(Math.abs(g.surplus || 0) / 7700).toFixed(3)} kg to goal` : ''}
                  </Text>
                ))}
              </View>

              {isExpanded && (
                <View style={styles.foodList}>
                  {plan.foods && plan.foods.map((food, idx) => (
                    <View key={food.id || idx} style={styles.foodRow}>
                      <View style={styles.foodDot} />
                      <Text style={styles.foodName}>{food.name}</Text>
                      <Text style={styles.foodServing}>x{food.servings}</Text>
                      <Text style={styles.foodCal}>{food.calories * food.servings} cal</Text>
                    </View>
                  ))}
                  {plan.totalProtein > 0 && (
                    <View style={styles.macroRow}>
                      <Text style={styles.macroText}>Protein: {plan.totalProtein.toFixed(0)}g</Text>
                    </View>
                  )}
                </View>
              )}
            </Card>
          );
        })
      )}
      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SIZES.padding },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 40, marginBottom: SIZES.padding,
  },
  title: { fontSize: SIZES.extraLarge, fontWeight: 'bold', color: COLORS.text },
  dateNav: { flexDirection: 'row', alignItems: 'center', marginTop: 4, marginLeft: -4 },
  dateText: { color: COLORS.textSecondary, fontSize: SIZES.font, marginHorizontal: 8 },
  addBtn: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 5, elevation: 5,
  },
  summaryCard: {
    alignItems: 'center', padding: SIZES.padding, marginBottom: SIZES.padding,
  },
  summaryLabel: { color: COLORS.textSecondary, fontSize: SIZES.font, marginTop: SIZES.small },
  summaryValue: { fontSize: 48, fontWeight: 'bold', color: COLORS.primary, marginTop: 4 },
  summaryUnit: { color: COLORS.textSecondary, fontSize: SIZES.medium },
  chartCard: {
    padding: SIZES.medium, marginBottom: SIZES.small,
  },
  chartHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  chartTitle: { color: COLORS.text, fontWeight: 'bold', fontSize: SIZES.font, marginLeft: 6 },
  chartSubtitle: { color: COLORS.textSecondary, fontSize: 11, marginBottom: SIZES.small },
  chartArea: {
    flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between',
    height: CHART_H, marginVertical: SIZES.small, paddingTop: 10,
  },
  chartCol: { flex: 1, alignItems: 'center' },
  chartBarBg: {
    width: '60%', maxWidth: 24, height: '100%',
    backgroundColor: COLORS.surfaceLight, borderRadius: 4, justifyContent: 'flex-end', overflow: 'hidden',
  },
  chartBarFill: { width: '100%', borderRadius: 4, minHeight: 2 },
  chartLabel: { color: COLORS.textSecondary, fontSize: 9, marginTop: 4 },
  legendRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  legendText: { color: COLORS.textSecondary, fontSize: 11 },
  logRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: SIZES.small, paddingTop: SIZES.small, borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  logBtn: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIZES.medium,
    paddingVertical: 6, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border,
  },
  logBtnActive: { backgroundColor: COLORS.success, borderColor: COLORS.success },
  logText: { color: COLORS.textSecondary, fontWeight: '500', marginLeft: 6, fontSize: 12 },
  logTextActive: { color: COLORS.background },
  goalHint: { color: COLORS.textSecondary, fontSize: 11 },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: COLORS.textSecondary, fontSize: SIZES.medium, marginTop: SIZES.padding },
  emptySubtext: { color: COLORS.textSecondary, fontSize: SIZES.font, marginTop: 4 },
  planCard: { marginBottom: SIZES.small },
  planHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  planInfo: { flex: 1 },
  planName: { color: COLORS.text, fontWeight: 'bold', fontSize: SIZES.medium },
  planCalories: { color: COLORS.primary, fontSize: SIZES.font, marginTop: 2 },
  planActions: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { padding: 6, marginRight: 4 },
  foodList: {
    marginTop: SIZES.medium, paddingTop: SIZES.medium,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  foodRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 4,
  },
  foodDot: {
    width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.primary, marginRight: SIZES.small,
  },
  foodName: { flex: 1, color: COLORS.text, fontSize: SIZES.font },
  foodServing: { color: COLORS.textSecondary, fontSize: SIZES.small, marginRight: SIZES.small },
  foodCal: { color: COLORS.text, fontWeight: '500', minWidth: 50, textAlign: 'right' },
  macroRow: {
    marginTop: SIZES.small, paddingTop: SIZES.small,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  macroText: { color: COLORS.textSecondary, fontSize: SIZES.small },
});

export default DietPlansScreen;
