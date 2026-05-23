import React, { useState, useContext, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { FOOD_DATABASE, FOOD_CATEGORIES } from '../../data/foods';

const AddDietPlanScreen = ({ navigation, route }) => {
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const { addDietPlan, editDietPlan, selectedDateStr } = useContext(AppContext);
  const planToEdit = route.params?.plan;
  const isEditing = !!planToEdit;

  const [name, setName] = useState(planToEdit?.name || '');
  const [date, setDate] = useState(planToEdit?.date || selectedDateStr);
  const [selectedFoods, setSelectedFoods] = useState(planToEdit?.foods || []);
  const [activeCategory, setActiveCategory] = useState('Breakfast');
  const [errors, setErrors] = useState({});

  const totalCalories = useMemo(() =>
    selectedFoods.reduce((sum, f) => sum + (f.calories * f.servings), 0),
    [selectedFoods]
  );

  const totalProtein = useMemo(() =>
    selectedFoods.reduce((sum, f) => sum + (f.protein * f.servings), 0),
    [selectedFoods]
  );
  const totalCarbs = useMemo(() =>
    selectedFoods.reduce((sum, f) => sum + (f.carbs * f.servings), 0),
    [selectedFoods]
  );
  const totalFat = useMemo(() =>
    selectedFoods.reduce((sum, f) => sum + (f.fat * f.servings), 0),
    [selectedFoods]
  );

  const addFood = (food) => {
    const existing = selectedFoods.find(f => f.id === food.id);
    if (existing) {
      setSelectedFoods(selectedFoods.map(f =>
        f.id === food.id ? { ...f, servings: f.servings + 1 } : f
      ));
    } else {
      setSelectedFoods([...selectedFoods, { ...food, servings: 1 }]);
    }
  };

  const removeFood = (foodId) => {
    const existing = selectedFoods.find(f => f.id === foodId);
    if (existing && existing.servings > 1) {
      setSelectedFoods(selectedFoods.map(f =>
        f.id === foodId ? { ...f, servings: f.servings - 1 } : f
      ));
    } else {
      setSelectedFoods(selectedFoods.filter(f => f.id !== foodId));
    }
  };

  const validate = () => {
    let valid = true;
    let newErrors = {};
    if (!name.trim()) { newErrors.name = 'Plan name is required'; valid = false; }
    if (!date.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(date)) { newErrors.date = 'Valid date required (YYYY-MM-DD)'; valid = false; }
    if (selectedFoods.length === 0) { newErrors.foods = 'Add at least one food item'; valid = false; }
    setErrors(newErrors);
    return valid;
  };

  const handleSave = () => {
    if (!validate()) return;
    const planData = {
      id: isEditing ? planToEdit.id : Date.now().toString(),
      name: name.trim(),
      date,
      foods: selectedFoods,
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFat,
    };
    if (isEditing) editDietPlan(planData);
    else addDietPlan(planData);
    navigation.goBack();
  };

  const filteredFoods = useMemo(
    () => FOOD_DATABASE.filter(f => f.category === activeCategory),
    [activeCategory]
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEditing ? 'Edit Diet Plan' : 'Create Diet Plan'}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        <Input
          label="Plan Name"
          placeholder="e.g. Clean Bulk Meal Plan"
          value={name}
          onChangeText={(t) => { setName(t); setErrors(prev => ({...prev, name: null})); }}
          error={errors.name}
        />
        <Input
          label="Date (YYYY-MM-DD)"
          placeholder="e.g. 2026-05-10"
          value={date}
          onChangeText={(t) => { setDate(t); setErrors(prev => ({...prev, date: null})); }}
          error={errors.date}
        />

        <Text style={styles.sectionLabel}>Select Foods</Text>
        <View style={styles.categoryRow}>
          {FOOD_CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat}
              style={[styles.categoryChip, activeCategory === cat && styles.categoryChipActive]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text style={[styles.categoryText, activeCategory === cat && styles.categoryTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.foodGrid}>
          {filteredFoods.map(food => {
            const isAdded = selectedFoods.some(f => f.id === food.id);
            return (
              <TouchableOpacity
                key={food.id}
                style={[styles.foodCard, isAdded && styles.foodCardAdded]}
                onPress={() => addFood(food)}
              >
                <Text style={styles.foodName}>{food.name}</Text>
                <Text style={styles.foodServing}>{food.serving}</Text>
                <Text style={styles.foodCalories}>{food.calories} cal</Text>
                {isAdded && (
                  <View style={styles.addedBadge}>
                    <Ionicons name="checkmark" size={14} color={COLORS.background} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {errors.foods && <Text style={styles.errorText}>{errors.foods}</Text>}

        {selectedFoods.length > 0 && (
          <View style={styles.selectedSection}>
            <Text style={styles.sectionLabel}>Selected Foods ({selectedFoods.length})</Text>
            <View style={styles.selectedCard}>
              {selectedFoods.map(food => (
                <View key={food.id} style={styles.selectedRow}>
                  <View style={styles.selectedInfo}>
                    <Text style={styles.selectedName}>{food.name}</Text>
                    <Text style={styles.selectedDetail}>x{food.servings} | {food.calories * food.servings} cal</Text>
                  </View>
                  <TouchableOpacity onPress={() => removeFood(food.id)} style={styles.removeBtn}>
                    <Ionicons name="remove-circle" size={24} color={COLORS.error} />
                  </TouchableOpacity>
                </View>
              ))}
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>{totalCalories} cal | P:{totalProtein.toFixed(0)} C:{totalCarbs.toFixed(0)} F:{totalFat.toFixed(0)}g</Text>
              </View>
            </View>
          </View>
        )}

        <Button title={isEditing ? 'Update Plan' : 'Save Plan'} onPress={handleSave} style={{ marginTop: SIZES.padding }} />
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SIZES.padding, paddingTop: 50, paddingBottom: SIZES.padding,
    backgroundColor: COLORS.surface,
  },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: SIZES.large, fontWeight: 'bold', color: COLORS.text },
  body: { padding: SIZES.padding },
  sectionLabel: {
    fontSize: SIZES.medium, fontWeight: 'bold', color: COLORS.text,
    marginTop: SIZES.padding, marginBottom: SIZES.small,
  },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: SIZES.medium },
  categoryChip: {
    paddingHorizontal: SIZES.medium, paddingVertical: SIZES.base,
    borderRadius: 20, marginRight: SIZES.small, marginBottom: SIZES.small,
    borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface,
  },
  categoryChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  categoryText: { color: COLORS.textSecondary },
  categoryTextActive: { color: COLORS.text, fontWeight: 'bold' },
  foodGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  foodCard: {
    width: '48%', backgroundColor: COLORS.surface, borderRadius: SIZES.radius,
    padding: SIZES.medium, marginBottom: SIZES.small, borderWidth: 1, borderColor: COLORS.border,
  },
  foodCardAdded: { borderColor: COLORS.success, borderWidth: 2 },
  foodName: { color: COLORS.text, fontWeight: 'bold', fontSize: SIZES.font },
  foodServing: { color: COLORS.textSecondary, fontSize: SIZES.small, marginTop: 2 },
  foodCalories: { color: COLORS.primary, fontWeight: '600', marginTop: 4 },
  addedBadge: {
    position: 'absolute', top: 4, right: 4,
    backgroundColor: COLORS.success, borderRadius: 10, width: 20, height: 20,
    justifyContent: 'center', alignItems: 'center',
  },
  errorText: { color: COLORS.error, fontSize: SIZES.font, marginTop: SIZES.small },
  selectedSection: { marginTop: SIZES.padding },
  selectedCard: {
    backgroundColor: COLORS.surface, borderRadius: SIZES.radius,
    padding: SIZES.medium, borderWidth: 1, borderColor: COLORS.border,
  },
  selectedRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: SIZES.small, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  selectedInfo: { flex: 1 },
  selectedName: { color: COLORS.text, fontWeight: '500' },
  selectedDetail: { color: COLORS.textSecondary, fontSize: SIZES.small, marginTop: 2 },
  removeBtn: { padding: 4 },
  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: SIZES.small, marginTop: SIZES.small,
  },
  totalLabel: { color: COLORS.text, fontWeight: 'bold', fontSize: SIZES.medium },
  totalValue: { color: COLORS.primary, fontWeight: 'bold' },
});

export default AddDietPlanScreen;
