import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { classesApi } from '../../services/api';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorView from '../../components/common/ErrorView';
import EmptyView from '../../components/common/EmptyView';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';

export default function ClassesScreen({ navigation }) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['classes'],
    queryFn: () => classesApi.list().then((r) => r.data.results || r.data),
  });

  if (isLoading) return <LoadingScreen />;
  if (isError) return <ErrorView onRetry={refetch} />;

  return (
    <FlatList
      data={data || []}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => <ClassCard classGroup={item} />}
      ListEmptyComponent={<EmptyView message="No classes found." />}
      contentContainerStyle={styles.list}
      style={styles.flex}
      onRefresh={refetch}
      refreshing={false}
    />
  );
}

function ClassCard({ classGroup }) {
  return (
    <View style={styles.card}>
      <View style={styles.nameBadge}>
        <Text style={styles.name}>{classGroup.name}</Text>
      </View>
      <View style={styles.info}>
        {classGroup.teacher_name ? (
          <Text style={styles.teacher}>👩‍🏫 {classGroup.teacher_name}</Text>
        ) : null}
        {classGroup.description ? (
          <Text style={styles.desc} numberOfLines={2}>{classGroup.description}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.md, paddingBottom: Spacing.xl },
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  nameBadge: {
    width: 72,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.sm,
  },
  name: { fontSize: FontSize.lg, fontWeight: '800', color: Colors.white, textAlign: 'center' },
  info: { flex: 1, padding: Spacing.md },
  teacher: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: 4 },
  desc: { fontSize: FontSize.sm, color: Colors.textMuted },
});
