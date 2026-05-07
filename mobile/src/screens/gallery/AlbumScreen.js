import React, { useState } from 'react';
import {
  View,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import ImageViewing from 'react-native-image-viewing';
import { galleryApi } from '../../services/api';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorView from '../../components/common/ErrorView';
import EmptyView from '../../components/common/EmptyView';
import { Colors, Spacing } from '../../constants/colors';

const COLS = 3;
const TILE = (Dimensions.get('window').width - Spacing.sm * (COLS + 1)) / COLS;

export default function AlbumScreen({ route }) {
  const { albumId } = route.params;
  const [viewerIdx, setViewerIdx] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['album', albumId],
    queryFn: () => galleryApi.album(albumId).then((r) => r.data),
  });

  if (isLoading) return <LoadingScreen />;
  if (isError) return <ErrorView onRetry={refetch} />;

  const images = (data?.media_items || []).filter((m) => m.media_type === 'image');
  const viewerImages = images.map((m) => ({ uri: m.url }));

  return (
    <View style={styles.flex}>
      <FlatList
        data={data?.media_items || []}
        keyExtractor={(item) => String(item.id)}
        numColumns={COLS}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={styles.tile}
            onPress={() => {
              const imgIdx = images.findIndex((i) => i.id === item.id);
              if (imgIdx >= 0) {
                setViewerIdx(imgIdx);
                setViewerOpen(true);
              }
            }}>
            <Image source={{ uri: item.url }} style={styles.thumb} />
          </TouchableOpacity>
        )}
        ListEmptyComponent={<EmptyView message="No photos in this album." />}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        onRefresh={refetch}
        refreshing={false}
      />
      <ImageViewing
        images={viewerImages}
        imageIndex={viewerIdx}
        visible={viewerOpen}
        onRequestClose={() => setViewerOpen(false)}
        swipeToCloseEnabled
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.black },
  list: { padding: Spacing.xs, paddingBottom: Spacing.xl },
  row: { gap: Spacing.xs },
  tile: { width: TILE, height: TILE, marginBottom: Spacing.xs },
  thumb: { width: '100%', height: '100%' },
});
