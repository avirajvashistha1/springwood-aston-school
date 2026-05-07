import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { galleryApi } from '../../services/api';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorView from '../../components/common/ErrorView';
import EmptyView from '../../components/common/EmptyView';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';

export default function GalleryScreen({ navigation }) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['gallery'],
    queryFn: () => galleryApi.albums().then((r) => r.data.results || r.data),
  });

  if (isLoading) return <LoadingScreen />;
  if (isError) return <ErrorView onRetry={refetch} />;

  return (
    <FlatList
      data={data || []}
      keyExtractor={(item) => String(item.id)}
      numColumns={2}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.albumCard}
          onPress={() =>
            navigation.navigate('Album', { albumId: item.id, title: item.title })
          }>
          {item.cover_image ? (
            <Image source={{ uri: item.cover_image }} style={styles.cover} />
          ) : (
            <View style={[styles.cover, styles.coverPlaceholder]}>
              <Text style={styles.coverIcon}>🖼️</Text>
            </View>
          )}
          <View style={styles.albumInfo}>
            <Text style={styles.albumTitle} numberOfLines={2}>{item.title}</Text>
            {item.media_count !== undefined && (
              <Text style={styles.albumCount}>{item.media_count} items</Text>
            )}
          </View>
        </TouchableOpacity>
      )}
      ListEmptyComponent={<EmptyView message="No albums yet." />}
      contentContainerStyle={styles.list}
      style={styles.flex}
      onRefresh={refetch}
      refreshing={false}
      columnWrapperStyle={styles.row}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.sm, paddingBottom: Spacing.xl },
  row: { gap: Spacing.sm },
  albumCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
    elevation: 2,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  cover: { width: '100%', aspectRatio: 1 },
  coverPlaceholder: { backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center' },
  coverIcon: { fontSize: 40 },
  albumInfo: { padding: Spacing.sm },
  albumTitle: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },
  albumCount: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
});
