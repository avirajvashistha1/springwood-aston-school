import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { attendanceApi, homeworkApi, resultsApi } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorView from '../../components/common/ErrorView';
import EmptyView from '../../components/common/EmptyView';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';

export default function ParentZoneScreen() {
  const { user } = useAuthStore();
  const children = user?.linked_students || [];
  const [selectedChild, setSelectedChild] = useState(children[0]?.id || null);

  if (!children.length) {
    return (
      <EmptyView message="No children linked to your account. Please contact the school office." />
    );
  }

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
      {/* Child selector */}
      <Text style={styles.sectionTitle}>Select Child</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.childRow}>
        {children.map((child) => (
          <TouchableOpacity
            key={child.id}
            style={[styles.childChip, selectedChild === child.id && styles.childChipActive]}
            onPress={() => setSelectedChild(child.id)}>
            {child.avatar ? (
              <Image source={{ uri: child.avatar }} style={styles.childAvatar} />
            ) : (
              <View style={styles.childAvatarPlaceholder}>
                <Text style={styles.childInitial}>{child.first_name?.[0]}</Text>
              </View>
            )}
            <Text style={[styles.childName, selectedChild === child.id && styles.childNameActive]}>
              {child.first_name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {selectedChild && <ChildSummary studentId={selectedChild} />}
    </ScrollView>
  );
}

function ChildSummary({ studentId }) {
  const { data: attendance, isLoading: aLoading } = useQuery({
    queryKey: ['attendance', studentId],
    queryFn: () =>
      attendanceApi.list({ student: studentId }).then((r) => r.data.results || r.data),
  });

  const { data: homework, isLoading: hwLoading } = useQuery({
    queryKey: ['homework', studentId],
    queryFn: () =>
      homeworkApi.list({ student: studentId }).then((r) => r.data.results || r.data),
  });

  const { data: results, isLoading: rLoading } = useQuery({
    queryKey: ['results', studentId],
    queryFn: () =>
      resultsApi.list({ student: studentId }).then((r) => r.data.results || r.data),
  });

  if (aLoading || hwLoading || rLoading) return <LoadingScreen />;

  const attRecords = attendance || [];
  const present = attRecords.filter((r) => r.status === 'present').length;
  const attPct = attRecords.length > 0 ? Math.round((present / attRecords.length) * 100) : null;

  const hwPending = (homework || []).filter(
    (h) => !h.submitted && new Date(h.due_date) >= new Date(),
  ).length;

  const avgScore =
    results && results.length > 0
      ? Math.round(results.reduce((s, r) => s + (r.score || 0), 0) / results.length)
      : null;

  return (
    <View style={styles.summaryGrid}>
      <SummaryCard icon="✅" label="Attendance" value={attPct !== null ? `${attPct}%` : '—'} color={Colors.success} />
      <SummaryCard icon="✏️" label="Homework Due" value={String(hwPending)} color={Colors.warning} />
      <SummaryCard icon="📊" label="Avg Score" value={avgScore !== null ? `${avgScore}%` : '—'} color={Colors.info} />
    </View>
  );
}

function SummaryCard({ icon, label, value, color }) {
  return (
    <View style={[styles.summaryCard, { borderTopColor: color }]}>
      <Text style={styles.summaryIcon}>{icon}</Text>
      <Text style={[styles.summaryValue, { color }]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xl },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },
  childRow: { gap: Spacing.sm, paddingBottom: Spacing.md },
  childChip: {
    alignItems: 'center',
    padding: Spacing.sm,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    borderColor: Colors.border,
    minWidth: 80,
  },
  childChipActive: { borderColor: Colors.primary, backgroundColor: '#e8f0fa' },
  childAvatar: { width: 48, height: 48, borderRadius: 24, marginBottom: 4 },
  childAvatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  childInitial: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.white },
  childName: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '600' },
  childNameActive: { color: Colors.primary },
  summaryGrid: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.lg },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    elevation: 2,
    borderTopWidth: 4,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  summaryIcon: { fontSize: 28, marginBottom: 4 },
  summaryValue: { fontSize: FontSize.xl, fontWeight: '800' },
  summaryLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
});
