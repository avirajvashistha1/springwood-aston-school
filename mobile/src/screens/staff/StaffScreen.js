import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TextInput,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { staffApi } from '../../services/api';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorView from '../../components/common/ErrorView';
import EmptyView from '../../components/common/EmptyView';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';

export default function StaffScreen() {
  const [search, setSearch] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['staff'],
    queryFn: () => staffApi.list().then((r) => r.data.results || r.data),
  });

  if (isLoading) return <LoadingScreen />;
  if (isError) return <ErrorView onRetry={refetch} />;

  const filtered = (data || []).filter(
    (s) =>
      s.full_name.toLowerCase().includes(search.toLowerCase()) ||
      s.role.toLowerCase().includes(search.toLowerCase()) ||
      (s.department || '').toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <View style={styles.flex}>
      <View style={styles.searchWrap}>
        <TextInput
          style={styles.search}
          placeholder="Search staff…"
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <StaffCard member={item} />}
        ListEmptyComponent={<EmptyView message="No staff found." />}
        contentContainerStyle={styles.list}
        onRefresh={refetch}
        refreshing={false}
      />
    </View>
  );
}

function StaffCard({ member }) {
  return (
    <View style={styles.card}>
      {member.photo ? (
        <Image source={{ uri: member.photo }} style={styles.photo} />
      ) : (
        <View style={styles.photoPlaceholder}>
          <Text style={styles.initial}>{member.full_name[0]?.toUpperCase()}</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.name}>{member.full_name}</Text>
        <Text style={styles.role}>{member.role}</Text>
        {member.department ? (
          <Text style={styles.dept}>{member.department}</Text>
        ) : null}
        {member.email ? (
          <Text style={styles.contact}>✉️ {member.email}</Text>
        ) : null}
        {member.phone ? (
          <Text style={styles.contact}>📞 {member.phone}</Text>
        ) : null}
      </View>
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
  list: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xl },
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    padding: Spacing.md,
    elevation: 2,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  photo: { width: 64, height: 64, borderRadius: 32, marginRight: Spacing.md },
  photoPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  initial: { fontSize: 24, fontWeight: '700', color: Colors.white },
  info: { flex: 1 },
  name: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  role: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: '600', marginTop: 2 },
  dept: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  contact: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 2 },
});
