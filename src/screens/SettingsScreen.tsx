import React, { useState, useEffect } from 'react';
import {
  View, Text, Switch, StyleSheet, ScrollView,
  StatusBar, Alert, Linking, Platform,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { C } from '../theme/colors';
import Sidebar from '../components/Sidebar';
import ScreenHeader from '../components/ScreenHeader';
import { Card, SectionLabel, ListRow } from '../components/ui';

interface Props { navigation: any; }

export default function SettingsScreen({ navigation }: Props) {
  const [sidebar,       setSidebar]       = useState(false);
  const [user,          setUser]          = useState<any>(null);
  const [usage,         setUsage]         = useState<any>(null);
  const [notifPipeline, setNotifPipeline] = useState(true);
  const [notifTips,     setNotifTips]     = useState(false);
  const [notifStreak,   setNotifStreak]   = useState(true);
  const [haptics,       setHaptics]       = useState(true);
  const [autoSave,      setAutoSave]      = useState(true);
  const [compactMode,   setCompactMode]   = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { navigation.replace('Login'); return; }
      setUser(session.user);
    });
  }, []);

  async function handleDeleteAccount() {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account, all generations, and cancel any active subscription. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: async () => {
            // In production: call your API to delete the user
            await supabase.auth.signOut();
            navigation.replace('Login');
          },
        },
      ]
    );
  }

  function ToggleRow({ icon, label, value, onChange, desc }: { icon: string; label: string; value: boolean; onChange: (v: boolean) => void; desc?: string }) {
    return (
      <View style={tr.row}>
        <View style={tr.iconWrap}><Text style={{ fontSize: 16 }}>{icon}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={tr.label}>{label}</Text>
          {desc && <Text style={tr.desc}>{desc}</Text>}
        </View>
        <Switch
          value={value}
          onValueChange={onChange}
          trackColor={{ false: C.g200, true: C.black }}
          thumbColor={C.white}
          ios_backgroundColor={C.g200}
        />
      </View>
    );
  }

  const tr = StyleSheet.create({
    row:     { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: C.g100, backgroundColor: C.white },
    iconWrap:{ width: 32, height: 32, borderRadius: 9, backgroundColor: C.g100, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
    label:   { fontSize: 15, fontWeight: '500', color: C.black },
    desc:    { fontSize: 12, color: C.g400, marginTop: 2 },
  });

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      <Sidebar visible={sidebar} onClose={() => setSidebar(false)} activeScreen="Settings" onNavigate={screen => navigation.navigate(screen)} user={user} usage={usage} />

      <ScreenHeader title="Settings" onMenuPress={() => setSidebar(true)} />

      <ScrollView style={s.scroll} contentContainerStyle={s.pad} showsVerticalScrollIndicator={false}>

        {/* Notifications */}
        <SectionLabel>Notifications</SectionLabel>
        <Card padded={false}>
          <ToggleRow icon="⚡" label="Pipeline Completion" value={notifPipeline} onChange={setNotifPipeline} desc="Notify when your content pack is ready" />
          <ToggleRow icon="🔥" label="Streak Reminders" value={notifStreak} onChange={setNotifStreak} desc="Keep your daily generation streak alive" />
          <ToggleRow icon="💡" label="Creator Tips" value={notifTips} onChange={setNotifTips} desc="Weekly tips on growing your channel" />
        </Card>

        {/* App preferences */}
        <SectionLabel>App Preferences</SectionLabel>
        <Card padded={false}>
          <ToggleRow icon="📳" label="Haptic Feedback" value={haptics} onChange={setHaptics} />
          <ToggleRow icon="💾" label="Auto-save Results" value={autoSave} onChange={setAutoSave} desc="Save every generation to history" />
          <ToggleRow icon="⊟" label="Compact Layout" value={compactMode} onChange={setCompactMode} desc="Denser UI with smaller spacing" />
        </Card>

        {/* Account */}
        <SectionLabel>Account</SectionLabel>
        <Card padded={false}>
          <ListRow icon="👤" label="Edit Profile"       onPress={() => navigation.navigate('Profile')} />
          <ListRow icon="💎" label="Plans & Billing"    onPress={() => navigation.navigate('Plans')} />
          <ListRow icon="🎁" label="Gift Studio AI"     onPress={() => navigation.navigate('Gift')} />
          <ListRow icon="🔒" label="Change Password"    onPress={() => Linking.openURL('https://YOUR_VERCEL_APP.vercel.app/update-password')} />
        </Card>

        {/* Legal */}
        <SectionLabel>Legal & Support</SectionLabel>
        <Card padded={false}>
          <ListRow icon="📄" label="Terms of Service"    onPress={() => Linking.openURL('https://YOUR_VERCEL_APP.vercel.app/terms')} />
          <ListRow icon="🔏" label="Privacy Policy"      onPress={() => Linking.openURL('https://YOUR_VERCEL_APP.vercel.app/privacy')} />
          <ListRow icon="💬" label="Contact Support"     onPress={() => Linking.openURL('mailto:support@studioai.app')} />
          <ListRow icon="⭐" label="Rate the App"         onPress={() => {
            const storeUrl = Platform.OS === 'ios'
              ? 'itms-apps://itunes.apple.com/app/id000000000'
              : 'market://details?id=com.studioai.app';
            Linking.openURL(storeUrl);
          }} bottom={false} />
        </Card>

        {/* Danger zone */}
        <SectionLabel>Danger Zone</SectionLabel>
        <Card padded={false}>
          <ListRow icon="🗑" label="Delete Account" onPress={handleDeleteAccount} danger chevron={false} bottom={false} />
        </Card>

        {/* App version */}
        <Text style={s.version}>Studio AI · Version 1.0.0</Text>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root:    { flex: 1, backgroundColor: C.bg },
  scroll:  { flex: 1 },
  pad:     { padding: 16, paddingBottom: 48, gap: 14 },
  version: { textAlign: 'center', fontSize: 12, color: C.g400, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
});