import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { notificationsApi } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorView from '../../components/common/ErrorView';
import EmptyView from '../../components/common/EmptyView';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';

const ROLES = ['all', 'student', 'parent', 'teacher', 'admin'];

export default function NotificationsScreen() {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';
  const [showSend, setShowSend] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.history().then((r) => r.data.results || r.data),
  });

  if (isLoading) return <LoadingScreen />;
  if (isError) return <ErrorView onRetry={refetch} />;

  return (
    <View style={styles.flex}>
      {isAdmin && (
        <TouchableOpacity
          style={styles.sendToggle}
          onPress={() => setShowSend((v) => !v)}>
          <Text style={styles.sendToggleText}>
            {showSend ? '✕ Cancel' : '📢 Send Notification'}
          </Text>
        </TouchableOpacity>
      )}

      {isAdmin && showSend && <SendForm onSent={() => { setShowSend(false); refetch(); }} />}

      <FlatList
        data={data || []}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <NotifRow notif={item} />}
        ListEmptyComponent={<EmptyView message="No notifications yet." />}
        contentContainerStyle={styles.list}
        onRefresh={refetch}
        refreshing={false}
      />
    </View>
  );
}

function NotifRow({ notif }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{notif.title}</Text>
      <Text style={styles.body}>{notif.body}</Text>
      <View style={styles.footer}>
        <View style={styles.rolePill}>
          <Text style={styles.rolePillText}>→ {notif.target_role}</Text>
        </View>
        <Text style={styles.date}>{format(new Date(notif.sent_at), 'd MMM HH:mm')}</Text>
      </View>
    </View>
  );
}

function SendForm({ onSent }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [targetRole, setTargetRole] = useState('all');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!title.trim() || !body.trim()) {
      Alert.alert('Validation', 'Please fill in title and message.');
      return;
    }
    setLoading(true);
    try {
      await notificationsApi.send({ title, body, target_role: targetRole });
      Alert.alert('Sent', 'Notification sent successfully.');
      onSent();
    } catch (err) {
      Alert.alert('Error', 'Failed to send notification.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.sendForm}>
      <Text style={styles.formLabel}>Title</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="Notification title"
        placeholderTextColor={Colors.textMuted}
      />
      <Text style={styles.formLabel}>Message</Text>
      <TextInput
        style={[styles.input, styles.inputMulti]}
        value={body}
        onChangeText={setBody}
        multiline
        numberOfLines={3}
        placeholder="Notification message"
        placeholderTextColor={Colors.textMuted}
        textAlignVertical="top"
      />
      <Text style={styles.formLabel}>Send to</Text>
      <View style={styles.rolesRow}>
        {ROLES.map((r) => (
          <TouchableOpacity
            key={r}
            style={[styles.rolePill, targetRole === r && styles.rolePillActive]}
            onPress={() => setTargetRole(r)}>
            <Text style={[styles.rolePillText, targetRole === r && styles.rolePillTextActive]}>
              {r}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity
        style={[styles.sendBtn, loading && styles.disabled]}
        onPress={handleSend}
        disabled={loading}>
        {loading ? (
          <ActivityIndicator color={Colors.white} />
        ) : (
          <Text style={styles.sendBtnText}>Send</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  sendToggle: {
    margin: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  sendToggleText: { color: Colors.white, fontWeight: '700', fontSize: FontSize.md },
  sendForm: {
    margin: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    elevation: 2,
  },
  formLabel: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text, marginBottom: Spacing.xs },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.text,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.md,
  },
  inputMulti: { minHeight: 80 },
  rolesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, marginBottom: Spacing.md },
  rolePill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  rolePillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  rolePillText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  rolePillTextActive: { color: Colors.white, fontWeight: '600' },
  sendBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  disabled: { opacity: 0.6 },
  sendBtnText: { color: Colors.white, fontWeight: '700', fontSize: FontSize.md },
  list: { padding: Spacing.md, paddingBottom: Spacing.xl },
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    padding: Spacing.md,
    elevation: 1,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  title: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  body: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20, marginBottom: Spacing.sm },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { fontSize: FontSize.xs, color: Colors.textMuted },
});
