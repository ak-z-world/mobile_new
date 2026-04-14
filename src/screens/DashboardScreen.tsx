import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Platform, StatusBar, ActivityIndicator, RefreshControl,
} from 'react-native';
import { supabase, apiFetch } from '../lib/supabase';
import { C } from '../theme/colors';
import Sidebar from '../components/Sidebar';
import ScreenHeader from '../components/ScreenHeader';
import { Card, SectionLabel } from '../components/ui';

interface Props { navigation: any; }

export default function DashboardScreen({ navigation }: Props) {
  const [sidebar,   setSidebar]   = useState(false);
  const [user,      setUser]      = useState<any>(null);
  const [usage,     setUsage]     = useState<any>(null);
  const [history,   setHistory]   = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [refreshing,setRefreshing]= useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { navigation.replace('Login'); return; }
    setUser(session.user);
    try {
      const [usageRes, histRes] = await Promise.all([
        apiFetch('/api/usage'),
        supabase.from('generations')
          .select('id,niche,platform,creator_type,chosen_topic,chosen_hook,generated_at')
          .order('generated_at', { ascending: false }).limit(20),
      ]);
      const uJson = await usageRes.json();
      if (uJson.success) setUsage(uJson.usage);
      if (!histRes.error) setHistory(histRes.data || []);
    } catch {}
    setLoading(false); setRefreshing(false);
  }

  const plan    = usage?.plan || 'free';
  const usagePct = plan === 'free' && usage?.limit ? Math.min(100, ((usage.used || 0) / usage.limit) * 100) : 100;

  if (loading) return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: C.white }}>
      <ActivityIndicator size="large" color={C.black} />
    </View>
  );

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      <Sidebar visible={sidebar} onClose={() => setSidebar(false)} activeScreen="Dashboard" onNavigate={screen => navigation.navigate(screen)} user={user} usage={usage} />

      <ScreenHeader title="Dashboard" onMenuPress={() => setSidebar(true)}
        right={
          <TouchableOpacity style={s.genBtn} onPress={() => navigation.navigate('Generate')} activeOpacity={0.85}>
            <Text style={s.genBtnTxt}>+ New</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView style={s.scroll} contentContainerStyle={s.pad} showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}>

        {/* Page greeting */}
        <View style={s.greeting}>
          <Text style={s.greetingHi}>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'} 👋</Text>
          <Text style={s.greetingName} numberOfLines={1}>{user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Creator'}</Text>
        </View>

        {/* Stats grid */}
        <View style={s.statsGrid}>
          <TouchableOpacity style={[s.statCard, plan !== 'free' && { borderColor: C.gold + '60', backgroundColor: C.goldLight }]} onPress={() => navigation.navigate('Plans')} activeOpacity={0.85}>
            <Text style={s.statIcon}>{plan === 'free' ? '○' : '●'}</Text>
            <Text style={[s.statVal, plan !== 'free' && { color: C.goldText }]}>{plan.charAt(0).toUpperCase() + plan.slice(1)}</Text>
            <Text style={s.statLbl}>Current Plan</Text>
          </TouchableOpacity>
          <View style={s.statCard}>
            <Text style={s.statIcon}>📊</Text>
            <Text style={s.statVal}>{usage?.used || 0}</Text>
            <Text style={s.statLbl}>Used This Month</Text>
          </View>
          <View style={[s.statCard, (usage?.remaining ?? 1) === 0 && plan === 'free' && { borderColor: C.redBorder, backgroundColor: C.redLight }]}>
            <Text style={s.statIcon}>⚡</Text>
            <Text style={[s.statVal, (usage?.remaining ?? 1) === 0 && plan === 'free' && { color: C.red }]}>
              {plan === 'free' ? `${usage?.remaining ?? 0}` : '∞'}
            </Text>
            <Text style={s.statLbl}>Remaining</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statIcon}>◈</Text>
            <Text style={s.statVal}>{history.length}</Text>
            <Text style={s.statLbl}>All Time</Text>
          </View>
        </View>

        {/* Usage bar */}
        {plan === 'free' && (
          <Card style={{ marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: C.g700 }}>Monthly Usage</Text>
              <Text style={{ fontSize: 12, color: C.g500, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>{usage?.used || 0} / {usage?.limit}</Text>
            </View>
            <View style={{ height: 6, backgroundColor: C.g150, borderRadius: 3, overflow: 'hidden' }}>
              <View style={{ height: '100%', backgroundColor: usagePct >= 100 ? C.red : usagePct >= 66 ? C.gold : C.black, borderRadius: 3, width: `${usagePct}%` }} />
            </View>
            {usage?.reset_date && (
              <Text style={{ fontSize: 11, color: C.g400, marginTop: 8 }}>
                Resets {new Date(usage.reset_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </Text>
            )}
          </Card>
        )}

        {/* Upgrade banner */}
        {plan === 'free' && (usage?.remaining ?? 1) === 0 && (
          <TouchableOpacity style={s.upgradeBanner} onPress={() => navigation.navigate('Plans')} activeOpacity={0.88}>
            <View style={{ flex: 1 }}>
              <Text style={s.upgradeBannerTitle}>Monthly limit reached.</Text>
              <Text style={s.upgradeBannerSub}>Upgrade to Creator Pro for unlimited generations and all 8 AI agents.</Text>
            </View>
            <View style={s.upgradeBannerBtn}>
              <Text style={s.upgradeBannerBtnTxt}>Upgrade →</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Quick actions */}
        <SectionLabel>Quick Actions</SectionLabel>
        <View style={s.quickRow}>
          {[
            { icon: '⚡', label: 'Generate',  screen: 'Generate', color: C.black  },
            { icon: '🤖', label: 'Agents',    screen: 'Agents',   color: C.blue   },
            { icon: '💎', label: 'Plans',      screen: 'Plans',    color: C.gold   },
            { icon: '🎁', label: 'Gift',       screen: 'Gift',     color: C.green  },
          ].map(q => (
            <TouchableOpacity key={q.label} style={[s.quickCard, { borderColor: q.color + '25' }]} onPress={() => navigation.navigate(q.screen)} activeOpacity={0.8}>
              <Text style={{ fontSize: 22, marginBottom: 6 }}>{q.icon}</Text>
              <Text style={[s.quickLabel, { color: q.color }]}>{q.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* History */}
        <SectionLabel>Recent Generations</SectionLabel>
        {history.length === 0 ? (
          <Card style={s.emptyCard}>
            <Text style={{ fontSize: 40, textAlign: 'center', marginBottom: 12, opacity: 0.25 }}>◈</Text>
            <Text style={{ fontSize: 17, fontWeight: '700', color: C.black, textAlign: 'center', marginBottom: 6 }}>No generations yet</Text>
            <Text style={{ fontSize: 13, color: C.g500, textAlign: 'center', lineHeight: 19, marginBottom: 20 }}>Your content packs will appear here after your first generation.</Text>
            <TouchableOpacity style={{ backgroundColor: C.black, borderRadius: 12, paddingVertical: 13, paddingHorizontal: 24, alignSelf: 'center' }} onPress={() => navigation.navigate('Generate')}>
              <Text style={{ color: C.white, fontSize: 14, fontWeight: '700' }}>Generate first pack →</Text>
            </TouchableOpacity>
          </Card>
        ) : (
          <Card padded={false}>
            {history.map((gen, i) => (
              <View key={gen.id} style={[s.histRow, i === history.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={{ flex: 1, marginRight: 12 }}>
                  <Text style={s.histTopic} numberOfLines={1}>{gen.chosen_topic || gen.niche}</Text>
                  {gen.chosen_hook && <Text style={s.histHook} numberOfLines={1}>"{gen.chosen_hook}"</Text>}
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <View style={s.platformChip}><Text style={s.platformChipTxt} numberOfLines={1}>{gen.platform}</Text></View>
                  <Text style={s.dateTxt}>{new Date(gen.generated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</Text>
                </View>
              </View>
            ))}
          </Card>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root:  { flex: 1, backgroundColor: C.bg },
  scroll:{ flex: 1 },
  pad:   { padding: 16, paddingBottom: 40, gap: 14 },

  genBtn:    { backgroundColor: C.black, borderRadius: 9, paddingVertical: 7, paddingHorizontal: 13 },
  genBtnTxt: { color: C.white, fontSize: 12, fontWeight: '700' },

  greeting:     { paddingVertical: 8 },
  greetingHi:   { fontSize: 13, color: C.g500, marginBottom: 3 },
  greetingName: { fontSize: 26, fontWeight: '800', color: C.black, letterSpacing: -0.6 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard:  { flex: 1, minWidth: '44%', backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.g200, padding: 16, alignItems: 'flex-start', gap: 4 },
  statIcon:  { fontSize: 18, marginBottom: 4 },
  statVal:   { fontSize: 26, fontWeight: '800', color: C.black, letterSpacing: -0.6, lineHeight: 30 },
  statLbl:   { fontSize: 11, color: C.g500, marginTop: 2 },

  upgradeBanner:    { backgroundColor: C.black, borderRadius: 14, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 16 },
  upgradeBannerTitle:{ fontSize: 15, fontWeight: '700', color: C.white, marginBottom: 4, letterSpacing: -0.3 },
  upgradeBannerSub: { fontSize: 12, color: 'rgba(255,255,255,0.5)', lineHeight: 17 },
  upgradeBannerBtn: { backgroundColor: C.gold, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 14 },
  upgradeBannerBtnTxt:{ fontSize: 12, fontWeight: '700', color: C.black },

  quickRow: { flexDirection: 'row', gap: 10 },
  quickCard:{ flex: 1, backgroundColor: C.white, borderRadius: 14, borderWidth: 1.5, padding: 16, alignItems: 'center' },
  quickLabel:{ fontSize: 11, fontWeight: '700', letterSpacing: -0.1 },

  emptyCard: { padding: 32 },
  histRow:   { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: C.g100 },
  histTopic: { fontSize: 13, fontWeight: '600', color: C.black, marginBottom: 3 },
  histHook:  { fontSize: 12, color: C.g500, fontStyle: 'italic' },
  platformChip:   { backgroundColor: C.g100, borderRadius: 6, paddingVertical: 3, paddingHorizontal: 8, borderWidth: 1, borderColor: C.g200 },
  platformChipTxt:{ fontSize: 10, fontWeight: '600', color: C.g600, maxWidth: 80 },
  dateTxt:   { fontSize: 10, color: C.g400, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
});