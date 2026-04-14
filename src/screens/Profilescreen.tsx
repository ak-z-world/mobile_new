import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  StatusBar, Alert, Platform, ActivityIndicator,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { C } from '../theme/colors';
import Sidebar from '../components/Sidebar';
import ScreenHeader from '../components/ScreenHeader';
import { Card, Field, SectionLabel, PrimaryBtn, ListRow, GhostBtn } from '../components/ui';

interface Props { navigation: any; }

const CREATOR_TYPES = ['general', 'educator', 'coach', 'entertainer', 'podcaster', 'blogger'];
const PLATFORMS     = ['YouTube', 'Instagram Reels', 'TikTok', 'Podcast', 'Blog', 'YouTube Shorts'];
const LANGUAGES     = ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Marathi', 'Bengali'];

export default function ProfileScreen({ navigation }: Props) {
  const [sidebar,   setSidebar]   = useState(false);
  const [user,      setUser]      = useState<any>(null);
  const [usage,     setUsage]     = useState<any>(null);
  const [profile,   setProfile]   = useState<any>({});
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [fullName,  setFullName]  = useState('');
  const [niche,     setNiche]     = useState('');
  const [creatorType,setCreatorType] = useState('general');
  const [platform,  setPlatform]  = useState('YouTube');
  const [language,  setLanguage]  = useState('English');
  const [saved,     setSaved]     = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) { navigation.replace('Login'); return; }
      setUser(session.user);
      setFullName(session.user.user_metadata?.full_name || '');
      const { data: p } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
      if (p) {
        setProfile(p);
        setNiche(p.primary_niche || '');
        setCreatorType(p.creator_type || 'general');
        setPlatform(p.primary_platform || 'YouTube');
        setLanguage(p.primary_language || 'English');
      }
      setLoading(false);
    });
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      await supabase.auth.updateUser({ data: { full_name: fullName.trim() } });
      await supabase.from('profiles').update({
        full_name:        fullName.trim(),
        primary_niche:    niche.trim(),
        creator_type:     creatorType,
        primary_platform: platform,
        primary_language: language,
        updated_at:       new Date().toISOString(),
      }).eq('id', user.id);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {}
    setSaving(false);
  }

  async function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => { await supabase.auth.signOut(); navigation.replace('Login'); } },
    ]);
  }

  if (loading) return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: C.white }}>
      <ActivityIndicator size="large" color={C.black} />
    </View>
  );

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      <Sidebar visible={sidebar} onClose={() => setSidebar(false)} activeScreen="Profile" onNavigate={screen => navigation.navigate(screen)} user={user} usage={usage} />

      <ScreenHeader title="Profile" onMenuPress={() => setSidebar(true)} />

      <ScrollView style={s.scroll} contentContainerStyle={s.pad} showsVerticalScrollIndicator={false}>

        {/* Avatar */}
        <View style={s.avatarSection}>
          <View style={s.avatar}>
            <Text style={s.avatarTxt}>{(fullName || user?.email || 'U')[0].toUpperCase()}</Text>
          </View>
          <Text style={s.avatarName}>{fullName || 'Creator'}</Text>
          <Text style={s.avatarEmail}>{user?.email}</Text>
          <View style={s.streakBadge}>
            <Text style={s.streakTxt}>🔥 {profile.streak_count || 0}-day streak</Text>
          </View>
        </View>

        {/* Basic info */}
        <SectionLabel>Personal Info</SectionLabel>
        <Card>
          <Field label="Full Name" value={fullName} onChange={setFullName} placeholder="Your full name" />
        </Card>

        {/* Creator preferences */}
        <SectionLabel>Creator Preferences</SectionLabel>
        <Card>
          <Field label="Primary Niche" value={niche} onChange={setNiche} placeholder="e.g. personal finance for Indian millennials" hint="This personalises all agent outputs." />

          <Text style={s.selLabel}>Creator Type</Text>
          <View style={s.pillRow}>
            {CREATOR_TYPES.map(ct => (
              <TouchableOpacity key={ct} style={[s.pill, creatorType === ct && s.pillActive]} onPress={() => setCreatorType(ct)} activeOpacity={0.8}>
                <Text style={[s.pillTxt, creatorType === ct && s.pillTxtActive]}>{ct.charAt(0).toUpperCase() + ct.slice(1)}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.selLabel}>Primary Platform</Text>
          <View style={s.pillRow}>
            {PLATFORMS.map(p => (
              <TouchableOpacity key={p} style={[s.pill, platform === p && s.pillActive]} onPress={() => setPlatform(p)} activeOpacity={0.8}>
                <Text style={[s.pillTxt, platform === p && s.pillTxtActive]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.selLabel}>Primary Language</Text>
          <View style={s.pillRow}>
            {LANGUAGES.map(l => (
              <TouchableOpacity key={l} style={[s.pill, language === l && s.pillActive]} onPress={() => setLanguage(l)} activeOpacity={0.8}>
                <Text style={[s.pillTxt, language === l && s.pillTxtActive]}>{l}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Save */}
        <TouchableOpacity style={[s.saveBtn, saving && { opacity: 0.5 }]} onPress={handleSave} disabled={saving} activeOpacity={0.88}>
          {saving
            ? <ActivityIndicator color={C.white} size="small" />
            : <Text style={s.saveBtnTxt}>{saved ? '✓ Saved!' : 'Save Profile'}</Text>}
        </TouchableOpacity>

        {/* Other actions */}
        <SectionLabel>Account</SectionLabel>
        <Card padded={false}>
          <ListRow icon="💎" label="Plans & Billing" onPress={() => navigation.navigate('Plans')} />
          <ListRow icon="🎁" label="Gift Studio AI" onPress={() => navigation.navigate('Gift')} />
          <ListRow icon="⚙"  label="Settings"       onPress={() => navigation.navigate('Settings')} />
          <ListRow icon="🔴" label="Sign Out" onPress={handleSignOut} danger chevron={false} bottom={false} />
        </Card>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root:  { flex: 1, backgroundColor: C.bg },
  scroll:{ flex: 1 },
  pad:   { padding: 16, paddingBottom: 48, gap: 14 },

  avatarSection: { alignItems: 'center', paddingVertical: 24, backgroundColor: C.white, borderRadius: 16, borderWidth: 1, borderColor: C.g200 },
  avatar:    { width: 80, height: 80, borderRadius: 40, backgroundColor: C.black, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarTxt: { fontSize: 34, fontWeight: '800', color: C.white },
  avatarName:{ fontSize: 20, fontWeight: '800', color: C.black, letterSpacing: -0.4, marginBottom: 4 },
  avatarEmail:{ fontSize: 13, color: C.g500, marginBottom: 12 },
  streakBadge:{ backgroundColor: '#FFF7ED', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14, borderWidth: 1, borderColor: '#FED7AA' },
  streakTxt: { fontSize: 13, fontWeight: '700', color: '#C2410C' },

  selLabel: { fontSize: 12, fontWeight: '700', color: C.g700, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 10, marginTop: 16 },
  pillRow:  { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  pill:     { paddingVertical: 7, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1.5, borderColor: C.g200, backgroundColor: C.white },
  pillActive:{ borderColor: C.black, backgroundColor: C.black },
  pillTxt:  { fontSize: 13, fontWeight: '600', color: C.g600 },
  pillTxtActive:{ color: C.white },

  saveBtn:    { backgroundColor: C.black, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  saveBtnTxt: { color: C.white, fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
});