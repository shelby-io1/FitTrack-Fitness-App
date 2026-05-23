import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';

const BmiScreen = ({ navigation }) => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const { addBmiRecord, settings } = useContext(AppContext);
  const units = settings?.units || 'kg';
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bmi, setBmi] = useState(null);
  const [category, setCategory] = useState('');
  const [errors, setErrors] = useState({});

  const calculateBMI = () => {
    let isValid = true;
    let newErrors = {};

    const h = parseFloat(height);
    const w = parseFloat(weight);

    if (!height || isNaN(h) || h <= 0) {
      newErrors.height = 'Valid height required';
      isValid = false;
    }
    if (!weight || isNaN(w) || w <= 0) {
      newErrors.weight = 'Valid weight required';
      isValid = false;
    }

    setErrors(newErrors);

    if (isValid) {
      let bmiValue = 0;
      if (units === 'lbs') {
        bmiValue = ((w / (h * h)) * 703).toFixed(1);
      } else {
        const heightInMeters = h / 100;
        bmiValue = (w / (heightInMeters * heightInMeters)).toFixed(1);
      }
      setBmi(bmiValue);
      
      let bmiCategory = '';
      if (bmiValue < 18.5) bmiCategory = 'Underweight';
      else if (bmiValue >= 18.5 && bmiValue < 24.9) bmiCategory = 'Normal';
      else if (bmiValue >= 25 && bmiValue < 29.9) bmiCategory = 'Overweight';
      else bmiCategory = 'Obese';

      setCategory(bmiCategory);

      addBmiRecord({
        id: Date.now().toString(),
        value: bmiValue,
        category: bmiCategory,
        date: new Date().toISOString().split('T')[0]
      });
    }
  };

  const getCategoryColor = () => {
    switch(category) {
      case 'Normal': return COLORS.success;
      case 'Underweight': return '#2196F3';
      case 'Overweight': return COLORS.warning;
      case 'Obese': return COLORS.error;
      default: return COLORS.primary;
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>BMI Calculator</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.inputCard}>
          <Input
            label={units === 'lbs' ? "Height (in)" : "Height (cm)"}
            placeholder={units === 'lbs' ? "e.g. 70" : "e.g. 175"}
            keyboardType="numeric"
            value={height}
            onChangeText={(text) => { setHeight(text); setErrors(prev => ({...prev, height: null})); }}
            error={errors.height}
          />
          <Input
            label={units === 'lbs' ? "Weight (lbs)" : "Weight (kg)"}
            placeholder={units === 'lbs' ? "e.g. 150" : "e.g. 70"}
            keyboardType="numeric"
            value={weight}
            onChangeText={(text) => { setWeight(text); setErrors(prev => ({...prev, weight: null})); }}
            error={errors.weight}
          />
          <Button title="Calculate BMI" onPress={calculateBMI} />
        </Card>

        {bmi !== null && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultTitle}>Your Result</Text>
            <View style={[styles.bmiCircle, { borderColor: getCategoryColor() }]}>
              <Text style={styles.bmiValue}>{bmi}</Text>
            </View>
            <Text style={[styles.categoryText, { color: getCategoryColor() }]}>
              {category}
            </Text>
            
            <View style={styles.scaleContainer}>
              <View style={[styles.scaleSegment, { backgroundColor: '#2196F3' }]} />
              <View style={[styles.scaleSegment, { backgroundColor: COLORS.success }]} />
              <View style={[styles.scaleSegment, { backgroundColor: COLORS.warning }]} />
              <View style={[styles.scaleSegment, { backgroundColor: COLORS.error }]} />
            </View>
            <View style={styles.scaleLabels}>
              <Text style={styles.scaleLabel}>Under</Text>
              <Text style={styles.scaleLabel}>Normal</Text>
              <Text style={styles.scaleLabel}>Over</Text>
              <Text style={styles.scaleLabel}>Obese</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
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
    padding: SIZES.padding,
  },
  inputCard: {
    marginBottom: SIZES.padding,
  },
  resultContainer: {
    alignItems: 'center',
    marginTop: SIZES.padding,
  },
  resultTitle: {
    fontSize: SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.padding,
  },
  bmiCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SIZES.medium,
    backgroundColor: COLORS.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  bmiValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  categoryText: {
    fontSize: SIZES.extraLarge,
    fontWeight: 'bold',
    marginBottom: SIZES.padding,
  },
  scaleContainer: {
    flexDirection: 'row',
    width: '100%',
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: SIZES.large,
  },
  scaleSegment: {
    flex: 1,
  },
  scaleLabels: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
    marginTop: 8,
  },
  scaleLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
  },
});

export default BmiScreen;
