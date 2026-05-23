import React, { useContext, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { BarChart, PieChart } from 'react-native-chart-kit';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { Card } from '../../components/Card';

const { width } = Dimensions.get('window');

const AnalyticsScreen = () => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const { workouts, goals, selectedDateStr } = useContext(AppContext);
  const focusKey = useRef(0);

  useFocusEffect(useCallback(() => {
    focusKey.current += 1;
  }, []));

  // Stats calculation
  const totalWorkouts = workouts.length;
  const totalCalories = workouts.reduce((sum, w) => sum + (w.calories || 0), 0);
  const totalDuration = workouts.reduce((sum, w) => sum + (w.duration || 0), 0);
  
  const completedGoals = goals.filter(g => g.completed).length;
  const goalCompletionRate = goals.length > 0 ? (completedGoals / goals.length) * 100 : 0;

  // Category distribution for pie chart
  const categoryCounts = {};
  workouts.forEach(w => {
    categoryCounts[w.category] = (categoryCounts[w.category] || 0) + 1;
  });

  const pieData = Object.keys(categoryCounts).map((key, index) => {
    const colors = [COLORS.primary, COLORS.success, COLORS.warning, '#2196F3', '#9C27B0', '#FF9800'];
    return {
      name: key,
      population: categoryCounts[key],
      color: colors[index % colors.length],
      legendFontColor: COLORS.textSecondary,
      legendFontSize: 12
    };
  });

  // Calculate workout frequency for the last 7 days
  const last7Days = Array.from({length: 7}, (_, i) => {
    const [y, m, day] = (selectedDateStr || new Date().toISOString().split('T')[0]).split('-');
    const d = new Date(y, m - 1, day);
    d.setDate(d.getDate() - (6 - i));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });

  const frequencyData = last7Days.map(date => {
    return workouts.filter(w => w.date === date).length;
  });

  const allZero = frequencyData.every(val => val === 0);

  const barData = {
    labels: last7Days.map(date => {
      const d = new Date(date);
      return d.toLocaleDateString('en-US', { weekday: 'short' });
    }),
    datasets: [
      {
        data: allZero ? [0, 0, 0, 0, 0, 0, 0.01] : frequencyData // 0.01 prevents chart-kit crash/layout bug on all zeros
      }
    ]
  };

  const chartConfig = {
    backgroundGradientFrom: COLORS.surface,
    backgroundGradientTo: COLORS.surface,
    color: (opacity = 1) => `rgba(229, 57, 53, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(176, 176, 176, ${opacity})`,
    barPercentage: 0.5,
    decimalPlaces: 1,
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
        <Text style={styles.subtitle}>Up to {new Date(selectedDateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</Text>
      </View>

      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{totalWorkouts}</Text>
          <Text style={styles.statLabel}>Total Workouts</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{totalCalories}</Text>
          <Text style={styles.statLabel}>Total Calories</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{Math.floor(totalDuration / 60)}h {totalDuration % 60}m</Text>
          <Text style={styles.statLabel}>Total Time</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{goalCompletionRate.toFixed(0)}%</Text>
          <Text style={styles.statLabel}>Goals Met</Text>
        </Card>
      </View>

      <Text style={styles.sectionTitle}>Workout Frequency</Text>
      <Card style={styles.chartCard}>
        <BarChart
          key={`freq-${focusKey.current}`}
          data={barData}
          width={width - SIZES.padding * 2 - 40}
          height={220}
          yAxisLabel=""
          chartConfig={chartConfig}
          verticalLabelRotation={0}
          fromZero={true}
          formatYLabel={(y) => {
            const val = parseFloat(y);
            return Number.isInteger(val) ? val.toString() : '';
          }}
          style={styles.chartStyle}
        />
      </Card>

      <Text style={styles.sectionTitle}>Workout Distribution</Text>
      <Card style={styles.chartCard}>
        {pieData.length > 0 ? (
          <PieChart
            key={`dist-${focusKey.current}`}
            data={pieData}
            width={width - SIZES.padding * 2 - 40}
            height={220}
            chartConfig={chartConfig}
            accessor={"population"}
            backgroundColor={"transparent"}
            paddingLeft={"15"}
            absolute
          />
        ) : (
          <View style={styles.emptyChart}>
            <Text style={{color: COLORS.textSecondary}}>No data available</Text>
          </View>
        )}
      </Card>
      
      <View style={{ height: 100 }} />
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
    marginTop: 40,
    marginBottom: SIZES.padding,
  },
  title: {
    fontSize: SIZES.huge,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: SIZES.font,
    color: COLORS.primary,
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    alignItems: 'center',
    paddingVertical: SIZES.large,
    marginBottom: SIZES.base,
  },
  statValue: {
    fontSize: SIZES.large,
    fontWeight: 'bold',
    color: COLORS.primary,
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
    marginTop: SIZES.large,
    marginBottom: SIZES.small,
  },
  chartCard: {
    padding: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartStyle: {
    marginVertical: 8,
    borderRadius: 16,
  },
  emptyChart: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default AnalyticsScreen;
