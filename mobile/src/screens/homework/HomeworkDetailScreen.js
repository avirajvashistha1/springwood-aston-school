import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { homeworkApi } from '../../services/api';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorView from '../../components/common/ErrorView';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';

export default function HomeworkDetailScreen({ route }) {
  const { homeworkId } = route.params;
  const { user } = useAuthStore();
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['homework', homeworkId],
    queryFn: () => homeworkApi.detail(homeworkId).then((r) => r.data),
  });

  if (isLoading) return <LoadingScreen />;
  if (isError) return <ErrorView onRetry={refetch} />;

  const isStudent = user?.role === 'student';
  const due = new Date(data.due_date);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await homeworkApi.submit(homeworkId, { note });
      setSubmitted(true);
      Alert.alert('Submitted', 'Your homework has been submitted successfully.');
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to submit. Please try again.';
      Alert.alert('Error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.subjectBanner}>
        <Text style={styles.subject}>{data.subject}</Text>
        <Text style={styles.classBadge}>{data.class_group_name || ''}</Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.title}>{data.title}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>📅 Due: {format(due, 'd MMMM yyyy')}</Text>
          <Text style={styles.meta}>👩‍🏫 Set by: {data.posted_by_name || 'Teacher'}</Text>
        </View>
        <View style={styles.divider} />
        <Text style={styles.descLabel}>Description</Text>
        <Text style={styles.desc}>{data.description}</Text>

        {data.attachment_url ? (
          <TouchableOpacity
            style={styles.attachBtn}
            onPress={() => Linking.openURL(data.attachment_url)}>
            <Text style={styles.attachText}>📎 View Attachment</Text>
          </TouchableOpacity>
        ) : null}

        {/* Submission area for students */}
        {isStudent && !submitted && (
          <View style={styles.submitSection}>
            <Text style={styles.submitLabel}>Submit Your Work (Optional Note)</Text>
            <TextInput
              style={styles.noteInput}
              value={note}
              onChangeText={setNote}
              multiline
              numberOfLines={4}
              placeholder="Add a note to your submission…"
              placeholderTextColor={Colors.textMuted}
            />
            <TouchableOpacity
              style={[styles.submitBtn, submitting && styles.disabled]}
              onPress={handleSubmit}
              disabled={submitting}>
              {submitting ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text style={styles.submitBtnText}>Mark as Submitted</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {submitted && (
          <View style={styles.successBox}>
            <Text style={styles.successText}>✅ Homework submitted!</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: Spacing.xl },
  subjectBanner: {
    backgroundColor: Colors.primary,
    padding: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subject: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.white },
  classBadge: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.sm },
  body: { padding: Spacing.md },
  title: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  metaRow: { gap: Spacing.xs },
  meta: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: 2 },
  divider: { height: 1, backgroundColor: Colors.divider, marginVertical: Spacing.md },
  descLabel: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text, marginBottom: Spacing.xs },
  desc: { fontSize: FontSize.md, color: Colors.text, lineHeight: 24 },
  attachBtn: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  attachText: { color: Colors.primary, fontWeight: '600' },
  submitSection: { marginTop: Spacing.lg },
  submitLabel: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },
  noteInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.text,
    backgroundColor: Colors.surface,
    textAlignVertical: 'top',
    marginBottom: Spacing.md,
    minHeight: 100,
  },
  submitBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  disabled: { opacity: 0.6 },
  submitBtnText: { color: Colors.white, fontSize: FontSize.md, fontWeight: '700' },
  successBox: {
    marginTop: Spacing.lg,
    backgroundColor: '#e8f5e9',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.success,
  },
  successText: { color: Colors.success, fontWeight: '600' },
});
