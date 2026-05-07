import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { resultsApi } from '../../services/api';
import ResultCard from '../../components/cards/ResultCard';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorView from '../../components/common/ErrorView';
import EmptyView from '../../components/common/EmptyView';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';

export default function ResultsScreen() {
  const [selectedTerm, setSelectedTerm] = useState(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['results'],
    queryFn: () => resultsApi.list().then((r) => r.data.results || r.data),
  });

  if (isLoading) return <LoadingScreen />;
  if (isError) return <ErrorView onRetry={refetch} />;

  const terms = [...new Set((data || []).map((r) => r.term))].sort();
  const filtered = selectedTerm
    ? (data || []).filter((r) => r.term === selectedTerm)
    : data || [];

  // Calculate average score
  const avg =
    filtered.length > 0
      ? Math.round(filtered.reduce((s, r) => s + (r.score || 0), 0) / filtered.length)
      : null;

  return (
    <View style={styles.flex}>
      {/* Term filter */}
      {terms.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.termRow}>
          <TouchableOpacity
            style={[styles.pill, !selectedTerm && styles.pillActive]}
            onPress={() => setSelectedTerm(null)}>
            <Text style={[styles.pillText, !selectedTerm && styles.pillTextActive]}>All</Text>
          </TouchableOpacity>
          {terms.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.pill, selectedTerm === t && styles.pillActive]}
              onPress={() => setSelectedTerm(t)}>
              <Text style={[styles.pillText, selectedTerm === t && styles.pillTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Average banner */}
      {avg !== null && (
        <View style={styles.avgBanner}>
          <Text style={styles.avgLabel}>Average Score</Text>
          <Text style={styles.avgScore}>{avg}%</Text>
        </View>
      )}

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <ResultCard result={item} />}
        ListEmptyComponent={<EmptyView message="No results found." />}
        contentContainerStyle={styles.list}
        onRefresh={refetch}
        refreshing={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  termRow: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  pill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  pillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pillText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  pillTextActive: { color: Colors.white, fontWeight: '600' },
  avgBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  avgLabel: { fontSize: FontSize.md, color: Colors.white },
  avgScore: { fontSize: FontSize.xxl, fontWeight: '800', color: Colors.accent },
  list: { paddingBottom: Spacing.xl },
});
