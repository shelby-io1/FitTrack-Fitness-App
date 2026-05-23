import React, { useState, useContext, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';

const GLASS_SIZE = 250; // 250 ml

const WaterScreen = ({ navigation }) => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const { waterIntake, updateWater, settings, updateSettings, selectedDateStr } = useContext(AppContext);
  const currentIntake = waterIntake[selectedDateStr] || 0;
  const DAILY_TARGET = settings?.waterTarget || 3000;

  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [editTarget, setEditTarget] = useState(DAILY_TARGET.toString());
  const fillAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const p = Math.min((currentIntake / DAILY_TARGET) * 100, 100);
    Animated.timing(fillAnim, {
      toValue: p,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [currentIntake, DAILY_TARGET]);

  const percentText = Math.min((currentIntake / DAILY_TARGET) * 100, 100).toFixed(0);

  const addWater = () => {
    updateWater(selectedDateStr, currentIntake + GLASS_SIZE);
  };

  const removeWater = () => {
    if (currentIntake >= GLASS_SIZE) {
      updateWater(selectedDateStr, currentIntake - GLASS_SIZE);
    }
  };

  const handleSaveTarget = () => {
    const newTarget = parseInt(editTarget) || 3000;
    updateSettings({ waterTarget: newTarget });
    setEditModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Water Intake</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.date}>{new Date(selectedDateStr).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
        <Text style={styles.subtitle}>Stay hydrated, stay healthy.</Text>

        <View style={styles.ringContainer}>
          <View style={styles.circleOutline}>
            <Animated.View style={[styles.waterFill, { height: fillAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }]} />
            <View style={styles.circleContent}>
              <Ionicons name="water" size={40} color="#2196F3" />
              <Text style={styles.intakeText}>{currentIntake} ml</Text>
              <TouchableOpacity onPress={() => {
                setEditTarget(DAILY_TARGET.toString());
                setEditModalVisible(true);
              }}>
                <Text style={styles.targetText}>/ {DAILY_TARGET} ml ✎</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <Text style={styles.percentageText}>{percentText}% of daily goal</Text>

        <View style={styles.controlsRow}>
          <TouchableOpacity style={styles.controlBtn} onPress={removeWater}>
            <Ionicons name="remove" size={32} color={COLORS.text} />
          </TouchableOpacity>
          
          <View style={styles.glassInfo}>
            <Ionicons name="pint" size={32} color="#2196F3" />
            <Text style={styles.glassText}>{GLASS_SIZE} ml</Text>
          </View>

          <TouchableOpacity style={[styles.controlBtn, styles.controlBtnAdd]} onPress={addWater}>
            <Ionicons name="add" size={32} color={COLORS.background} />
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={isEditModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Daily Water Goal</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <Input 
              label="Target Amount (ml)" 
              keyboardType="numeric" 
              value={editTarget} 
              onChangeText={setEditTarget} 
              placeholder="e.g. 3000"
            />
            <Button title="Save Goal" onPress={handleSaveTarget} style={{ marginTop: SIZES.base }} />
          </View>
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
  content: {
    flex: 1,
    alignItems: 'center',
    padding: SIZES.padding,
  },
  date: {
    color: COLORS.primary,
    fontSize: SIZES.medium,
    fontWeight: 'bold',
    marginTop: SIZES.padding,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: SIZES.font,
    marginTop: 4,
    marginBottom: 40,
  },
  ringContainer: {
    width: 250,
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleOutline: {
    width: 250,
    height: 250,
    borderRadius: 125,
    borderWidth: 8,
    borderColor: COLORS.surfaceLight,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: COLORS.surface,
  },
  waterFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(33, 150, 243, 0.3)',
  },
  circleContent: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  intakeText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SIZES.small,
  },
  targetText: {
    fontSize: SIZES.medium,
    color: COLORS.textSecondary,
  },
  percentageText: {
    fontSize: SIZES.large,
    color: COLORS.text,
    fontWeight: 'bold',
    marginTop: 40,
    marginBottom: 40,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: SIZES.padding,
  },
  controlBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlBtnAdd: {
    backgroundColor: '#2196F3',
  },
  glassInfo: {
    alignItems: 'center',
  },
  glassText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.small,
    marginTop: 4,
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
    paddingBottom: 40,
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
});

export default WaterScreen;
