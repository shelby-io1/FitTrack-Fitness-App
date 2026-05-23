import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SIZES } from '../../constants/theme';
import { MUSCLE_GROUPS, EXERCISES, getExercisesByGroup } from '../../data/exercises';
import { Card } from '../../components/Card';

const ExerciseLibraryScreen = () => {
  const navigation = useNavigation();
  const { colors: COLORS } = useTheme();
  const styles = createStyles(COLORS);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let list = selectedGroup ? getExercisesByGroup(selectedGroup) : EXERCISES;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(e => e.name.toLowerCase().includes(q) || e.muscleGroup.includes(q));
    }
    return list;
  }, [selectedGroup, search]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Ionicons name="close" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Exercise Library</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={COLORS.textSecondary} />
        <TextInput style={styles.searchInput} placeholder="Search exercises..." placeholderTextColor={COLORS.textSecondary} value={search} onChangeText={setSearch} />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
        <TouchableOpacity style={[styles.chip, !selectedGroup && styles.chipActive]} onPress={() => setSelectedGroup(null)}>
          <Text style={[styles.chipText, !selectedGroup && styles.chipTextActive]}>All</Text>
        </TouchableOpacity>
        {MUSCLE_GROUPS.map(g => (
          <TouchableOpacity key={g.id} style={[styles.chip, selectedGroup === g.id && styles.chipActive]} onPress={() => setSelectedGroup(g.id)}>
            <Ionicons name={g.icon} size={14} color={selectedGroup === g.id ? COLORS.background : COLORS.textSecondary} />
            <Text style={[styles.chipText, selectedGroup === g.id && styles.chipTextActive]}>{g.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filtered.map(ex => {
        const group = MUSCLE_GROUPS.find(g => g.id === ex.muscleGroup);
        return (
          <Card key={ex.id} style={styles.exCard}>
            <View style={styles.exTop}>
              <View style={styles.exNameRow}>
                <Ionicons name={group?.icon || 'fitness'} size={18} color={COLORS.primary} />
                <Text style={styles.exName}>{ex.name}</Text>
              </View>
              <View style={styles.metBadge}>
                <Text style={styles.metText}>MET {ex.metValue}</Text>
              </View>
            </View>
            <Text style={styles.exDesc}>{ex.description}</Text>
            <View style={styles.exFooter}>
              <Text style={styles.exMeta}>{group?.name} · {ex.equipment}</Text>
            </View>
          </Card>
        );
      })}
      {filtered.length === 0 && (
        <Text style={styles.empty}>No exercises found.</Text>
      )}
      <View style={{ height: 60 }} />
    </ScrollView>
  );
};

const createStyles = (COLORS) => StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SIZES.padding },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 40, marginBottom: SIZES.base },
  closeBtn: { padding: 8 },
  title: { fontSize: SIZES.extraLarge, fontWeight: 'bold', color: COLORS.text },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surfaceLight, borderRadius: SIZES.radius, paddingHorizontal: SIZES.base, height: 44, marginBottom: SIZES.base },
  searchInput: { flex: 1, color: COLORS.text, fontSize: SIZES.font, marginLeft: SIZES.base },
  chipsRow: { marginBottom: SIZES.base },
  chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIZES.base, paddingVertical: 6, borderRadius: 20, backgroundColor: COLORS.surfaceLight, marginRight: SIZES.base },
  chipActive: { backgroundColor: COLORS.primary },
  chipText: { fontSize: SIZES.small, color: COLORS.textSecondary, marginLeft: 4 },
  chipTextActive: { color: COLORS.background, fontWeight: 'bold' },
  exCard: { marginBottom: SIZES.base },
  exTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  exNameRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  exName: { fontSize: SIZES.font, fontWeight: 'bold', color: COLORS.text, marginLeft: SIZES.base },
  metBadge: { backgroundColor: COLORS.primary + '22', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  metText: { fontSize: 11, fontWeight: 'bold', color: COLORS.primary },
  exDesc: { fontSize: SIZES.small, color: COLORS.textSecondary, marginTop: 4, marginLeft: 26 },
  exFooter: { marginTop: 4, marginLeft: 26 },
  exMeta: { fontSize: 11, color: COLORS.textSecondary },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
});

export default ExerciseLibraryScreen;
