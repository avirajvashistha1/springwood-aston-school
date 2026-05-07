import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { format } from 'date-fns';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';

export default function EventCard({ event, onPress }) {
  const start = new Date(event.start_datetime);
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.dateBox}>
        <Text style={styles.day}>{format(start, 'd')}</Text>
        <Text style={styles.month}>{format(start, 'MMM')}</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>{event.title}</Text>
        {event.location ? (
          <Text style={styles.meta}>📍 {event.location}</Text>
        ) : null}
        <Text style={styles.meta}>
          🕐 {format(start, 'HH:mm')}
          {!event.is_all_day && event.end_datetime
            ? ` – ${format(new Date(event.end_datetime), 'HH:mm')}`
            : ''}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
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
  dateBox: {
    width: 60,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
  },
  day: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.white },
  month: { fontSize: FontSize.xs, color: Colors.textOnPrimary, textTransform: 'uppercase' },
  content: { flex: 1, padding: Spacing.md },
  title: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  meta: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 2 },
});
