import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  ActivityIndicator, StatusBar, Platform,
} from 'react-native';
import { supabase, apiFetch } from '../lib/supabase';
import { C } from '../theme/colors';
import Sidebar from '../components/Sidebar';
import ScreenHeader from '../components/ScreenHeader';
import { Field, Select, PrimaryBtn, Alert } from '../components/ui';

const PLATFORMS     = ['YouTube', 'Instagram Reels', 'TikTok', 'Podcast', 'Blog', 'YouTube Shorts'];
const TONES         = ['Educational', 'Conversational', 'Motivational', 'Entertaining', 'Authoritative', 'Storytelling'];
const LANGUAGES     = ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Marathi', 'Bengali', 'Gujarati', 'Malayalam', 'Punjabi', 'Spanish', 'French'];
const CREATOR_TYPES = [
  { value: 'general',    label: 'General Creator' },
  { value: 'educator',   label: 'Educator' },
  { value: 'coach',      label: 'Coach / Mentor' },
  { value: 'entertainer',label: 'Entertainer' },
  { value: 'podcaster',  label: 'Podcaster' },
  { value: 'blogger',    label: 'Blogger / Writer' },
];

const AGENTS = [
  { id: 'research',  label: 'Research',    desc: 'Trends, angles & hooks', color: C.gold  },
  { id: 'creator',   label: 'Script',      desc: 'Full script & scenes',   color: C.blue  },
  { id: 'publisher', label: 'Distribute',  desc: 'SEO & social captions',  color: C.green },
];

type LogType = 'info' | 'success' | 'error' | 'agent' | 'system';
interface Log { t: string; msg: string; type: LogType; }

interface Props { navigation: any; route?: any; }

