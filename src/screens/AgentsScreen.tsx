import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  ActivityIndicator, StatusBar, Modal, Platform, KeyboardAvoidingView,
} from 'react-native';
import { supabase, apiFetch } from '../lib/supabase';
import { C } from '../theme/colors';
import Sidebar from '../components/Sidebar';
import ScreenHeader from '../components/ScreenHeader';
import { Field, Select, Card, SectionLabel } from '../components/ui';

const PLATFORMS     = ['YouTube', 'Instagram Reels', 'TikTok', 'Podcast', 'Blog', 'YouTube Shorts'];
const LANGUAGES     = ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Marathi', 'Bengali', 'Gujarati', 'Malayalam', 'Punjabi'];
const TONES         = ['Educational', 'Conversational', 'Motivational', 'Entertaining', 'Authoritative', 'Storytelling'];
const LOC_LANGS     = ['Hindi', 'Tamil', 'Telugu', 'Kannada', 'Marathi', 'Bengali', 'Gujarati', 'Malayalam', 'Punjabi', 'Spanish', 'French', 'Portuguese', 'Arabic', 'Indonesian', 'Japanese', 'Korean'];

const GROUPS = [
  {
    tier: 'pro', label: 'Pro Agents', color: C.blue, planLabel: 'Pro',
    agents: [
      { id: 'trend-spy',      icon: '📡', name: 'Trend Spy',      desc: '48-hour trend brief for your niche right now.',
        fields: [{ key: 'niche', label: 'Niche', type: 'text', required: true, placeholder: 'e.g. personal finance india' },
                 { key: 'platform', label: 'Platform', type: 'select', options: PLATFORMS },
                 { key: 'language', label: 'Language', type: 'select', options: LANGUAGES }] },
      { id: 'title-battle',   icon: '🥊', name: 'Title Battle',   desc: '10 title variants scored by CTR psychology.',
        fields: [{ key: 'topic', label: 'Video Topic', type: 'text', required: true, placeholder: 'e.g. How to invest in index funds' },
                 { key: 'niche', label: 'Niche', type: 'text', required: true, placeholder: 'e.g. personal finance' },
                 { key: 'platform', label: 'Platform', type: 'select', options: PLATFORMS },
                 { key: 'currentTitle', label: 'Current Title (optional)', type: 'text', placeholder: 'Paste your existing title to beat' }] },
      { id: 'thumbnail-brain',icon: '🖼️', name: 'Thumbnail Brain',desc: 'Full designer-ready thumbnail brief.',
        fields: [{ key: 'topic', label: 'Topic', type: 'text', required: true, placeholder: 'e.g. passive income ideas 2025' },
                 { key: 'niche', label: 'Niche', type: 'text', required: true, placeholder: 'e.g. personal finance' },
                 { key: 'platform', label: 'Platform', type: 'select', options: PLATFORMS },
                 { key: 'chosenHook', label: 'Hook (optional)', type: 'text', placeholder: 'Your opening hook' }] },
      { id: 'hook-upgrader',  icon: '⚡', name: 'Hook Upgrader',  desc: '5 powerful rewrites with psychology explained.',
        fields: [{ key: 'weakHook', label: 'Weak Hook to Upgrade', type: 'textarea', required: true, placeholder: 'Paste your weak opening hook here...' },
                 { key: 'niche', label: 'Niche', type: 'text', required: true, placeholder: 'e.g. fitness' },
                 { key: 'platform', label: 'Platform', type: 'select', options: PLATFORMS },
                 { key: 'tone', label: 'Tone', type: 'select', options: TONES }] },
      { id: 'comment-reply',  icon: '💬', name: 'Comment Reply',  desc: 'Algorithm-optimised replies to your comments.',
        fields: [{ key: 'comments', label: 'Comments (one per line)', type: 'textarea', required: true, placeholder: 'Paste comments here, one per line...' },
                 { key: 'niche', label: 'Niche', type: 'text', required: true, placeholder: 'e.g. cooking' },
                 { key: 'platform', label: 'Platform', type: 'select', options: PLATFORMS }] },
    ],
  },
  {
    tier: 'studio', label: 'Studio Agents', color: C.green, planLabel: 'Studio',
    agents: [
      { id: 'competitor-autopsy', icon: '🔬', name: 'Competitor Autopsy', desc: 'Dissect any channel — hook patterns & content gaps.',
        fields: [{ key: 'channelName', label: 'Channel / Creator Name', type: 'text', required: true, placeholder: 'e.g. Akshat Shrivastava' },
                 { key: 'niche', label: 'Niche', type: 'text', required: true, placeholder: 'e.g. personal finance india' },
                 { key: 'platform', label: 'Platform', type: 'select', options: PLATFORMS },
                 { key: 'subscriberCount', label: 'Approx. Subscribers', type: 'text', placeholder: 'e.g. 1.2M' }] },
      { id: 'viral-decoder',      icon: '🔄', name: 'Viral Decoder',      desc: 'Reverse-engineer why any video went viral.',
        fields: [{ key: 'videoTitle', label: 'Viral Video Title', type: 'text', required: true, placeholder: 'Paste the exact viral video title' },
                 { key: 'niche', label: 'Niche', type: 'text', required: true, placeholder: 'e.g. finance' },
                 { key: 'platform', label: 'Platform', type: 'select', options: PLATFORMS },
                 { key: 'viewCount', label: 'View Count (optional)', type: 'text', placeholder: 'e.g. 2.4M views' }] },
      { id: 'channel-strategy',   icon: '📊', name: 'Channel Strategy',   desc: '90-day content roadmap for your channel.',
        fields: [{ key: 'niche', label: 'Niche', type: 'text', required: true, placeholder: 'e.g. AI tools for students' },
                 { key: 'platform', label: 'Platform', type: 'select', options: PLATFORMS },
                 { key: 'currentSubscribers', label: 'Current Subscribers', type: 'text', placeholder: 'e.g. 0 or 850' },
                 { key: 'monetisationGoal', label: 'Monetisation Goal', type: 'textarea', placeholder: 'e.g. reach ₹50k/month via affiliates within 6 months' },
                 { key: 'biggestChallenge', label: 'Biggest Challenge', type: 'textarea', placeholder: 'e.g. topic consistency and low views' }] },
      { id: 'monetisation-coach', icon: '💰', name: 'Monetisation Coach', desc: 'CPM map, affiliates & ready-to-send pitch email.',
        fields: [{ key: 'niche', label: 'Niche', type: 'text', required: true, placeholder: 'e.g. fitness india' },
                 { key: 'platform', label: 'Platform', type: 'select', options: PLATFORMS },
                 { key: 'subscriberCount', label: 'Subscribers', type: 'text', placeholder: 'e.g. 3500' },
                 { key: 'averageViews', label: 'Average Views', type: 'text', placeholder: 'e.g. 600' },
                 { key: 'location', label: 'Location', type: 'text', placeholder: 'India' }] },
      { id: 'script-localiser',   icon: '🌏', name: 'Script Localiser',   desc: 'Culturally adapt your English script to regional languages.',
        fields: [{ key: 'originalScript', label: 'Original Script (min 50 chars)', type: 'textarea', required: true, placeholder: 'Paste your full English script here...' },
                 { key: 'targetLanguage', label: 'Target Language', type: 'select', options: LOC_LANGS },
                 { key: 'niche', label: 'Niche', type: 'text', required: true, placeholder: 'e.g. finance' },
                 { key: 'platform', label: 'Platform', type: 'select', options: PLATFORMS }] },
    ],
  },
];

