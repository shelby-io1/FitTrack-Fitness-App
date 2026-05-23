import React, { useContext, useMemo, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Animated } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { Card } from '../../components/Card';

const { width } = Dimensions.get('window');

const MOTIVATIONS = [
  "The only bad workout is the one that didn't happen.",
  "Push harder than yesterday if you want a different tomorrow.",
  "Wake up. Work out. Look kick-ass.",
];

const HomeScreen = ({ navigation }) => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const { user, workouts, goals, waterIntake, bmiHistory, updateWater, settings, dateOffset, setDateOffset, selectedDateStr } = useContext(AppContext);

  const todayWorkouts = workouts.filter(w => w.date === selectedDateStr);
  const caloriesBurned = todayWorkouts.reduce((sum, w) => sum + (parseInt(w.calories) || 0), 0);
  const activeGoalsCount = goals.filter(g => !g.completed).length;
  
  const currentWater = waterIntake[selectedDateStr] || 0;
  const waterTarget = settings?.waterTarget || 3000;
  const latestBmi = bmiHistory.length > 0 ? bmiHistory[0].value : null;

  const quote = useMemo(() => MOTIVATIONS[Math.floor(Math.random() * MOTIVATIONS.length)], []);

  const last7DaysFromSelected = useMemo(() => {
    return Array.from({length: 7}, (_, i) => {
      const [y, m, day] = selectedDateStr.split('-');
      const d = new Date(y, m - 1, day);
      d.setDate(d.getDate() - (6 - i));
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    });
  }, [selectedDateStr]);

  const chartData = {
    labels: last7DaysFromSelected.map(date => new Date(date).toLocaleDateString('en-US', { weekday: 'short' })),
    datasets: [
      {
        data: last7DaysFromSelected.map(date => {
          const dayWorkouts = workouts.filter(w => w.date === date);
          return dayWorkouts.reduce((sum, w) => sum + (parseInt(w.calories) || 0), 0);
        }),
        color: (opacity = 1) => `rgba(229, 57, 53, ${opacity})`,
        strokeWidth: 2
      }
    ],
  };

  const weeklyWaterData = useMemo(
    () => last7DaysFromSelected.map(date => waterIntake[date] || 0),
    [last7DaysFromSelected, waterIntake]
  );
  const barAnims = useRef(weeklyWaterData.map(() => new Animated.Value(0))).current;
  const waterBarAnim = useRef(new Animated.Value(0)).current;
  const focusKey = useRef(0);

  useFocusEffect(
    useCallback(() => {
      focusKey.current += 1;
      barAnims.forEach(anim => anim.setValue(0));
      waterBarAnim.setValue(0);
      Animated.stagger(100, [
        Animated.timing(waterBarAnim, { toValue: 1, duration: 700, useNativeDriver: false }),
        ...weeklyWaterData.map((_, i) =>
          Animated.timing(barAnims[i], { toValue: 1, duration: 600, useNativeDriver: false })
        )
      ]).start();
    }, [weeklyWaterData])
  );

  const waterBarWidth = waterBarAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', `${Math.min((currentWater / waterTarget) * 100, 100)}%`],
  });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name || 'Athlete'}!</Text>
          <View style={styles.dateNav}>
            <TouchableOpacity onPress={() => setDateOffset(prev => prev - 1)}>
              <Ionicons name="chevron-back" size={24} color={COLORS.primary} />
            </TouchableOpacity>
            <Text style={styles.subGreeting}>
              {dateOffset === 0 ? "Let's crush it today." : new Date(selectedDateStr).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
            </Text>
            <TouchableOpacity onPress={() => setDateOffset(prev => prev + 1)} disabled={dateOffset >= 0}>
              <Ionicons name="chevron-forward" size={24} color={dateOffset >= 0 ? COLORS.surfaceLight : COLORS.primary} />
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('Profile')}>
          <Ionicons name="person" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <Card style={styles.quoteCard}>
        <Ionicons name="flame" size={24} color={COLORS.primary} />
        <Text style={styles.quoteText}>"{quote}"</Text>
      </Card>

      <View style={styles.statsRow}>
        <Card style={[styles.statCard, { flex: 1, marginRight: SIZES.small }]}>
          <Ionicons name="bonfire-outline" size={32} color={COLORS.primary} />
          <Text style={styles.statValue}>{caloriesBurned}</Text>
          <Text style={styles.statLabel}>Calories Burned</Text>
        </Card>
        <Card style={[styles.statCard, { flex: 1, marginLeft: SIZES.small }]}>
          <Ionicons name="fitness-outline" size={32} color={COLORS.success} />
          <Text style={styles.statValue}>{todayWorkouts.length}</Text>
          <Text style={styles.statLabel}>Workouts Today</Text>
        </Card>
      </View>

      <Text style={styles.sectionTitle}>Weekly Activity</Text>
      <Card style={styles.chartCard}>
        <LineChart
          key={`activity-${focusKey.current}`}
          data={chartData}
          width={width - SIZES.padding * 2 - 40}
          height={220}
          chartConfig={{
            backgroundColor: COLORS.surface,
            backgroundGradientFrom: COLORS.surface,
            backgroundGradientTo: COLORS.surface,
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(176, 176, 176, ${opacity})`,
            style: { borderRadius: 16 },
            propsForDots: { r: "4", strokeWidth: "2", stroke: COLORS.primary }
          }}
          bezier
          style={{ marginVertical: 8, borderRadius: 16 }}
        />
      </Card>

      <View style={styles.quickActionsGrid}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('AddWorkout')}>
          <View style={styles.iconCircle}>
            <Ionicons name="add" size={24} color={COLORS.text} />
          </View>
          <Text style={styles.actionText}>Add Workout</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('WorkoutPlans')}>
          <View style={[styles.iconCircle, { backgroundColor: COLORS.success }]}>
            <Ionicons name="calendar" size={24} color={COLORS.background} />
          </View>
          <Text style={styles.actionText}>Plans</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('ExerciseLibrary')}>
          <View style={[styles.iconCircle, { backgroundColor: '#9C27B0' }]}>
            <Ionicons name="search" size={24} color={COLORS.background} />
          </View>
          <Text style={styles.actionText}>Exercises</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('BodyMeasurements')}>
          <View style={[styles.iconCircle, { backgroundColor: '#E91E63' }]}>
            <Ionicons name="resize" size={24} color={COLORS.background} />
          </View>
          <Text style={styles.actionText}>Measure</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('BmiScreen')}>
          <View style={[styles.iconCircle, { backgroundColor: COLORS.warning }]}>
            <Ionicons name="calculator" size={24} color={COLORS.background} />
          </View>
          <Text style={styles.actionText}>BMI</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('CalorieCalculator')}>
          <View style={[styles.iconCircle, { backgroundColor: COLORS.error }]}>
            <Ionicons name="flame" size={24} color={COLORS.background} />
          </View>
          <Text style={styles.actionText}>Calories</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('WaterScreen')}>
          <View style={[styles.iconCircle, { backgroundColor: '#2196F3' }]}>
            <Ionicons name="water" size={24} color={COLORS.background} />
          </View>
          <Text style={styles.actionText}>Water</Text>
        </TouchableOpacity>
      </View>

      <Card style={styles.waterCard} onPress={() => navigation.navigate('WaterScreen')}>
        <View style={styles.waterHeader}>
          <View style={styles.waterHeaderLeft}>
            <Ionicons name="water" size={24} color="#2196F3" />
            <Text style={styles.waterTitle}>Daily Water</Text>
          </View>
        </View>
        <View style={styles.waterProgressContainer}>
          <Animated.View style={[styles.waterProgressBar, { width: waterBarWidth }]} />
        </View>
        <View style={styles.waterTextRow}>
          <Text style={styles.waterCurrent}>{currentWater} ml</Text>
          <Text style={styles.waterTarget}>/ {waterTarget} ml</Text>
        </View>

        <View style={styles.customChartContainer}>
          {weeklyWaterData.map((val, index) => {
            const heightPct = Math.min((val / waterTarget) * 100, 100);
            return (
              <View key={index} style={styles.customBarCol}>
                <View style={styles.customBarBg}>
                  <Animated.View style={[styles.customBarFill, {
                    height: barAnims[index].interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', `${heightPct}%`],
                    })
                  }]} />
                </View>
                <Text style={styles.customBarLabel}>
                  {new Date(last7DaysFromSelected[index]).toLocaleDateString('en-US', { weekday: 'narrow' })}
                </Text>
              </View>
            );
          })}
        </View>
      </Card>

      <Card style={styles.infoCard} onPress={() => navigation.navigate('Diet')}>
        <View style={styles.infoRow}>
          <Ionicons name="flag-outline" size={24} color={COLORS.primary} />
          <View style={styles.infoTextContainer}>
            <Text style={styles.infoTitle}>Active Goals</Text>
            <Text style={styles.infoSubtitle}>{activeGoalsCount} goals currently active</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
        </View>
      </Card>

    </ScrollView>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SIZES.padding,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 40,
    marginBottom: SIZES.padding,
  },
  greeting: {
    fontSize: SIZES.extraLarge,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  subGreeting: {
    fontSize: SIZES.font,
    color: COLORS.textSecondary,
    marginHorizontal: 8,
  },
  dateNav: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginLeft: -4,
  },
  profileBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quoteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  quoteText: {
    flex: 1,
    color: COLORS.text,
    fontStyle: 'italic',
    marginLeft: SIZES.small,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    alignItems: 'center',
    padding: SIZES.padding,
  },
  statValue: {
    fontSize: SIZES.huge,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SIZES.base,
  },
  statLabel: {
    fontSize: SIZES.small,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.base,
    marginTop: SIZES.small,
  },
  chartCard: {
    padding: 0,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    marginBottom: SIZES.padding,
    gap: SIZES.base,
  },
  actionBtn: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SIZES.base,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  actionText: {
    color: COLORS.text,
    fontSize: SIZES.small,
    fontWeight: '500',
  },
  infoCard: {
    marginBottom: 40,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: SIZES.small,
  },
  infoTitle: {
    color: COLORS.text,
    fontSize: SIZES.medium,
    fontWeight: 'bold',
  },
  infoSubtitle: {
    color: COLORS.textSecondary,
    fontSize: SIZES.small,
    marginTop: 2,
  },
  waterCard: {
    marginBottom: SIZES.padding,
  },
  waterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.medium,
  },
  waterHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  waterTitle: {
    color: COLORS.text,
    fontSize: SIZES.medium,
    fontWeight: 'bold',
    marginLeft: SIZES.small,
  },
  waterProgressContainer: {
    height: 12,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: SIZES.small,
  },
  waterProgressBar: {
    height: '100%',
    backgroundColor: '#2196F3',
    borderRadius: 6,
  },
  waterTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  waterCurrent: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: SIZES.font,
  },
  waterTarget: {
    color: COLORS.textSecondary,
    fontSize: SIZES.small,
  },
  customChartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    marginTop: SIZES.padding,
    paddingHorizontal: SIZES.small,
  },
  customBarCol: {
    alignItems: 'center',
  },
  customBarBg: {
    width: 12,
    height: 100,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  customBarFill: {
    width: '100%',
    backgroundColor: '#2196F3',
    borderRadius: 6,
  },
  customBarLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: SIZES.small,
  },
});

export default HomeScreen;
