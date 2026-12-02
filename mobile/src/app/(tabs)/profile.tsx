import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { User as UserIcon, LogOut, ShieldCheck, Phone, MapPin, Package, LogIn, Sparkles, CheckCircle } from 'lucide-react-native';
import { useAuth } from '../../../lib/auth-context';
import { mobileDbService } from '../../../lib/db';
import { Item } from '../../../types';
import { Colors } from '@/constants/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [myItems, setMyItems] = useState<Item[]>([]);

  useEffect(() => {
    if (user) {
      mobileDbService.getUserItems(user.id).then(setMyItems);
    } else {
      setMyItems([]);
    }
  }, [user]);

  const handleSignOut = async () => {
    try {
      await signOut();
      Alert.alert('Signed Out', 'You have been signed out of Findly.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error signing out.';
      Alert.alert('Sign Out Error', msg);
    }
  };

  if (!user) {
    return (
      <View style={styles.loggedOutContainer}>
        <View style={styles.loggedOutCard}>
          <View style={styles.iconCircle}>
            <Sparkles size={32} color="#FFFFFF" />
          </View>
          <Text style={styles.loggedOutTitle}>Welcome to Findly</Text>
          <Text style={styles.loggedOutSubtitle}>
            Sign in to report lost or found items, chat with community members, and track your active reports.
          </Text>

          <TouchableOpacity style={styles.loginActionBtn} onPress={() => router.push('/auth')}>
            <LogIn size={20} color="#FFFFFF" />
            <Text style={styles.loginActionBtnText}>Sign In / Register</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarCircle}>
          {user.avatarUrl ? (
            <Image source={{ uri: user.avatarUrl }} style={styles.avatarImage} />
          ) : (
            <UserIcon size={36} color="#FFFFFF" />
          )}
        </View>

        <Text style={styles.userName}>{user.name}</Text>
        <Text style={styles.userEmail}>{user.email || 'Connected Member'}</Text>

        <View style={styles.badgeContainer}>
          <ShieldCheck size={14} color={Colors.primary} />
          <Text style={styles.badgeText}>{user.memberSince || 'Verified Member'}</Text>
        </View>
      </View>

      {/* Stats Overview */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{myItems.filter(i => (i.type || i.status) === 'lost').length}</Text>
          <Text style={styles.statLabel}>Lost Reported</Text>
        </View>

        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{myItems.filter(i => (i.type || i.status) === 'found').length}</Text>
          <Text style={styles.statLabel}>Found Reported</Text>
        </View>

        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{myItems.filter(i => i.status === 'returned').length}</Text>
          <Text style={styles.statLabel}>Returned</Text>
        </View>
      </View>

      {/* User Reported Items */}
      <Text style={styles.sectionTitle}>My Activity & Reports</Text>

      {myItems.length === 0 ? (
        <View style={styles.emptyMyItems}>
          <Package size={36} color={Colors.textMuted} />
          <Text style={styles.emptyMyItemsText}>You haven't reported any items yet.</Text>
        </View>
      ) : (
        myItems.map((item) => (
          <View key={item.id} style={styles.itemRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemRowTitle}>{item.title}</Text>
              <Text style={styles.itemRowMeta}>{item.category} • {item.date}</Text>
            </View>
            <View style={[styles.statusTag, { backgroundColor: item.status === 'returned' ? '#E6F4EA' : '#FFF3E0' }]}>
              <Text style={[styles.statusTagText, { color: item.status === 'returned' ? Colors.success : Colors.secondary }]}>
                {item.status.toUpperCase()}
              </Text>
            </View>
          </View>
        ))
      )}

      {/* Account Preferences */}
      <Text style={styles.sectionTitle}>Preferences</Text>

      <View style={styles.settingCard}>
        <View style={styles.settingRow}>
          <Phone size={18} color={Colors.primary} />
          <Text style={styles.settingText}>WhatsApp Direct Link</Text>
          <CheckCircle size={16} color={Colors.success} />
        </View>

        <View style={styles.settingRow}>
          <MapPin size={18} color={Colors.primary} />
          <Text style={styles.settingText}>Geolocation Distance Sorting</Text>
          <CheckCircle size={16} color={Colors.success} />
        </View>
      </View>

      {/* Sign Out */}
      <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
        <LogOut size={18} color={Colors.danger} />
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  loggedOutContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loggedOutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    width: '100%',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  loggedOutTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  loggedOutSubtitle: {
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  loginActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    gap: 10,
  },
  loginActionBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 16,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  userEmail: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
    marginBottom: 8,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E8F3F1',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.primary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 12,
    marginBottom: 10,
  },
  emptyMyItems: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 16,
  },
  emptyMyItemsText: {
    color: Colors.textMuted,
    fontSize: 13,
    marginTop: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 8,
  },
  itemRowTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.text,
  },
  itemRowMeta: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusTagText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  settingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 20,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  settingText: {
    flex: 1,
    fontSize: 13,
    color: Colors.text,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  signOutText: {
    color: Colors.danger,
    fontSize: 14,
    fontWeight: 'bold',
  },
});