const AGENT_MAP: Record<string, any> = {};
GROUPS.forEach(g => g.agents.forEach(a => { AGENT_MAP[a.id] = { ...a, tier: g.tier, tierColor: g.color }; }));

interface Props { navigation: any; }

export default function AgentsScreen({ navigation }: Props) {
  const [sidebar,    setSidebar]    = useState(false);
  const [agentDrawer,setAgentDrawer]= useState(false);
  const [user,       setUser]       = useState<any>(null);
  const [usage,      setUsage]      = useState<any>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [values,     setValues]     = useState<Record<string, string>>({});
  const [running,    setRunning]    = useState(false);
  const [elapsed,    setElapsed]    = useState(0);
  const [result,     setResult]     = useState<any>(null);
  const [error,      setError]      = useState('');
  const timerRef = useRef<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) { navigation.replace('Login'); return; }
      setUser(session.user);
      try {
        const r = await apiFetch('/api/usage');
        const j = await r.json();
        if (j.success) setUsage(j.usage);
      } catch {}
    });
  }, []);

  const plan    = usage?.plan || 'free';
  const planRank= { free: 0, pro: 1, studio: 2 }[plan] ?? 0;
  const agent   = selectedId ? AGENT_MAP[selectedId] : null;
  const tierRank= agent?.tier === 'studio' ? 2 : 1;
  const locked  = agent ? planRank < tierRank : false;

  function setVal(k: string, v: string) { setValues(p => ({ ...p, [k]: v })); }

  async function handleRun() {
    if (!selectedId || !agent) return;
    setError(''); setResult(null); setRunning(true); setElapsed(0);
    const t0 = Date.now();
    timerRef.current = setInterval(() => setElapsed(Date.now() - t0), 100);
    try {
      const res  = await apiFetch(`/api/agents/${selectedId}`, { method: 'POST', body: JSON.stringify(values) });
      const json = await res.json();
      clearInterval(timerRef.current); setRunning(false);
      if (!res.ok || !json.success) { setError(json.error || 'Agent failed. Please try again.'); return; }
      setResult({ agentId: selectedId, data: json.data, duration: json.meta?.duration_ms });
    } catch (err: any) {
      clearInterval(timerRef.current); setRunning(false);
      setError('Network error. Check your connection.');
    }
  }

  // Agent picker drawer
  const AgentPickerDrawer = () => (
    <Modal visible={agentDrawer} animationType="slide" transparent onRequestClose={() => setAgentDrawer(false)}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: C.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: C.g150 }}>
            <Text style={{ fontSize: 17, fontWeight: '800', color: C.black, letterSpacing: -0.3 }}>Choose an Agent</Text>
            <TouchableOpacity onPress={() => setAgentDrawer(false)}>
              <Text style={{ fontSize: 22, color: C.g400 }}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
            {GROUPS.map(group => {
              const unlocked = planRank >= (group.tier === 'studio' ? 2 : 1);
              return (
                <View key={group.tier} style={{ marginBottom: 24 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: group.color, textTransform: 'uppercase', letterSpacing: 0.8 }}>{group.label}</Text>
                    {!unlocked && (
                      <View style={{ backgroundColor: C.g100, borderRadius: 5, paddingVertical: 2, paddingHorizontal: 7, borderWidth: 1, borderColor: C.g200 }}>
                        <Text style={{ fontSize: 9, fontWeight: '700', color: C.g500 }}>{group.tier.toUpperCase()}</Text>
                      </View>
                    )}
                  </View>
                  {group.agents.map(a => (
                    <TouchableOpacity
                      key={a.id}
                      style={[apd.item, selectedId === a.id && { borderColor: group.color, borderWidth: 2 }]}
                      onPress={() => { setSelectedId(a.id); setResult(null); setError(''); setAgentDrawer(false); }}
                      activeOpacity={0.8}
                    >
                      <Text style={{ fontSize: 22, width: 34 }}>{a.icon}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={[apd.name, !unlocked && { color: C.g400 }]}>{a.name}</Text>
                        <Text style={apd.desc} numberOfLines={1}>{a.desc}</Text>
                      </View>
                      {selectedId === a.id && <View style={[apd.check, { backgroundColor: group.color }]}><Text style={{ color: C.white, fontSize: 10, fontWeight: '800' }}>✓</Text></View>}
                      {!unlocked && <Text style={{ fontSize: 14 }}>🔒</Text>}
                    </TouchableOpacity>
                  ))}
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const apd = StyleSheet.create({
    item:  { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: C.g200, backgroundColor: C.white, marginBottom: 8 },
    name:  { fontSize: 14, fontWeight: '700', color: C.black, marginBottom: 3 },
    desc:  { fontSize: 12, color: C.g500 },
    check: { width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center' },
  });

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      <Sidebar visible={sidebar} onClose={() => setSidebar(false)} activeScreen="Agents" onNavigate={screen => navigation.navigate(screen)} user={user} usage={usage} />
      <AgentPickerDrawer />

      <ScreenHeader
        title="AI Agents"
        onMenuPress={() => setSidebar(true)}
        right={
          <TouchableOpacity style={s.agentPickBtn} onPress={() => setAgentDrawer(true)} activeOpacity={0.8}>
            <Text style={s.agentPickBtnTxt}>Browse</Text>
          </TouchableOpacity>
        }
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={s.scroll} contentContainerStyle={s.pad} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {!agent ? (
            // Welcome empty state
            <View style={s.welcome}>
              <Text style={s.welcomeIcon}>🤖</Text>
              <Text style={s.welcomeTitle}>Agent Hub</Text>
              <Text style={s.welcomeSub}>10 specialised AI agents for every phase of your content workflow.</Text>
              <TouchableOpacity style={s.browseBtn} onPress={() => setAgentDrawer(true)} activeOpacity={0.88}>
                <Text style={s.browseBtnTxt}>Browse Agents →</Text>
              </TouchableOpacity>
              <View style={s.quickGrid}>
                {[
                  { icon: '📡', label: 'Trend Spy',    id: 'trend-spy'          },
                  { icon: '🥊', label: 'Title Battle', id: 'title-battle'       },
                  { icon: '🔬', label: 'Competitor',   id: 'competitor-autopsy' },
                  { icon: '💰', label: 'Monetise',     id: 'monetisation-coach' },
                ].map(q => (
                  <TouchableOpacity key={q.id} style={s.quickCard} onPress={() => { setSelectedId(q.id); setResult(null); setError(''); }} activeOpacity={0.8}>
                    <Text style={{ fontSize: 24, marginBottom: 6 }}>{q.icon}</Text>
                    <Text style={s.quickLabel}>{q.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            <>
              {/* Agent header */}
              <View style={s.agentHeader}>
                <Text style={{ fontSize: 32, marginRight: 4 }}>{agent.icon}</Text>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <Text style={s.agentTitle}>{agent.name}</Text>
                    <View style={{ backgroundColor: agent.tierColor + '18', borderRadius: 6, paddingVertical: 3, paddingHorizontal: 9, borderWidth: 1, borderColor: agent.tierColor + '30' }}>
                      <Text style={{ fontSize: 10, fontWeight: '700', color: agent.tierColor, textTransform: 'uppercase', letterSpacing: 0.5 }}>{agent.tier}</Text>
                    </View>
                  </View>
                  <Text style={s.agentDesc}>{agent.desc}</Text>
                </View>
                <TouchableOpacity onPress={() => setAgentDrawer(true)} style={s.changeBtn}>
                  <Text style={s.changeBtnTxt}>Change</Text>
                </TouchableOpacity>
              </View>

              {locked ? (
                <Card style={s.lockedCard}>
                  <Text style={{ fontSize: 40, textAlign: 'center', marginBottom: 14 }}>{agent.tier === 'studio' ? '🏢' : '⚡'}</Text>
                  <Text style={s.lockedTitle}>{agent.name} requires {agent.tier.charAt(0).toUpperCase() + agent.tier.slice(1)}</Text>
                  <Text style={s.lockedSub}>
                    {agent.tier === 'studio'
                      ? 'Unlock Competitor Autopsy, Viral Decoder, Channel Strategy, Monetisation Coach, and Script Localiser.'
                      : 'Unlock Trend Spy, Title Battle, Thumbnail Brain, Hook Upgrader, and Comment Reply.'}
                  </Text>
                  <TouchableOpacity style={s.upgradeBtn} onPress={() => navigation.navigate('Plans')} activeOpacity={0.88}>
                    <Text style={s.upgradeBtnTxt}>View Plans →</Text>
                  </TouchableOpacity>
                </Card>
              ) : (
                <>
                  {/* Form */}
                  {(AGENT_MAP[selectedId!]?.fields || []).map((field: any) => (
                    field.type === 'select' ? (
                      <Select key={field.key} label={field.label + (field.required ? ' *' : '')} options={field.options || []}
                        value={values[field.key] || (field.options?.[0] || '')}
                        onChange={v => setVal(field.key, v)} disabled={running} />
                    ) : (
                      <Field key={field.key} label={field.label} value={values[field.key] || ''}
                        onChange={v => setVal(field.key, v)} placeholder={field.placeholder || ''}
                        required={field.required} multiline={field.type === 'textarea'} disabled={running} />
                    )
                  ))}

                  {!!error && (
                    <View style={s.errorBox}><Text style={s.errorTxt}>⚠  {error}</Text></View>
                  )}

                  {running && (
                    <View style={s.runningCard}>
                      <ActivityIndicator size="small" color={C.black} />
                      <View style={{ flex: 1 }}>
                        <Text style={s.runningLabel}>Running {agent.name}…</Text>
                        <Text style={s.runningTime}>This takes 10–30 seconds</Text>
                      </View>
                      <Text style={s.runningElapsed}>{(elapsed / 1000).toFixed(1)}s</Text>
                    </View>
                  )}

                  <TouchableOpacity
                    style={[s.runBtn, running && { opacity: 0.4 }]}
                    onPress={handleRun} disabled={running} activeOpacity={0.88}>
                    {running
                      ? <><ActivityIndicator size="small" color={C.white} /><Text style={[s.runBtnTxt, { marginLeft: 10 }]}>Running…</Text></>
                      : <Text style={s.runBtnTxt}>Run {agent.name}  →</Text>}
                  </TouchableOpacity>

                  {/* Result */}
                  {result && result.agentId === selectedId && (
                    <View style={s.resultCard}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                          <View style={{ backgroundColor: C.greenLight, borderRadius: 7, paddingVertical: 4, paddingHorizontal: 10, borderWidth: 1, borderColor: C.greenBorder }}>
                            <Text style={{ fontSize: 11, fontWeight: '700', color: C.green }}>✓ Complete</Text>
                          </View>
                          {result.duration && <Text style={{ fontSize: 11, color: C.g400, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>{(result.duration / 1000).toFixed(1)}s</Text>}
                        </View>
                        <TouchableOpacity onPress={() => setResult(null)}>
                          <Text style={{ fontSize: 13, color: C.g500 }}>Clear ✕</Text>
                        </TouchableOpacity>
                      </View>
                      <ScrollView style={{ maxHeight: 400 }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
                        <Text style={{ fontSize: 12, color: C.g700, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', lineHeight: 18 }}>
                          {JSON.stringify(result.data, null, 2)}
                        </Text>
                      </ScrollView>
                    </View>
                  )}
                </>
              )}
            </>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  root:  { flex: 1, backgroundColor: C.bg },
  scroll:{ flex: 1 },
  pad:   { padding: 16, paddingBottom: 48, gap: 14 },

  agentPickBtn:    { backgroundColor: C.black, borderRadius: 9, paddingVertical: 7, paddingHorizontal: 13 },
  agentPickBtnTxt: { color: C.white, fontSize: 12, fontWeight: '700' },

  welcome:      { alignItems: 'center', paddingVertical: 32 },
  welcomeIcon:  { fontSize: 56, marginBottom: 16 },
  welcomeTitle: { fontSize: 24, fontWeight: '800', color: C.black, letterSpacing: -0.5, marginBottom: 8 },
  welcomeSub:   { fontSize: 14, color: C.g500, textAlign: 'center', lineHeight: 20, marginBottom: 24, maxWidth: 290 },
  browseBtn:    { backgroundColor: C.black, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 28, marginBottom: 28 },
  browseBtnTxt: { color: C.white, fontSize: 15, fontWeight: '700' },
  quickGrid:    { flexDirection: 'row', flexWrap: 'wrap', gap: 10, width: '100%' },
  quickCard:    { width: '47%', backgroundColor: C.white, borderRadius: 14, padding: 18, borderWidth: 1, borderColor: C.g200, alignItems: 'flex-start' },
  quickLabel:   { fontSize: 13, fontWeight: '700', color: C.black },

  agentHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.g200, padding: 16 },
  agentTitle:  { fontSize: 18, fontWeight: '800', color: C.black, letterSpacing: -0.4 },
  agentDesc:   { fontSize: 13, color: C.g500, lineHeight: 18, marginTop: 2 },
  changeBtn:   { backgroundColor: C.g100, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 12, borderWidth: 1, borderColor: C.g200 },
  changeBtnTxt:{ fontSize: 12, fontWeight: '600', color: C.g600 },

  lockedCard:   { padding: 32, alignItems: 'center', gap: 10 },
  lockedTitle:  { fontSize: 18, fontWeight: '800', color: C.black, textAlign: 'center', letterSpacing: -0.4 },
  lockedSub:    { fontSize: 13, color: C.g500, textAlign: 'center', lineHeight: 19, maxWidth: 290 },
  upgradeBtn:   { backgroundColor: C.black, borderRadius: 12, paddingVertical: 13, paddingHorizontal: 26 },
  upgradeBtnTxt:{ color: C.white, fontSize: 14, fontWeight: '700' },

  errorBox: { backgroundColor: C.redLight, borderRadius: 12, borderWidth: 1, borderColor: C.redBorder, padding: 13 },
  errorTxt: { color: C.red, fontSize: 13, lineHeight: 18 },

  runningCard:    { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.g200, padding: 16 },
  runningLabel:   { fontSize: 14, fontWeight: '600', color: C.black, marginBottom: 2 },
  runningTime:    { fontSize: 12, color: C.g500 },
  runningElapsed: { fontSize: 15, fontWeight: '700', color: C.black, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },

  runBtn:    { backgroundColor: C.black, borderRadius: 14, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  runBtnTxt: { color: C.white, fontSize: 15, fontWeight: '700', letterSpacing: -0.3 },

  resultCard: { backgroundColor: C.white, borderRadius: 14, borderWidth: 1.5, borderColor: C.g200, padding: 16 },
});