export default function GenerateScreen({ navigation, route }: Props) {
  const [sidebar, setSidebar]       = useState(false);
  const [user, setUser]             = useState<any>(null);
  const [usage, setUsage]           = useState<any>(null);
  const [niche, setNiche]           = useState('');
  const [platform, setPlatform]     = useState('YouTube');
  const [creatorType, setCreatorType] = useState('general');
  const [language, setLanguage]     = useState('English');
  const [tone, setTone]             = useState('Educational');
  const [creatorMode, setCreatorMode] = useState<'faceless' | 'face'>('faceless');
  const [running, setRunning]       = useState(false);
  const [agentStatus, setAgentStatus] = useState<Record<string, 'idle' | 'running' | 'done' | 'error'>>({ research: 'idle', creator: 'idle', publisher: 'idle' });
  const [logs, setLogs]             = useState<Log[]>([]);
  const [elapsed, setElapsed]       = useState(0);
  const [error, setError]           = useState('');
  const logsRef                     = useRef<ScrollView>(null);
  const timerRef                    = useRef<any>(null);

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

  function pushLog(msg: string, type: LogType = 'info') {
    const t = new Date().toLocaleTimeString('en', { hour12: false });
    setLogs(prev => [...prev, { t, msg, type }]);
    setTimeout(() => logsRef.current?.scrollToEnd({ animated: true }), 40);
  }

  async function handleGenerate() {
    if (!niche.trim() || niche.trim().length < 2) { setError('Enter your niche (minimum 2 characters).'); return; }
    if (usage && !usage.allowed) { setError('Monthly limit reached. Upgrade to continue.'); return; }
    setError(''); setRunning(true); setLogs([]);
    setAgentStatus({ research: 'running', creator: 'idle', publisher: 'idle' });
    const t0 = Date.now();
    timerRef.current = setInterval(() => setElapsed(Date.now() - t0), 100);
    pushLog('Pipeline initialised', 'system');
    pushLog('Fetching live trend signals…', 'agent');
    try {
      const res  = await apiFetch('/api/generate', { method: 'POST', body: JSON.stringify({ niche: niche.trim(), platform, creatorType, language, tone, creatorMode }) });
      const json = await res.json();
      clearInterval(timerRef.current);
      if (!res.ok || !json.success) {
        setRunning(false);
        setAgentStatus({ research: 'error', creator: 'idle', publisher: 'idle' });
        pushLog(`✕ Error: ${json.error || 'Generation failed'}`, 'error');
        setError(json.error || 'Generation failed. Please try again.');
        return;
      }
      const dur = json.meta?.agent_durations || {};
      pushLog(`✓ Research complete (${((dur.research || 0) / 1000).toFixed(1)}s)`, 'success');
      setAgentStatus({ research: 'done', creator: 'running', publisher: 'idle' });
      await new Promise(r => setTimeout(r, 200));
      pushLog('Writing word-for-word script…', 'agent');
      pushLog(`✓ Script complete — ${json.creator?.word_count || 0} words`, 'success');
      setAgentStatus({ research: 'done', creator: 'done', publisher: 'running' });
      await new Promise(r => setTimeout(r, 200));
      pushLog('Generating YouTube SEO & captions…', 'agent');
      pushLog(`✓ Distribution pack ready (${((dur.publisher || 0) / 1000).toFixed(1)}s)`, 'success');
      setAgentStatus({ research: 'done', creator: 'done', publisher: 'done' });
      pushLog(`Pipeline finished in ${((json.meta?.total_duration_ms || 0) / 1000).toFixed(1)}s`, 'system');
      setRunning(false);
      await new Promise(r => setTimeout(r, 500));
      navigation.navigate('Results', { result: json });
    } catch (err: any) {
      clearInterval(timerRef.current);
      setRunning(false);
      pushLog(`✕ Network error: ${err.message}`, 'error');
      setError('Network error. Check your connection.');
    }
  }

  const planLabel = usage?.plan === 'free'
    ? `${usage?.remaining ?? 0}/${usage?.limit ?? 3} generations left`
    : `${usage?.plan} · Unlimited`;

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />

      <Sidebar visible={sidebar} onClose={() => setSidebar(false)} activeScreen="Generate" onNavigate={screen => navigation.navigate(screen)} user={user} usage={usage} />

      <ScreenHeader
        title="Generate"
        onMenuPress={() => setSidebar(true)}
        right={
          usage && (
            <View style={s.usageChip}>
              <Text style={s.usageChipTxt} numberOfLines={1}>{planLabel}</Text>
            </View>
          )
        }
      />

      <ScrollView style={s.scroll} contentContainerStyle={s.pad} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* Pipeline cards */}
        <View style={s.pipelineRow}>
          {AGENTS.map((a) => {
            const st = agentStatus[a.id];
            return (
              <View key={a.id} style={s.agentCard}>
                <View style={[s.agentDot, st === 'running' && { backgroundColor: a.color }, st === 'done' && { backgroundColor: C.green }, st === 'error' && { backgroundColor: C.red }]} />
                {st === 'running'
                  ? <ActivityIndicator size="small" color={a.color} style={{ marginBottom: 6 }} />
                  : <Text style={[s.agentIcon, st === 'done' && { color: C.green }]}>
                      {st === 'done' ? '✓' : st === 'error' ? '✕' : '○'}
                    </Text>
                }
                <Text style={[s.agentLabel, st === 'running' && { color: a.color }, st === 'done' && { color: C.green }]}>{a.label}</Text>
                <Text style={s.agentDesc}>{a.desc}</Text>
              </View>
            );
          })}
        </View>

        {/* Terminal log */}
        <View style={s.terminal}>
          <View style={s.termBar}>
            <View style={s.termDots}>
              <View style={[s.termDot, { backgroundColor: '#FF5F57' }]} />
              <View style={[s.termDot, { backgroundColor: '#FFBD2E' }]} />
              <View style={[s.termDot, running ? { backgroundColor: '#28CA41' } : { backgroundColor: C.g300 }]} />
            </View>
            <Text style={s.termLabel}>stdout — agent pipeline</Text>
            {running && <Text style={s.termTimer}>{(elapsed / 1000).toFixed(1)}s</Text>}
          </View>
          <ScrollView ref={logsRef} style={s.termBody} nestedScrollEnabled showsVerticalScrollIndicator={false}>
            {logs.length === 0
              ? <Text style={s.termEmpty}>Waiting for pipeline…</Text>
              : logs.map((l, i) => (
                <View key={i} style={s.logLine}>
                  <Text style={s.logTs}>{l.t}</Text>
                  <Text style={[s.logMsg,
                    l.type === 'success' && { color: C.green },
                    l.type === 'error'   && { color: C.red },
                    l.type === 'agent'   && { color: C.blue },
                    l.type === 'system'  && { color: C.g500 },
                  ]}>{l.msg}</Text>
                </View>
              ))}
          </ScrollView>
        </View>

        {/* Form */}
        <View style={s.formCard}>
          <Text style={s.formH}>Content Generation</Text>
          <Text style={s.formSub}>3 AI agents. Complete content pack. Under 90 seconds.</Text>

          <Field
            label="Your Niche"
            value={niche}
            onChange={t => { setNiche(t); setError(''); }}
            placeholder="e.g. personal finance for Indian millennials…"
            required
            hint="Specific beats generic — the more precise, the stronger the output."
            disabled={running}
          />

          {/* Creator Mode */}
          <View style={{ marginBottom: 18 }}>
            <Text style={s.modeLabel}>Creator Mode</Text>
            <View style={s.modeRow}>
              <TouchableOpacity style={[s.modeBtn, creatorMode === 'faceless' && s.modeBtnActive]} onPress={() => setCreatorMode('faceless')} disabled={running} activeOpacity={0.8}>
                <Text style={[s.modeBtnTxt, creatorMode === 'faceless' && s.modeBtnTxtActive]}>🎬  Faceless</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.modeBtn, creatorMode === 'face' && s.modeBtnActive]} onPress={() => setCreatorMode('face')} disabled={running} activeOpacity={0.8}>
                <Text style={[s.modeBtnTxt, creatorMode === 'face' && s.modeBtnTxtActive]}>🎥  On Camera</Text>
              </TouchableOpacity>
            </View>
            <Text style={s.modeHint}>
              {creatorMode === 'faceless' ? 'B-roll search terms, text-on-screen cues and voiceover notes.' : 'On-camera direction, body language cues and energy notes.'}
            </Text>
          </View>

          <Select label="Platform"     options={PLATFORMS}     value={platform}     onChange={setPlatform}     disabled={running} />
          <Select label="Creator Type" options={CREATOR_TYPES} value={creatorType}  onChange={setCreatorType}  disabled={running} />
          <Select label="Language"     options={LANGUAGES}     value={language}     onChange={setLanguage}     disabled={running} />
          <Select label="Tone"         options={TONES}         value={tone}         onChange={setTone}         disabled={running} />

          {!!error && <Alert type="error" text={error} />}

          {usage?.plan === 'free' && !(usage?.allowed) && !error && (
            <Alert type="info" text="Monthly limit reached. Upgrade your plan to continue generating." />
          )}

          <TouchableOpacity
            style={[s.runBtn, (running || (usage && !usage.allowed)) && s.runBtnOff]}
            onPress={handleGenerate}
            disabled={running || (usage !== null && !usage?.allowed)}
            activeOpacity={0.88}
          >
            {running
              ? <><ActivityIndicator color={C.white} size="small" /><Text style={[s.runBtnTxt, { marginLeft: 10 }]}>Pipeline running…</Text></>
              : <Text style={s.runBtnTxt}>Run All 3 Agents  →</Text>}
          </TouchableOpacity>

          {usage?.plan === 'free' && (
            <Text style={s.usageNote}>{usage.remaining ?? 0} of {usage.limit} free generations remaining this month</Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  pad:    { padding: 16, paddingBottom: 48, gap: 14 },

  usageChip:    { backgroundColor: C.g100, borderRadius: 8, paddingVertical: 5, paddingHorizontal: 10, borderWidth: 1, borderColor: C.g200 },
  usageChipTxt: { fontSize: 10, fontWeight: '600', color: C.g600, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },

  // Pipeline cards row
  pipelineRow: { flexDirection: 'row', gap: 10 },
  agentCard:   { flex: 1, backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.g200, padding: 14, alignItems: 'center', gap: 4 },
  agentDot:    { width: 6, height: 6, borderRadius: 3, backgroundColor: C.g300, marginBottom: 4 },
  agentIcon:   { fontSize: 16, color: C.g400 },
  agentLabel:  { fontSize: 12, fontWeight: '700', color: C.g700, letterSpacing: -0.2 },
  agentDesc:   { fontSize: 10, color: C.g400, textAlign: 'center', lineHeight: 14 },

  // Terminal
  terminal: { backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.g200, overflow: 'hidden' },
  termBar:  { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderBottomWidth: 1, borderBottomColor: C.g100, backgroundColor: C.g50 },
  termDots: { flexDirection: 'row', gap: 5 },
  termDot:  { width: 9, height: 9, borderRadius: 5 },
  termLabel:{ flex: 1, fontSize: 10, color: C.g500, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  termTimer:{ fontSize: 10, fontWeight: '700', color: C.blue, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  termBody: { padding: 12, minHeight: 90, maxHeight: 140 },
  termEmpty:{ fontSize: 11, color: C.g400, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  logLine:  { flexDirection: 'row', gap: 10, marginBottom: 5 },
  logTs:    { fontSize: 10, color: C.g400, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', flexShrink: 0, paddingTop: 1 },
  logMsg:   { fontSize: 11, color: C.g700, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', flex: 1, lineHeight: 17 },

  // Form
  formCard: { backgroundColor: C.white, borderRadius: 16, borderWidth: 1, borderColor: C.g200, padding: 20 },
  formH:    { fontSize: 20, fontWeight: '800', color: C.black, letterSpacing: -0.5, marginBottom: 4 },
  formSub:  { fontSize: 13, color: C.g500, lineHeight: 18, marginBottom: 22 },

  modeLabel:      { fontSize: 12, fontWeight: '700', color: C.g700, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 },
  modeRow:        { flexDirection: 'row', gap: 10, marginBottom: 8 },
  modeBtn:        { flex: 1, paddingVertical: 13, borderRadius: 12, borderWidth: 1.5, borderColor: C.g200, alignItems: 'center', backgroundColor: C.white },
  modeBtnActive:  { borderColor: C.black, backgroundColor: C.g50 },
  modeBtnTxt:     { fontSize: 14, fontWeight: '600', color: C.g500 },
  modeBtnTxtActive:{ color: C.black },
  modeHint:       { fontSize: 12, color: C.g400, lineHeight: 17 },

  runBtn:    { backgroundColor: C.black, borderRadius: 14, paddingVertical: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  runBtnOff: { opacity: 0.4 },
  runBtnTxt: { color: C.white, fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  usageNote: { textAlign: 'center', fontSize: 12, color: C.g400, marginTop: 12 },
});