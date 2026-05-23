import React, { useState, useContext, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { AppContext } from '../../context/AppContext';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';

const BodyMeasurementsScreen = () => {
  const navigation = useNavigation();
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const { bodyMeasurements, addBodyMeasurement } = useContext(AppContext);
  const [selectedField, setSelectedField] = useState('waist');
  const [showForm, setShowForm] = useState(false);
  const [formValues, setFormValues] = useState({});

  const chartData = useMemo(() => {
    const sorted = [...bodyMeasurements].reverse().slice(0, 12).reverse();
    return {
      labels: sorted.map(r => r.date ? new Date(r.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''),
      datasets: [{
        data: sorted.map(r => parseFloat(r[selectedField]) || 0),
        color: (opacity = 1) => `rgba(229, 57, 53, ${opacity})`,
        strokeWidth: 2,
      }],
    };
  }, [bodyMeasurements, selectedField]);

  const latest = bodyMeasurements[0] || {};
  const earliest = bodyMeasurements.length > 0 ? bodyMeasurements[bodyMeasurements.length - 1] : {};

  const allZeros = chartData.datasets[0].data.every(v => v === 0);

  const handleAdd = () => {
    const record = { id: Date.now().toString(), date: new Date().toISOString().split('T')[0], ...formValues };
    addBodyMeasurement(record);
    setFormValues({});
    setShowForm(false);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Body Measurements</Text>
        <TouchableOpacity onPress={() => setShowForm(!showForm)}>
          <Ionicons name={showForm ? 'close-circle' : 'add-circle'} size={28} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {showForm && (
        <Card style={styles.formCard}>
          {MEASUREMENT_FIELDS.map(f => (
            <View key={f.key} style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>{f.label} (cm)</Text>
              <TextInput style={styles.fieldInput} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={COLORS.border}
                value={formValues[f.key] || ''} onChangeText={v => setFormValues(prev => ({ ...prev, [f.key]: v }))} />
            </View>
          ))}
          <Button title="Save Measurements" onPress={handleAdd} />
        </Card>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
        {MEASUREMENT_FIELDS.map(f => (
          <TouchableOpacity key={f.key} style={[styles.chip, selectedField === f.key && styles.chipActive]} onPress={() => setSelectedField(f.key)}>
            <Ionicons name={f.icon} size={14} color={selectedField === f.key ? COLORS.background : COLORS.textSecondary} />
            <Text style={[styles.chipText, selectedField === f.key && styles.chipTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Card style={styles.chartCard}>
        <Text style={styles.chartTitle}>{MEASUREMENT_FIELDS.find(f => f.key === selectedField)?.label} Over Time</Text>
        {bodyMeasurements.length < 2 ? (
          <View style={styles.emptyChart}>
            <Ionicons name="analytics-outline" size={40} color={COLORS.border} />
            <Text style={styles.emptyText}>Add at least 2 measurements to see a trend</Text>
          </View>
        ) : (
          <LineChart
            key={`bm-${bodyMeasurements.length}`}
            data={chartData}
            width={Math.min(width - SIZES.padding * 2 - 40, 350)}
            height={220}
            chartConfig={{
              backgroundColor: COLORS.surface,
              backgroundGradientFrom: COLORS.surface,
              backgroundGradientTo: COLORS.surface,
              decimalPlaces: 1,
              color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(176, 176, 176, ${opacity})`,
              propsForDots: { r: '4', strokeWidth: '2', stroke: COLORS.primary },
            }}
            bezier
            style={{ borderRadius: 16, marginVertical: 8 }}
          />
        )}
      </Card>

      {bodyMeasurements.length >= 2 && latest[selectedField] && earliest[selectedField] && (
        <Card style={styles.statsCard}>
          <Text style={styles.statsTitle}>Change</Text>
          <Text style={styles.statsValue}>
            {parseFloat(latest[selectedField]) > parseFloat(earliest[selectedField]) ? '+' : ''}
            {(parseFloat(latest[selectedField]) - parseFloat(earliest[selectedField])).toFixed(1)} cm
          </Text>
          <Text style={styles.statsSub}>Since first measurement</Text>
        </Card>
      )}

      {bodyMeasurements.map((r, idx) => (
        <Card key={r.id} style={styles.recordCard}>
          <View style={styles.recordHeader}>
            <Text style={styles.recordDate}>{new Date(r.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</Text>
            {idx === 0 && <Text style={styles.latestBadge}>Latest</Text>}
          </View>
          <View style={styles.recordGrid}>
            {MEASUREMENT_FIELDS.map(f => r[f.key] ? (
              <View key={f.key} style={styles.recordItem}>
                <Text style={styles.recordLabel}>{f.label}</Text>
                <Text style={styles.recordValue}>{r[f.key]} cm</Text>
              </View>
            ) : null)}
          </View>
        </Card>
      ))}
      {bodyMeasurements.length === 0 && (
        <Text style={styles.emptyState}>Tap + to add your first measurement.</Text>
      )}
      <View style={{ height: 60 }} />
    </ScrollView>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SIZES.padding },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 40, marginBottom: SIZES.base },
  title: { fontSize: SIZES.extraLarge, fontWeight: 'bold', color: COLORS.text },
  formCard: { marginBottom: SIZES.base },
  fieldRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SIZES.base },
  fieldLabel: { flex: 1, fontSize: SIZES.font, color: COLORS.text },
  fieldInput: { width: 80, backgroundColor: COLORS.surfaceLight, borderRadius: SIZES.base, paddingHorizontal: SIZES.base, paddingVertical: 6, color: COLORS.text, textAlign: 'center', fontSize: SIZES.font },
  chipsRow: { marginBottom: SIZES.base },
  chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIZES.base, paddingVertical: 6, borderRadius: 20, backgroundColor: COLORS.surfaceLight, marginRight: SIZES.base },
  chipActive: { backgroundColor: COLORS.primary },
  chipText: { fontSize: SIZES.small, color: COLORS.textSecondary, marginLeft: 4 },
  chipTextActive: { color: COLORS.background, fontWeight: 'bold' },
  chartCard: { padding: SIZES.base, alignItems: 'center', marginBottom: SIZES.base },
  chartTitle: { fontSize: SIZES.medium, fontWeight: 'bold', color: COLORS.text, marginBottom: SIZES.base },
  emptyChart: { height: 220, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: COLORS.textSecondary, fontSize: SIZES.small, marginTop: SIZES.base, textAlign: 'center' },
  statsCard: { alignItems: 'center', marginBottom: SIZES.base },
  statsTitle: { fontSize: SIZES.small, color: COLORS.textSecondary },
  statsValue: { fontSize: SIZES.huge, fontWeight: 'bold', color: COLORS.primary },
  statsSub: { fontSize: SIZES.small, color: COLORS.textSecondary },
  recordCard: { marginBottom: SIZES.base },
  recordHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SIZES.base },
  recordDate: { fontSize: SIZES.font, fontWeight: 'bold', color: COLORS.text },
  latestBadge: { fontSize: 11, color: COLORS.background, backgroundColor: COLORS.primary, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, fontWeight: 'bold' },
  recordGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  recordItem: { width: '33%', marginBottom: SIZES.base },
  recordLabel: { fontSize: 11, color: COLORS.textSecondary },
  recordValue: { fontSize: SIZES.font, fontWeight: 'bold', color: COLORS.text },
  emptyState: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
});

export default BodyMeasurementsScreen;
