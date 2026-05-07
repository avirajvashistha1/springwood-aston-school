import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { format, isPast } from 'date-fns';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';

export default function HomeworkCard({ homework, onPress }) {
  const due = new Date(homework.due_date);
  const overdue = isPast(due);
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.subjectBadge, { backgroundColor: Colors.primary }]}>
        <Text style={styles.subjectText} numberOfLines={1}>{homework.subject}</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>{homework.title}</Text>
        <Text style={[styles.due, overdue && styles.overdue]}>
          Due: {format(due, 'd MMM yyyy')}
          {overdue ? '  ⚠️ Overdue' : ''}
        </Text>
        {homework.class_group_name && (
          <Text style={styles.meta}>Class: {homework.class_group_name}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  subjectBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  subjectText: {
    color: Colors.white,
    fontSize: FontSize.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  content: { padding: Spacing.md },
  title: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  due: { fontSize: FontSize.sm, color: Colors.textSecondary },
  overdue: { color: Colors.error },
  meta: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 4 },
});
