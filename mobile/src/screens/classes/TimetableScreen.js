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
import { timetableApi } from '../../services/api';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorView from '../../components/common/ErrorView';
import EmptyView from '../../components/common/EmptyView';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function TimetableScreen() {
  const today = new Date().getDay(); // 1=Mon … 5=Fri, 0=Sun, 6=Sat
  const todayIdx = today >= 1 && today <= 5 ? today - 1 : 0;
  const [selectedDay, setSelectedDay] = useState(todayIdx);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['timetable'],
    queryFn: () => timetableApi.list().then((r) => r.data.results || r.data),
  });

  if (isLoading) return <LoadingScreen />;
  if (isError) return <ErrorView onRetry={refetch} />;

  const dayPeriods = (data || []).filter((p) => p.day_of_week === selectedDay);

  return (
    <View style={styles.flex}>
      {/* Day selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.dayRow}>
        {DAYS.map((day, idx) => (
          <TouchableOpacity
            key={day}
            style={[styles.dayBtn, selectedDay === idx && styles.dayBtnActive]}
            onPress={() => setSelectedDay(idx)}>
            <Text style={[styles.dayLabel, selectedDay === idx && styles.dayLabelActive]}>
              {day.slice(0, 3)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Periods */}
      <FlatList
        data={dayPeriods.sort((a, b) => a.start_time.localeCompare(b.start_time))}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <PeriodRow period={item} />}
        ListEmptyComponent={<EmptyView message="No classes on this day." />}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

function PeriodRow({ period }) {
  return (
    <View style={styles.periodCard}>
      <View style={styles.timeCol}>
        <Text style={styles.time}>{period.start_time.slice(0, 5)}</Text>
        <Text style={styles.timeEnd}>{period.end_time.slice(0, 5)}</Text>
      </View>
      <View style={styles.separator} />
      <View style={styles.detail}>
        <Text style={styles.subject}>{period.subject}</Text>
        {period.teacher_name ? (
          <Text style={styles.meta}>👩‍🏫 {period.teacher_name}</Text>
        ) : null}
        {period.room ? (
          <Text style={styles.meta}>🚪 Room {period.room}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  dayRow: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  dayBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dayBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  dayLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '600' },
  dayLabelActive: { color: Colors.white },
  list: { padding: Spacing.md, paddingBottom: Spacing.xl },
  periodCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  timeCol: {
    width: 64,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
  },
  time: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.primary },
  timeEnd: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  separator: { width: 3, backgroundColor: Colors.accent },
  detail: { flex: 1, padding: Spacing.md },
  subject: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  meta: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 4 },
});
