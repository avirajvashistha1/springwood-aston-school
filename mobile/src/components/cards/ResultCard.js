import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';

const GRADE_COLORS = {
  'A*': Colors.success,
  A: Colors.success,
  B: '#558b2f',
  C: Colors.info,
  D: Colors.warning,
  E: Colors.error,
  F: Colors.error,
  EXC: Colors.success,
  EXP: Colors.info,
  DEV: Colors.warning,
};

export default function ResultCard({ result }) {
  const gradeColor = GRADE_COLORS[result.grade] || Colors.textMuted;
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={styles.subject}>{result.subject}</Text>
          <Text style={styles.term}>{result.term}</Text>
        </View>
        <View style={[styles.gradeBadge, { backgroundColor: gradeColor }]}>
          <Text style={styles.grade}>{result.grade}</Text>
        </View>
      </View>
      <View style={styles.scoreRow}>
        <Text style={styles.scoreLabel}>Score</Text>
        <Text style={styles.score}>{result.score}%</Text>
      </View>
      {result.comments ? (
        <Text style={styles.comments} numberOfLines={2}>{result.comments}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    padding: Spacing.md,
    elevation: 2,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  info: { flex: 1 },
  subject: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  term: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 2 },
  gradeBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grade: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between' },
  scoreLabel: { fontSize: FontSize.sm, color: Colors.textMuted },
  score: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },
  comments: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: Spacing.sm },
});
