import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';

const WorkoutDetailsScreen = ({ navigation, route }) => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const { workout } = route.params;
  const { deleteWorkout } = useContext(AppContext);

  const handleDelete = () => {
    Alert.alert(
      "Delete Workout",
      "Are you sure you want to delete this workout?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive", 
          onPress: () => {
            deleteWorkout(workout.id);
            navigation.goBack();
          } 
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Workout Details</Text>
        <TouchableOpacity 
          style={styles.editBtn} 
          onPress={() => navigation.navigate('AddWorkout', { workout })}
        >
          <Ionicons name="pencil" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.heroSection}>
          <View style={styles.iconCircle}>
            <Ionicons name="barbell" size={40} color={COLORS.background} />
          </View>
          <Text style={styles.title}>{workout.name}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{workout.category}</Text>
          </View>
          <Text style={styles.date}>{workout.date}</Text>
        </View>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Ionicons name="time" size={32} color={COLORS.primary} />
            <Text style={styles.statValue}>{workout.duration}</Text>
            <Text style={styles.statLabel}>Minutes</Text>
          </Card>
          <View style={{ width: SIZES.padding }} />
          <Card style={styles.statCard}>
            <Ionicons name="flame" size={32} color={COLORS.primary} />
            <Text style={styles.statValue}>{workout.calories}</Text>
            <Text style={styles.statLabel}>Calories</Text>
          </Card>
        </View>

        {workout.notes ? (
          <Card style={styles.notesCard}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.notesText}>{workout.notes}</Text>
          </Card>
        ) : null}

        <Button 
          title="Delete Workout" 
          type="secondary" 
          onPress={handleDelete}
          style={styles.deleteBtn}
          textStyle={styles.deleteBtnText}
        />
      </ScrollView>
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
  editBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  content: {
    padding: SIZES.padding,
  },
  heroSection: {
    alignItems: 'center',
    marginVertical: SIZES.padding,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SIZES.medium,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  title: {
    fontSize: SIZES.extraLarge,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.small,
  },
  badge: {
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: SIZES.medium,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: SIZES.small,
  },
  badgeText: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  date: {
    color: COLORS.textSecondary,
    fontSize: SIZES.font,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: SIZES.padding,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SIZES.padding,
  },
  statValue: {
    fontSize: SIZES.huge,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SIZES.small,
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: SIZES.small,
  },
  notesCard: {
    padding: SIZES.padding,
  },
  sectionTitle: {
    fontSize: SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.small,
  },
  notesText: {
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  deleteBtn: {
    marginTop: SIZES.padding,
    borderColor: COLORS.error,
  },
  deleteBtnText: {
    color: COLORS.error,
  },
});

export default WorkoutDetailsScreen;
