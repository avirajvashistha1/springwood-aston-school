import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import RenderHtml from 'react-native-render-html';
import { useWindowDimensions } from 'react-native';
import { format } from 'date-fns';
import { newsApi } from '../../services/api';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorView from '../../components/common/ErrorView';
import { Colors, Spacing, FontSize } from '../../constants/colors';

export default function NewsDetailScreen({ route }) {
  const { articleId } = route.params;
  const { width } = useWindowDimensions();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['news', articleId],
    queryFn: () => newsApi.detail(articleId).then((r) => r.data),
  });

  if (isLoading) return <LoadingScreen />;
  if (isError) return <ErrorView onRetry={refetch} />;

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
      {data.image && (
        <Image source={{ uri: data.image }} style={styles.heroImage} />
      )}
      <View style={styles.body}>
        <Text style={styles.date}>
          {format(new Date(data.published_date), 'd MMMM yyyy')}
        </Text>
        <Text style={styles.title}>{data.title}</Text>
        <View style={styles.divider} />
        <RenderHtml
          contentWidth={width - Spacing.md * 2}
          source={{ html: `<div>${data.body}</div>` }}
          tagsStyles={{
            p: { color: Colors.text, fontSize: FontSize.md, lineHeight: 26 },
            a: { color: Colors.primary },
          }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: Spacing.xl },
  heroImage: { width: '100%', height: 220 },
  body: { padding: Spacing.md },
  date: { fontSize: FontSize.sm, color: Colors.textMuted, marginBottom: Spacing.xs },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    color: Colors.text,
    lineHeight: 34,
    marginBottom: Spacing.md,
  },
  divider: {
    height: 3,
    width: 48,
    backgroundColor: Colors.accent,
    marginBottom: Spacing.md,
    borderRadius: 2,
  },
});
