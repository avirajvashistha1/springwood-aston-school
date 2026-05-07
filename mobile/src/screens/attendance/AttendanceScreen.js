import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { CalendarList } from 'react-native-calendars';
import { format } from 'date-fns';
import { attendanceApi } from '../../services/api';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorView from '../../components/common/ErrorView';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';

const STATUS_CONFIG = {
  present: { color: Colors.present, label: 'Present', icon: '✅' },
  absent: { color: Colors.absent, label: 'Absent', icon: '❌' },
  late: { color: Colors.late, label: 'Late', icon: '⏰' },
  authorised: { color: Colors.authorised, label: 'Authorised', icon: '📋' },
};

export default function AttendanceScreen() {
  const [view, setView] = useState('calendar'); // 'calendar' | 'list'

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['attendance'],
    queryFn: () => attendanceApi.list().then((r) => r.data.results || r.data),
  });

  if (isLoading) return <LoadingScreen />;
  if (isError) return <ErrorView onRetry={refetch} />;

  const records = data || [];

  // Build marked dates for calendar
  const markedDates = {};
  records.forEach((rec) => {
    const cfg = STATUS_CONFIG[rec.status] || {};
    markedDates[rec.date] = {
      marked: true,
      dotColor: cfg.color || Colors.textMuted,
      selected: false,
    };
  });

  // Summary stats
  const stats = Object.keys(STATUS_CONFIG).reduce((acc, s) => {
    acc[s] = records.filter((r) => r.status === s).length;
    return acc;
  }, {});
  const total = records.length;
  const pct = total > 0 ? Math.round((stats.present / total) * 100) : 0;

  return (
    <View style={styles.flex}>
      {/* Summary */}
      <View style={styles.summary}>
        <View style={styles.pctBlock}>
          <Text style={styles.pctValue}>{pct}%</Text>
          <Text style={styles.pctLabel}>Attendance Rate</Text>
        </View>
        <View style={styles.statsGrid}>
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
            <View key={key} style={styles.statItem}>
              <Text style={[styles.statNum, { color: cfg.color }]}>{stats[key]}</Text>
              <Text style={styles.statLabel}>{cfg.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* View toggle */}
      <View style={styles.toggleRow}>
        {['calendar', 'list'].map((v) => (
          <TouchableOpacity
            key={v}
            style={[styles.toggleBtn, view === v && styles.toggleActive]}
            onPress={() => setView(v)}>
            <Text style={[styles.toggleText, view === v && styles.toggleTextActive]}>
              {v === 'calendar' ? '📅 Calendar' : '📋 List'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {view === 'calendar' ? (
        <CalendarList
          markedDates={markedDates}
          pastScrollRange={6}
          futureScrollRange={1}
          theme={{
            todayTextColor: Colors.primary,
            selectedDayBackgroundColor: Colors.primary,
            dotColor: Colors.primary,
          }}
        />
      ) : (
        <FlatList
          data={records.slice().sort((a, b) => b.date.localeCompare(a.date))}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <AttendanceRow record={item} />}
          contentContainerStyle={styles.list}
          onRefresh={refetch}
          refreshing={false}
        />
      )}
    </View>
  );
}

function AttendanceRow({ record }) {
  const cfg = STATUS_CONFIG[record.status] || { color: Colors.textMuted, label: record.status, icon: '•' };
  return (
    <View style={styles.row}>
      <Text style={styles.rowDate}>{format(new Date(record.date), 'EEE d MMM yyyy')}</Text>
      <View style={[styles.badge, { backgroundColor: cfg.color }]}>
        <Text style={styles.badgeText}>{cfg.icon} {cfg.label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  summary: {
    backgroundColor: Colors.primary,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pctBlock: { alignItems: 'center', marginRight: Spacing.lg },
  pctValue: { fontSize: FontSize.hero, fontWeight: '800', color: Colors.white },
  pctLabel: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.7)' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', flex: 1, gap: Spacing.sm },
  statItem: { alignItems: 'center', minWidth: 60 },
  statNum: { fontSize: FontSize.xl, fontWeight: '700' },
  statLabel: { fontSize: FontSize.xs, color: Colors.white },
  toggleRow: {
    flexDirection: 'row',
    margin: Spacing.md,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  toggleBtn: { flex: 1, paddingVertical: Spacing.sm, alignItems: 'center', backgroundColor: Colors.surface },
  toggleActive: { backgroundColor: Colors.primary },
  toggleText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '600' },
  toggleTextActive: { color: Colors.white },
  list: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xl },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  rowDate: { fontSize: FontSize.sm, color: Colors.text },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
  },
  badgeText: { fontSize: FontSize.xs, color: Colors.white, fontWeight: '600' },
});
