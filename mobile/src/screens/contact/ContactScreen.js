import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { contactApi } from '../../services/api';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';

const SUBJECTS = [
  'General Enquiry',
  'Admissions',
  'Pupil Wellbeing',
  'Curriculum',
  'Finance / Fees',
  'Other',
];

export default function ContactScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSend = async () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in all required fields.');
      return;
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await contactApi.submit({ name, email, subject, message });
      setSent(true);
    } catch (_) {
      setError('Failed to send your message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <View style={styles.successContainer}>
        <Text style={styles.successIcon}>✅</Text>
        <Text style={styles.successTitle}>Message Sent!</Text>
        <Text style={styles.successSub}>
          Thank you for contacting Springwood Academy. We will be in touch shortly.
        </Text>
        <TouchableOpacity style={styles.newBtn} onPress={() => setSent(false)}>
          <Text style={styles.newBtnText}>Send Another Message</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">

        <View style={styles.infoBlock}>
          <Text style={styles.infoTitle}>Get in Touch</Text>
          <Text style={styles.infoText}>
            📍 Springwood Academy, Aston, Birmingham{'\n'}
            📞 0121 000 0000{'\n'}
            ✉️ office@springwoodacademy.org
          </Text>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>Your Name *</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Full name" placeholderTextColor={Colors.textMuted} />

        <Text style={styles.label}>Email Address *</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="your@email.com"
          placeholderTextColor={Colors.textMuted}
        />

        <Text style={styles.label}>Subject</Text>
        <View style={styles.subjectGrid}>
          {SUBJECTS.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.subjectPill, subject === s && styles.subjectPillActive]}
              onPress={() => setSubject(s)}>
              <Text style={[styles.subjectText, subject === s && styles.subjectTextActive]}>
                {s}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Message *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={message}
          onChangeText={setMessage}
          multiline
          numberOfLines={5}
          placeholder="Your message…"
          placeholderTextColor={Colors.textMuted}
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={[styles.sendBtn, loading && styles.disabled]}
          onPress={handleSend}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.sendBtnText}>Send Message</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xl },
  infoBlock: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  infoTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.white, marginBottom: Spacing.sm },
  infoText: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.85)', lineHeight: 22 },
  errorBox: {
    backgroundColor: '#ffebee',
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.error,
  },
  errorText: { color: Colors.error, fontSize: FontSize.sm },
  label: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text, marginBottom: Spacing.xs, marginTop: Spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: FontSize.md,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  textArea: { minHeight: 120 },
  subjectGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, marginBottom: Spacing.sm },
  subjectPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  subjectPillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  subjectText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  subjectTextActive: { color: Colors.white, fontWeight: '600' },
  sendBtn: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  disabled: { opacity: 0.6 },
  sendBtnText: { color: Colors.white, fontSize: FontSize.lg, fontWeight: '700' },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.background,
  },
  successIcon: { fontSize: 60, marginBottom: Spacing.md },
  successTitle: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },
  successSub: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, marginBottom: Spacing.xl },
  newBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  newBtnText: { color: Colors.white, fontWeight: '700', fontSize: FontSize.md },
});
