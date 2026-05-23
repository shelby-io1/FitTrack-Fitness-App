import React, { useState, useEffect, useRef, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Vibration, Modal } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { getPlanById } from '../../data/workoutPlans';
import { getExerciseById, getMETValue } from '../../data/exercises';
import { Card } from '../../components/Card';

const WorkoutSessionScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const { planId, dayIdx } = route.params;
  const { userProfile, addWorkout, selectedDateStr, workoutPlans } = useContext(AppContext);

  const [currentExIdx, setCurrentExIdx] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [phase, setPhase] = useState('workout');
  const [restRemaining, setRestRemaining] = useState(0);
  const [completedSets, setCompletedSets] = useState([]);
  const [showExitModal, setShowExitModal] = useState(false);
  const timerRef = useRef(null);

  const plan = getPlanById(planId) || workoutPlans.find(p => p.id === planId);
  if (!plan) { navigation.goBack(); return null; }
  const day = plan.days[dayIdx];

  const totalExercises = day.exercises.length;
  const ex = day.exercises[currentExIdx];
  const exData = getExerciseById(ex.exerciseId);
  const totalSets = ex.sets;

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  useEffect(() => {
    if (phase === 'rest' && restRemaining > 0) {
      timerRef.current = setInterval(() => {
        setRestRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            Vibration.vibrate(400);
            setPhase('workout');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timerRef.current);
    }
  }, [phase, restRemaining]);

  const markSetDone = () => {
    const entry = { exerciseId: ex.exerciseId, setNum: currentSet };
    setCompletedSets(prev => [...prev, entry]);

    if (currentSet < totalSets) {
      setCurrentSet(prev => prev + 1);
      setRestRemaining(ex.restSec);
      setPhase('rest');
    } else if (currentExIdx + 1 < totalExercises) {
      setCurrentExIdx(prev => prev + 1);
      setCurrentSet(1);
      setRestRemaining(ex.restSec);
      setPhase('rest');
    } else {
      finishWorkout();
    }
  };

  const skipRest = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setRestRemaining(0);
    setPhase('workout');
  };

  const finishWorkout = () => {
    const totalMinutes = completedSets.length * 2;
    const totalMet = completedSets.reduce((sum, s) => sum + getMETValue(s.exerciseId), 0);
    const avgMet = completedSets.length > 0 ? totalMet / completedSets.length : 5;
    const weight = parseFloat(userProfile?.weight) || 70;
    const calories = Math.round(avgMet * weight * (totalMinutes / 60));

    const workout = {
      id: Date.now().toString(),
      name: `${day.name} (${plan.name})`,
      duration: totalMinutes,
      calories,
      category: 'Strength',
      notes: `${completedSets.length} sets · ${day.exercises.length} exercises`,
      date: selectedDateStr,
    };

    addWorkout(workout);
    setShowExitModal(true);
  };

  const progressPct = (completedSets.length / (totalExercises * totalSets)) * 100;

  if (!ex) return null;

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setShowExitModal(true)} style={styles.closeBtn}>
          <Ionicons name="close" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{day.name}</Text>
        <View style={{ width: 28 }} />
      </View>

      <Modal visible={showExitModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            {completedSets.length > 0 ? (() => {
              const tMin = completedSets.length * 2;
              const tMet = completedSets.reduce((s, c) => s + getMETValue(c.exerciseId), 0);
              const aMet = tMet / completedSets.length;
              const w = parseFloat(userProfile?.weight) || 70;
              const cal = Math.round(aMet * w * (tMin / 60));
              return (
                <>
                  <Ionicons name="checkmark-circle" size={48} color={COLORS.success} />
                  <Text style={styles.modalTitle}>Workout Complete!</Text>
                  <Text style={styles.modalBody}>{day.name} ({plan.name})</Text>
                  <Text style={styles.modalBody}>{completedSets.length} sets · {tMin} min · {cal} cal</Text>
                </>
              );
            })() : (
              <>
                <Ionicons name="warning-outline" size={48} color={COLORS.warning} />
                <Text style={styles.modalTitle}>Exit Session?</Text>
                <Text style={styles.modalBody}>Progress will be lost.</Text>
              </>
            )}
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowExitModal(false)}>
                <Text style={styles.modalCancelText}>{completedSets.length > 0 ? 'Cancel' : 'Stay'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalExitBtn} onPress={() => { setShowExitModal(false); navigation.goBack(); }}>
                <Text style={styles.modalExitText}>{completedSets.length > 0 ? 'Done' : 'Exit'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <View style={styles.progressBarBg}>
        <View style={[styles.progressBarFill, { width: `${progressPct}%` }]} />
      </View>
      <Text style={styles.progressText}>{completedSets.length} / {totalExercises * totalSets} sets</Text>

      {phase === 'rest' ? (
        <View style={styles.restContainer}>
          <Ionicons name="timer-outline" size={64} color={COLORS.primary} />
          <Text style={styles.restLabel}>REST</Text>
          <Text style={styles.restTimer}>{formatTime(restRemaining)}</Text>
          <TouchableOpacity style={styles.skipBtn} onPress={skipRest}>
            <Text style={styles.skipText}>Skip Rest</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.workoutContainer}>
          <Card style={styles.exCard}>
            <Text style={styles.exName}>{exData?.name || ex.exerciseId}</Text>
            {exData && <Text style={styles.exMeta}>{exData.muscleGroup} · {exData.equipment}</Text>}
            <View style={styles.setRow}>
              <Text style={styles.setLabel}>Set {currentSet} of {totalSets}</Text>
              <Text style={styles.repLabel}>{ex.reps} reps</Text>
            </View>
            <TouchableOpacity style={styles.doneBtn} onPress={markSetDone}>
              <Ionicons name="checkmark-circle" size={24} color={COLORS.background} />
              <Text style={styles.doneText}>Complete Set</Text>
            </TouchableOpacity>
          </Card>

          <View style={styles.nextPreview}>
            <Text style={styles.nextLabel}>Up Next:</Text>
            {currentExIdx + 1 < totalExercises ? (
              <Text style={styles.nextName}>{getExerciseById(day.exercises[currentExIdx + 1].exerciseId)?.name || day.exercises[currentExIdx + 1].exerciseId}</Text>
            ) : (
              <Text style={styles.nextName}>Workout Complete!</Text>
            )}
          </View>
        </View>
      )}
    </View>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SIZES.padding },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 40, marginBottom: SIZES.medium },
  closeBtn: { padding: 8 },
  headerTitle: { fontSize: SIZES.large, fontWeight: 'bold', color: COLORS.text },
  progressBarBg: { height: 6, backgroundColor: COLORS.surfaceLight, borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 3 },
  progressText: { fontSize: SIZES.small, color: COLORS.textSecondary, marginTop: 4, textAlign: 'center' },
  restContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  restLabel: { fontSize: SIZES.extraLarge, fontWeight: 'bold', color: COLORS.primary, marginTop: SIZES.padding },
  restTimer: { fontSize: 64, fontWeight: 'bold', color: COLORS.text, marginTop: SIZES.base, fontVariant: ['tabular-nums'] },
  skipBtn: { marginTop: SIZES.padding, paddingHorizontal: SIZES.padding, paddingVertical: SIZES.base, borderRadius: 20, backgroundColor: COLORS.surfaceLight },
  skipText: { color: COLORS.textSecondary, fontSize: SIZES.font },
  workoutContainer: { flex: 1, justifyContent: 'center' },
  exCard: { alignItems: 'center', paddingVertical: SIZES.padding },
  exName: { fontSize: SIZES.extraLarge, fontWeight: 'bold', color: COLORS.text, textAlign: 'center' },
  exMeta: { fontSize: SIZES.small, color: COLORS.textSecondary, marginTop: 2, textAlign: 'center' },
  setRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: SIZES.padding, paddingHorizontal: SIZES.base },
  setLabel: { fontSize: SIZES.large, fontWeight: 'bold', color: COLORS.text },
  repLabel: { fontSize: SIZES.large, color: COLORS.primary, fontWeight: 'bold' },
  doneBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary, paddingVertical: SIZES.medium, paddingHorizontal: SIZES.padding, borderRadius: SIZES.radius, marginTop: SIZES.padding, width: '100%' },
  doneText: { color: COLORS.background, fontSize: SIZES.large, fontWeight: 'bold', marginLeft: SIZES.base },
  nextPreview: { marginTop: SIZES.padding, alignItems: 'center' },
  nextLabel: { fontSize: SIZES.small, color: COLORS.textSecondary },
  nextName: { fontSize: SIZES.font, color: COLORS.text, fontWeight: '500', marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { backgroundColor: COLORS.surface, borderRadius: 24, padding: SIZES.padding, width: '80%', alignItems: 'center' },
  modalTitle: { fontSize: SIZES.extraLarge, fontWeight: 'bold', color: COLORS.text, marginTop: SIZES.medium },
  modalBody: { fontSize: SIZES.font, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  modalActions: { flexDirection: 'row', marginTop: SIZES.padding, width: '100%', justifyContent: 'space-between' },
  modalCancelBtn: { flex: 1, paddingVertical: SIZES.medium, alignItems: 'center', borderRadius: SIZES.radius, backgroundColor: COLORS.surfaceLight, marginRight: SIZES.base },
  modalCancelText: { color: COLORS.textSecondary, fontWeight: 'bold', fontSize: SIZES.font },
  modalExitBtn: { flex: 1, paddingVertical: SIZES.medium, alignItems: 'center', borderRadius: SIZES.radius, backgroundColor: COLORS.primary, marginLeft: SIZES.base },
  modalExitText: { color: COLORS.background, fontWeight: 'bold', fontSize: SIZES.font },
});

export default WorkoutSessionScreen;
