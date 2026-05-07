import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
} from 'react-native';
import {
  DrawerContentScrollView,
  DrawerItemList,
} from '@react-navigation/drawer';
import { useAuthStore } from '../store/authStore';
import { authApi } from '../services/api';
import { Colors, Spacing, FontSize, BorderRadius } from '../constants/colors';

const ROLE_LABELS = {
  student: 'Student',
  parent: 'Parent / Guardian',
  teacher: 'Teacher',
  admin: 'Administrator',
};

export default function DrawerContent(props) {
  const { user, refreshToken, logout } = useAuthStore();

  const handleLogout = async () => {
    try {
      await authApi.logout(refreshToken);
    } catch (_) {
      // proceed even if network fails
    }
    logout();
  };

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {user?.avatar ? (
          <Image source={{ uri: user.avatar }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarInitial}>
              {user?.first_name?.[0]?.toUpperCase() || '?'}
            </Text>
          </View>
        )}
        <Text style={styles.name} numberOfLines={1}>
          {user?.first_name} {user?.last_name}
        </Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{ROLE_LABELS[user?.role] || user?.role}</Text>
        </View>
      </View>

      {/* Nav items */}
      <DrawerItemList {...props} />

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>🚪  Sign Out</Text>
      </TouchableOpacity>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingBottom: Spacing.xl },
  header: {
    backgroundColor: Colors.primary,
    padding: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  avatar: { width: 72, height: 72, borderRadius: 36, marginBottom: Spacing.sm },
  avatarPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  avatarInitial: { fontSize: 30, fontWeight: '700', color: Colors.white },
  name: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.white,
    textAlign: 'center',
  },
  roleBadge: {
    marginTop: Spacing.xs,
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.pill,
  },
  roleText: { fontSize: FontSize.xs, color: Colors.textOnAccent, fontWeight: '600' },
  logoutBtn: {
    margin: Spacing.md,
    padding: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  logoutText: { fontSize: FontSize.md, color: Colors.error, fontWeight: '600' },
});
