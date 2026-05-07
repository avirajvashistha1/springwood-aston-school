import React, { useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TextInput,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { newsApi } from '../../services/api';
import NewsCard from '../../components/cards/NewsCard';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorView from '../../components/common/ErrorView';
import EmptyView from '../../components/common/EmptyView';
import { Colors, Spacing, BorderRadius } from '../../constants/colors';

export default function NewsListScreen({ navigation }) {
  const [search, setSearch] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['news'],
    queryFn: () => newsApi.list().then((r) => r.data.results || r.data),
  });

  if (isLoading) return <LoadingScreen />;
  if (isError) return <ErrorView onRetry={refetch} />;

  const filtered = (data || []).filter((a) =>
    a.title.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <View style={styles.flex}>
      <View style={styles.searchWrap}>
        <TextInput
          style={styles.search}
          placeholder="Search news…"
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <NewsCard
            article={item}
            onPress={() =>
              navigation.navigate('NewsDetail', {
                articleId: item.id,
                title: item.title,
              })
            }
          />
        )}
        ListEmptyComponent={<EmptyView message="No news articles found." />}
        contentContainerStyle={styles.list}
        onRefresh={refetch}
        refreshing={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  searchWrap: { padding: Spacing.md },
  search: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  list: { paddingBottom: Spacing.xl },
});
