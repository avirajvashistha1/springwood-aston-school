import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { feesApi } from '../../services/api';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorView from '../../components/common/ErrorView';
import EmptyView from '../../components/common/EmptyView';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/colors';

const STATUS_CONFIG = {
  pending: { color: Colors.warning, label: 'Pending' },
  paid: { color: Colors.success, label: 'Paid' },
  overdue: { color: Colors.error, label: 'Overdue' },
  cancelled: { color: Colors.textMuted, label: 'Cancelled' },
};

export default function PaymentsScreen() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['fees'],
    queryFn: () => feesApi.list().then((r) => r.data.results || r.data),
  });

  if (isLoading) return <LoadingScreen />;
  if (isError) return <ErrorView onRetry={refetch} />;

  const pending = (data || []).filter((f) => f.status === 'pending' || f.status === 'overdue');
  const totalOwed = pending.reduce((s, f) => s + parseFloat(f.amount || 0), 0);

  return (
    <View style={styles.flex}>
      {/* Summary banner */}
      {pending.length > 0 && (
        <View style={styles.owedBanner}>
          <Text style={styles.owedLabel}>Amount Outstanding</Text>
          <Text style={styles.owedAmount}>£{totalOwed.toFixed(2)}</Text>
          <Text style={styles.owedSub}>{pending.length} unpaid item(s)</Text>
        </View>
      )}

      <FlatList
        data={data || []}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <FeeRow fee={item} onRefresh={refetch} />}
        ListEmptyComponent={<EmptyView message="No fee records found." />}
        contentContainerStyle={styles.list}
        onRefresh={refetch}
        refreshing={false}
      />
    </View>
  );
}

function FeeRow({ fee, onRefresh }) {
  const [loading, setLoading] = useState(false);
  const cfg = STATUS_CONFIG[fee.status] || { color: Colors.textMuted, label: fee.status };

  const handlePay = async () => {
    setLoading(true);
    try {
      const { data } = await feesApi.createIntent(fee.id);
      // In a production app, pass data.client_secret to @stripe/stripe-react-native
      Alert.alert(
        'Payment Intent Created',
        `Client secret obtained. Integrate @stripe/stripe-react-native to complete payment.\n\nAmount: £${fee.amount}`,
      );
    } catch (err) {
      Alert.alert('Error', 'Failed to initiate payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.desc} numberOfLines={2}>{fee.description}</Text>
        <View style={[styles.badge, { backgroundColor: cfg.color }]}>
          <Text style={styles.badgeText}>{cfg.label}</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.amount}>£{parseFloat(fee.amount).toFixed(2)}</Text>
        <Text style={styles.dueDate}>Due: {format(new Date(fee.due_date), 'd MMM yyyy')}</Text>
      </View>
      {(fee.status === 'pending' || fee.status === 'overdue') && (
        <TouchableOpacity
          style={[styles.payBtn, loading && styles.disabled]}
          onPress={handlePay}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color={Colors.white} size="small" />
          ) : (
            <Text style={styles.payBtnText}>Pay Now</Text>
          )}
        </TouchableOpacity>
      )}
      {fee.status === 'paid' && fee.paid_at && (
        <Text style={styles.paidAt}>
          Paid on {format(new Date(fee.paid_at), 'd MMM yyyy')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  owedBanner: {
    backgroundColor: Colors.error,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  owedLabel: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.8)' },
  owedAmount: { fontSize: FontSize.hero, fontWeight: '800', color: Colors.white },
  owedSub: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.7)' },
  list: { padding: Spacing.md, paddingBottom: Spacing.xl },
  card: {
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
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm },
  desc: { flex: 1, fontSize: FontSize.md, fontWeight: '600', color: Colors.text, marginRight: Spacing.sm },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.pill,
  },
  badgeText: { fontSize: FontSize.xs, color: Colors.white, fontWeight: '600' },
  cardBody: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amount: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text },
  dueDate: { fontSize: FontSize.sm, color: Colors.textMuted },
  payBtn: {
    marginTop: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  disabled: { opacity: 0.6 },
  payBtnText: { color: Colors.white, fontWeight: '700', fontSize: FontSize.md },
  paidAt: {
    marginTop: Spacing.sm,
    fontSize: FontSize.sm,
    color: Colors.success,
    textAlign: 'center',
  },
});
