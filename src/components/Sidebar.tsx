import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Platform, Dimensions, Modal, Animated,
} from 'react-native';
import { C } from '../theme/colors';

const { width: W } = Dimensions.get('window');
export const DRAWER_W = Math.min(300, W * 0.8);

const NAV_ITEMS = [
  { id: 'Generate',   icon: '⚡', label: 'Generate',      group: 'main' },
  { id: 'Dashboard',  icon: '◈',  label: 'Dashboard',     group: 'main' },
  { id: 'Agents',     icon: '🤖', label: 'AI Agents',     group: 'main' },
  { id: 'separator1', icon: '',   label: '',               group: 'sep'  },
  { id: 'Plans',      icon: '💎', label: 'Plans & Billing',group: 'tools' },
  { id: 'Gift',       icon: '🎁', label: 'Gift Studio AI', group: 'tools' },
  { id: 'Settings',   icon: '⚙',  label: 'Settings',      group: 'tools' },
  { id: 'Profile',    icon: '👤', label: 'Profile',        group: 'tools' },
];

interface Props {
  visible:    boolean;
  onClose:    () => void;
  activeScreen: string;
  onNavigate: (screen: string) => void;
  user:       any;
  usage:      any;
}

export default function Sidebar({ visible, onClose, activeScreen, onNavigate, user, usage }: Props) {
  const plan = usage?.plan || 'free';
  const planLabel = plan === 'free'
    ? `Free · ${usage?.remaining ?? 0}/${usage?.limit ?? 3} remaining`
    : `${plan.charAt(0).toUpperCase() + plan.slice(1)} · Unlimited`;

  function go(screen: string) {
    onNavigate(screen);
    onClose();
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={s.overlay}>
        {/* Tap outside to close */}
        <TouchableOpacity style={s.backdrop} onPress={onClose} activeOpacity={1} />

        {/* Drawer panel */}
        <View style={s.drawer}>
          {/* Header */}
          <View style={s.header}>
            <View style={s.logoRow}>
              <View style={s.logoMark}>
                <Text style={s.logoMarkTxt}>S</Text>
              </View>
              <View>
                <Text style={s.logoName}>Studio AI</Text>
                <Text style={s.logoTagline}>Content Operating System</Text>
              </View>
            </View>
          </View>

          {/* User card */}
          {user && (
            <TouchableOpacity style={s.userCard} onPress={() => go('Profile')} activeOpacity={0.8}>
              <View style={s.avatar}>
                <Text style={s.avatarTxt}>
                  {(user.user_metadata?.full_name || user.email || 'U')[0].toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.userName} numberOfLines={1}>
                  {user.user_metadata?.full_name || 'Creator'}
                </Text>
                <Text style={s.userEmail} numberOfLines={1}>{user.email}</Text>
              </View>
              <Text style={s.userChevron}>›</Text>
            </TouchableOpacity>
          )}

          {/* Plan badge */}
          <TouchableOpacity style={s.planBadge} onPress={() => go('Plans')} activeOpacity={0.85}>
            <Text style={s.planDot}>{plan === 'free' ? '○' : '●'}</Text>
            <Text style={s.planLabel}>{planLabel}</Text>
            {plan === 'free' && <Text style={s.planUpgrade}>Upgrade</Text>}
          </TouchableOpacity>

          {/* Nav items */}
          <ScrollView style={s.nav} showsVerticalScrollIndicator={false}>
            {NAV_ITEMS.map((item) => {
              if (item.group === 'sep') {
                return <View key={item.id} style={s.sep} />;
              }
              const active = activeScreen === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[s.navItem, active && s.navItemActive]}
                  onPress={() => go(item.id)}
                  activeOpacity={0.75}
                >
                  <Text style={[s.navIcon, active && s.navIconActive]}>{item.icon}</Text>
                  <Text style={[s.navLabel, active && s.navLabelActive]}>{item.label}</Text>
                  {active && <View style={s.navActiveDot} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Footer */}
          <View style={s.footer}>
            <TouchableOpacity style={s.footerNewBtn} onPress={() => go('Generate')} activeOpacity={0.85}>
              <Text style={s.footerNewTxt}>⚡  New Generation</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  backdrop: { flex: 1 },
  drawer: {
    width: DRAWER_W,
    backgroundColor: C.sidebarBg,
    paddingTop: Platform.OS === 'ios' ? 56 : 24,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    flexDirection: 'column',
  },

  // Header
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.07)',
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoMark: {
    width: 38, height: 38,
    backgroundColor: C.white,
    borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
  },
  logoMarkTxt: { fontSize: 18, fontWeight: '800', color: C.black },
  logoName:    { fontSize: 16, fontWeight: '700', color: C.white, letterSpacing: -0.3 },
  logoTagline: { fontSize: 10, color: 'rgba(255,255,255,0.35)', marginTop: 1 },

  // User
  userCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    marginHorizontal: 12, marginTop: 16, marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  avatar: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarTxt:  { fontSize: 16, fontWeight: '700', color: C.white },
  userName:   { fontSize: 14, fontWeight: '600', color: C.white },
  userEmail:  { fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 1 },
  userChevron:{ fontSize: 18, color: 'rgba(255,255,255,0.25)' },

  // Plan badge
  planBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: 12, marginBottom: 16,
    backgroundColor: C.gold + '18',
    borderRadius: 10, padding: 11,
    borderWidth: 1, borderColor: C.gold + '30',
  },
  planDot:    { fontSize: 10, color: C.gold },
  planLabel:  { flex: 1, fontSize: 12, color: C.gold + 'CC', fontWeight: '600' },
  planUpgrade:{ fontSize: 11, fontWeight: '700', color: C.gold, borderWidth: 1, borderColor: C.gold + '50', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },

  // Nav
  nav: { flex: 1, paddingHorizontal: 10, paddingTop: 4 },
  sep: { height: 1, backgroundColor: 'rgba(255,255,255,0.07)', marginVertical: 8, marginHorizontal: 10 },
  navItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, paddingHorizontal: 14,
    borderRadius: 12, marginBottom: 2,
  },
  navItemActive: { backgroundColor: 'rgba(255,255,255,0.10)' },
  navIcon:       { fontSize: 16, width: 22, textAlign: 'center', color: 'rgba(255,255,255,0.45)' },
  navIconActive: { color: C.white },
  navLabel:      { flex: 1, fontSize: 14, fontWeight: '500', color: 'rgba(255,255,255,0.55)', letterSpacing: -0.2 },
  navLabelActive:{ color: C.white, fontWeight: '600' },
  navActiveDot:  { width: 6, height: 6, borderRadius: 3, backgroundColor: C.white },

  // Footer
  footer: { paddingHorizontal: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.07)' },
  footerNewBtn: {
    backgroundColor: C.white, borderRadius: 12,
    paddingVertical: 13, alignItems: 'center',
  },
  footerNewTxt: { fontSize: 14, fontWeight: '700', color: C.black, letterSpacing: -0.3 },
});