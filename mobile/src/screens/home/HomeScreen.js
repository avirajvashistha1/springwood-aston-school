import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { newsApi, eventsApi, homeworkApi } from '../../services/api';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';
import { format } from 'date-fns';

function SectionHeader({ title, onSeeAll }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {onSeeAll && (
        <TouchableOpacity onPress={onSeeAll}>
          <Text style={styles.seeAll}>See all →</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const { user } = useAuthStore();
  const role = user?.role || 'student';

  const { data: newsData, refetch: refetchNews, isRefetching } = useQuery({
    queryKey: ['news', 'home'],
    queryFn: () => newsApi.list({ limit: 3 }).then((r) => r.data.results || r.data),
  });

  const { data: eventsData } = useQuery({
    queryKey: ['events', 'upcoming'],
    queryFn: () => eventsApi.upcoming().then((r) => r.data),
  });

  const { data: homeworkData } = useQuery({
    queryKey: ['homework', 'home'],
    queryFn: () => homeworkApi.list({ limit: 3 }).then((r) => r.data.results || r.data),
  });

  const greetingTime = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={refetchNews}
          colors={[Colors.primary]}
        />
      }>
      {/* Welcome banner */}
      <View style={styles.banner}>
        <Text style={styles.greeting}>
          {greetingTime()}, {user?.first_name || 'there'} 👋
        </Text>
        <Text style={styles.bannerSub}>
          {role === 'parent' ? 'Parent Portal' :
           role === 'teacher' ? 'Staff Dashboard' :
           role === 'admin' ? 'Admin Dashboard' :
           'Pupil Portal'}
        </Text>
      </View>

      {/* Quick stats row */}
      <View style={styles.statsRow}>
        <StatChip icon="📰" label="News" count={newsData?.length || 0} color={Colors.primary} />
        <StatChip icon="📅" label="Events" count={eventsData?.length || 0} color={Colors.accent} />
        <StatChip icon="✏️" label="Homework" count={homeworkData?.length || 0} color={Colors.info} />
      </View>

      {/* Latest news */}
      <SectionHeader
        title="Latest News"
        onSeeAll={() => navigation.navigate('News')}
      />
      {(newsData || []).slice(0, 3).map((article) => (
        <TouchableOpacity
          key={article.id}
          style={styles.newsItem}
          onPress={() =>
            navigation.navigate('News', {
              screen: 'NewsDetail',
              params: { articleId: article.id, title: article.title },
            })
          }>
          <View style={styles.newsContent}>
            <Text style={styles.newsTitle} numberOfLines={2}>{article.title}</Text>
            <Text style={styles.newsMeta}>
              {format(new Date(article.published_date), 'd MMM yyyy')}
            </Text>
          </View>
          {article.image && (
            <Image source={{ uri: article.image }} style={styles.newsThumbnail} />
          )}
        </TouchableOpacity>
      ))}

      {/* Upcoming events */}
      <SectionHeader
        title="Upcoming Events"
        onSeeAll={() => navigation.navigate('Events')}
      />
      {(eventsData || []).slice(0, 3).map((event) => (
        <View key={event.id} style={styles.eventItem}>
          <View style={styles.eventDateBox}>
            <Text style={styles.eventDay}>{format(new Date(event.start_datetime), 'd')}</Text>
            <Text style={styles.eventMonth}>{format(new Date(event.start_datetime), 'MMM')}</Text>
          </View>
          <View style={styles.eventContent}>
            <Text style={styles.eventTitle} numberOfLines={1}>{event.title}</Text>
            {event.location ? (
              <Text style={styles.eventMeta}>📍 {event.location}</Text>
            ) : null}
          </View>
        </View>
      ))}

      {/* Homework due soon */}
      {role !== 'admin' && (
        <>
          <SectionHeader
            title="Homework Due Soon"
            onSeeAll={() => navigation.navigate('Homework')}
          />
          {(homeworkData || []).slice(0, 3).map((hw) => (
            <View key={hw.id} style={styles.hwItem}>
              <View style={styles.hwSubjectBadge}>
                <Text style={styles.hwSubject}>{hw.subject?.slice(0, 3).toUpperCase()}</Text>
              </View>
              <View style={styles.hwContent}>
                <Text style={styles.hwTitle} numberOfLines={1}>{hw.title}</Text>
                <Text style={styles.hwDue}>Due: {format(new Date(hw.due_date), 'd MMM')}</Text>
              </View>
            </View>
          ))}
        </>
      )}

      <View style={styles.bottomPad} />
    </ScrollView>
  );
}

function StatChip({ icon, label, count, color }) {
  return (
    <View style={[styles.statChip, { borderColor: color }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statCount, { color }]}>{count}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: Spacing.xl },
  banner: {
    backgroundColor: Colors.primary,
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  greeting: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.white },
  bannerSub: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  statsRow: {
    flexDirection: 'row',
    margin: Spacing.md,
    gap: Spacing.sm,
  },
  statChip: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    borderWidth: 2,
    elevation: 1,
  },
  statIcon: { fontSize: 22, marginBottom: 2 },
  statCount: { fontSize: FontSize.xl, fontWeight: '800' },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  seeAll: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: '600' },
  newsItem: {
    flexDirection: 'row',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    elevation: 1,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  newsContent: { flex: 1, paddingRight: Spacing.sm },
  newsTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  newsMeta: { fontSize: FontSize.xs, color: Colors.textMuted },
  newsThumbnail: { width: 64, height: 64, borderRadius: BorderRadius.sm },
  eventItem: {
    flexDirection: 'row',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    elevation: 1,
  },
  eventDateBox: {
    width: 52,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
  },
  eventDay: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.white },
  eventMonth: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.8)' },
  eventContent: { flex: 1, padding: Spacing.md },
  eventTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  eventMeta: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  hwItem: {
    flexDirection: 'row',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    elevation: 1,
  },
  hwSubjectBadge: {
    width: 52,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hwSubject: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.white },
  hwContent: { flex: 1, padding: Spacing.md },
  hwTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  hwDue: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  bottomPad: { height: Spacing.xl },
});
