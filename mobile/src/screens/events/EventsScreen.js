import React, { useState } from 'react';
import { View, FlatList, StyleSheet, Text } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { eventsApi } from '../../services/api';
import EventCard from '../../components/cards/EventCard';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorView from '../../components/common/ErrorView';
import EmptyView from '../../components/common/EmptyView';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';
import { TouchableOpacity } from 'react-native';

const FILTERS = ['All', 'Upcoming', 'Past'];

export default function EventsScreen() {
  const [filter, setFilter] = useState('Upcoming');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['events', filter],
    queryFn: () => {
      if (filter === 'Upcoming') return eventsApi.upcoming().then((r) => r.data);
      return eventsApi.list().then((r) => r.data.results || r.data);
    },
  });

  if (isLoading) return <LoadingScreen />;
  if (isError) return <ErrorView onRetry={refetch} />;

  const now = new Date();
  const filtered =
    filter === 'Past'
      ? (data || []).filter((e) => new Date(e.end_datetime || e.start_datetime) < now)
      : data || [];

  return (
    <View style={styles.flex}>
      {/* Filter pills */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.pill, filter === f && styles.pillActive]}
            onPress={() => setFilter(f)}>
            <Text style={[styles.pillText, filter === f && styles.pillTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <EventCard event={item} />}
        ListEmptyComponent={<EmptyView message="No events found." />}
        contentContainerStyle={styles.list}
        onRefresh={refetch}
        refreshing={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  filterRow: {
    flexDirection: 'row',
    padding: Spacing.md,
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
  list: { paddingBottom: Spacing.xl },
});
