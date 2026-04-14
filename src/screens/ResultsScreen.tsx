import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Platform, StatusBar, Clipboard,
} from 'react-native';
import { C } from '../theme/colors';
import Sidebar from '../components/Sidebar';
import ScreenHeader from '../components/ScreenHeader';
import { CopyBtn, Chip } from '../components/ui';
import { supabase } from '../lib/supabase';

const TABS = [
  { id: 'script',  icon: '📄', label: 'Script'   },
  { id: 'scenes',  icon: '🎬', label: 'Scenes'   },
  { id: 'hook',    icon: '🪝', label: 'Hook'     },
  { id: 'youtube', icon: '▶️', label: 'YT SEO'   },
  { id: 'social',  icon: '📱', label: 'Social'   },
  { id: 'plan',    icon: '📅', label: '7-Day'    },
];

function Block({ title, children, copyText }: { title: string; children: React.ReactNode; copyText?: string }) {
  return (
    <View style={b.wrap}>
      <View style={b.head}>
        <Text style={b.title}>{title}</Text>
        {copyText ? <CopyBtn text={copyText} /> : null}
      </View>
      {children}
    </View>
  );
}
const b = StyleSheet.create({
  wrap:  { marginBottom: 22 },
  head:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  title: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', color: C.g500, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
});

function Prose({ text }: { text: string }) {
  return (
    <View style={{ backgroundColor: C.g50, borderRadius: 12, borderWidth: 1, borderColor: C.g200, padding: 15 }}>
      <Text style={{ fontSize: 14, color: C.g800, lineHeight: 22 }}>{text}</Text>
    </View>
  );
}

function SceneCard({ scene }: { scene: any }) {
  const [open, setOpen] = useState(false);
  const TYPE_COLOR: Record<string, string> = { HOOK: C.gold, INTRO: C.blue, MAIN_CONTENT: C.green, PATTERN_INTERRUPT: C.orange, RETENTION_BRIDGE: C.purple, CTA: '#EC4899', OUTRO: C.g400 };
  const col = TYPE_COLOR[scene.section_type] || C.green;
  return (
    <View style={{ borderWidth: 1, borderColor: C.g200, borderRadius: 12, marginBottom: 8, overflow: 'hidden', backgroundColor: C.white }}>
      <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }} onPress={() => setOpen(v => !v)} activeOpacity={0.8}>
        <View style={{ width: 34, height: 34, borderRadius: 9, backgroundColor: col + '18', borderWidth: 1.5, borderColor: col + '40', justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 10, fontWeight: '800', color: col, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>S{scene.scene_number}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 10, fontWeight: '700', color: col, textTransform: 'uppercase', letterSpacing: 0.4 }}>{(scene.section_type || '').replace(/_/g, ' ')}</Text>
          <Text style={{ fontSize: 11, color: C.g400, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', marginTop: 1 }}>{scene.timestamp_start} → {scene.timestamp_end}</Text>
        </View>
        <Text style={{ flex: 1.5, fontSize: 12, color: C.g500 }} numberOfLines={1}>{scene.voiceover?.slice(0, 50)}…</Text>
        <Text style={{ fontSize: 10, color: C.g400 }}>{open ? '▲' : '▼'}</Text>
      </TouchableOpacity>
      {open && (
        <View style={{ padding: 14, paddingTop: 0, backgroundColor: C.g50, borderTopWidth: 1, borderTopColor: C.g100 }}>
          <Text style={{ fontSize: 10, fontWeight: '700', color: C.g500, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 7, marginTop: 12 }}>🎙 Voiceover</Text>
          <View style={{ borderLeftWidth: 3, borderLeftColor: col, paddingLeft: 12, paddingVertical: 8, backgroundColor: C.white, borderRadius: 4 }}>
            <Text style={{ fontSize: 13, color: C.g800, lineHeight: 20 }}>{scene.voiceover}</Text>
          </View>
          {!!scene.visual_direction && (
            <View style={{ marginTop: 12 }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: C.g500, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>📹 Visual Direction</Text>
              <Text style={{ fontSize: 12, color: C.g600, lineHeight: 18 }}>{scene.visual_direction}</Text>
            </View>
          )}
          {!!scene.b_roll_search_term && (
            <View style={{ marginTop: 10 }}><Chip label={`🎬  ${scene.b_roll_search_term}`} /></View>
          )}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <CopyBtn text={scene.voiceover || ''} label="Copy VO" />
          </View>
        </View>
      )}
    </View>
  );
}

function SprintTracker({ plan }: { plan: any[] }) {
  const [done, setDone] = useState<Record<number, boolean>>({});
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const TC: Record<string, string> = { 'Main Video': C.gold, 'Short': C.blue, 'Reel': '#EC4899', 'Story': C.purple, 'Community Post': C.green, 'Blog': C.orange, 'Podcast': '#0D9488' };
  const completed = Object.values(done).filter(Boolean).length;
  if (!plan?.length) return <Text style={{ textAlign: 'center', color: C.g400, padding: 32, fontSize: 13 }}>No 7-day plan available.</Text>;
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: C.black }}>📅  7-Day Content Sprint</Text>
        <Text style={{ fontSize: 12, color: C.g500 }}><Text style={{ color: C.green, fontWeight: '700' }}>{completed}</Text>/{plan.length}</Text>
      </View>
      <View style={{ height: 4, backgroundColor: C.g150, borderRadius: 2 }}>
        <View style={{ height: '100%', backgroundColor: C.black, borderRadius: 2, width: `${(completed / Math.max(plan.length, 1)) * 100}%` }} />
      </View>
      {plan.map((item, i) => {
        const col  = TC[item.content_type] || C.black;
        const isDone = done[item.day];
        return (
          <TouchableOpacity key={item.day} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 13, backgroundColor: isDone ? C.greenLight : C.white, borderWidth: 1, borderColor: isDone ? C.greenBorder : C.g200 }} onPress={() => setDone(p => ({ ...p, [item.day]: !p[item.day] }))} activeOpacity={0.8}>
            <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: isDone ? C.green : C.g100, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: isDone ? C.green : C.g200 }}>
              <Text style={{ fontSize: 10, fontWeight: '800', color: isDone ? C.white : C.g500, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>{isDone ? '✓' : DAYS[i] || `D${item.day}`}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', marginBottom: 3 }}>
                <Text style={{ fontSize: 10, fontWeight: '700', color: col, textTransform: 'uppercase', letterSpacing: 0.3 }}>{item.content_type}</Text>
                <Text style={{ fontSize: 10, color: C.g400 }}>· {item.platform}</Text>
              </View>
              <Text style={{ fontSize: 13, color: isDone ? C.g500 : C.black, textDecorationLine: isDone ? 'line-through' : 'none', lineHeight: 18 }} numberOfLines={2}>{item.topic_angle}</Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

interface Props { navigation: any; route: any; }

export default function ResultsScreen({ navigation, route }: Props) {
  const [sidebar, setSidebar] = useState(false);
  const [activeTab, setActiveTab] = useState('script');
  const result = route?.params?.result;

  const { research = {}, creator = {}, publisher = {}, meta = {}, input = {} } = result || {};
  const yt = publisher.youtube    || {};
  const ig = publisher.instagram  || {};
  const tt = publisher.tiktok     || {};
  const bl = publisher.blog       || {};
  const ps = publisher.posting_schedule || {};

  if (!result) return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: C.white }}>
      <Text style={{ fontSize: 48, marginBottom: 16 }}>◈</Text>
      <Text style={{ fontSize: 16, fontWeight: '700', color: C.black, marginBottom: 8 }}>No result data</Text>
      <TouchableOpacity onPress={() => navigation.navigate('Generate')} style={{ paddingVertical: 12, paddingHorizontal: 24, backgroundColor: C.black, borderRadius: 12 }}>
        <Text style={{ color: C.white, fontWeight: '700' }}>← Go Generate</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      <Sidebar visible={sidebar} onClose={() => setSidebar(false)} activeScreen="Generate" onNavigate={screen => navigation.navigate(screen)} user={null} usage={null} />

      <ScreenHeader
        title="Results"
        onMenuPress={() => setSidebar(true)}
        right={
          <TouchableOpacity style={s.newBtn} onPress={() => navigation.navigate('Generate')} activeOpacity={0.8}>
            <Text style={s.newBtnTxt}>+ New</Text>
          </TouchableOpacity>
        }
      />

      {/* Banner */}
      <View style={s.banner}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.metaRow}>
          {input.platform  && <View style={s.metaTag}><Text style={s.metaTagTxt}>{input.platform}</Text></View>}
          {input.language  && <View style={s.metaTag}><Text style={s.metaTagTxt}>{input.language}</Text></View>}
          {input.tone      && <View style={s.metaTag}><Text style={s.metaTagTxt}>{input.tone}</Text></View>}
          {meta.total_duration_ms && <View style={[s.metaTag, { backgroundColor: C.greenLight, borderColor: C.greenBorder }]}><Text style={[s.metaTagTxt, { color: C.green }]}>⚡ {((meta.total_duration_ms) / 1000).toFixed(1)}s</Text></View>}
        </ScrollView>
        <Text style={s.topic} numberOfLines={3}>{research.chosen_topic || 'Generated Content'}</Text>
        {research.chosen_hook && <Text style={s.hook} numberOfLines={2}>"{research.chosen_hook}"</Text>}
        <View style={s.stats}>
          {creator.word_count > 0  && <Text style={s.stat}>📝 {creator.word_count} words</Text>}
          {creator.scenes?.length  && <Text style={s.stat}>🎬 {creator.scenes.length} scenes</Text>}
          {yt.tags?.length         && <Text style={s.stat}>🏷 {yt.tags.length} tags</Text>}
        </View>
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.tabStrip} contentContainerStyle={s.tabsRow}>
        {TABS.map(t => (
          <TouchableOpacity key={t.id} style={[s.tab, activeTab === t.id && s.tabActive]} onPress={() => setActiveTab(t.id)} activeOpacity={0.8}>
            <Text style={[s.tabTxt, activeTab === t.id && s.tabTxtActive]}>{t.icon}  {t.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={s.content} contentContainerStyle={s.contentPad} showsVerticalScrollIndicator={false}>

        {/* SCRIPT */}
        {activeTab === 'script' && (
          <>
            <Block title="📄 Full Script" copyText={creator.full_script}>
              <Prose text={creator.full_script || 'No script generated.'} />
            </Block>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20 }}>
              {creator.estimated_duration && <Chip label={`⏱  ${creator.estimated_duration}`} />}
              {creator.word_count > 0 && <Chip label={`📝  ${creator.word_count} words`} color={C.green} bg={C.greenLight} border={C.greenBorder} />}
            </View>
            {!!creator.shorts_script && (
              <Block title="⚡ Shorts / Reels (60s)" copyText={creator.shorts_script}>
                <Prose text={creator.shorts_script} />
              </Block>
            )}
            {Array.isArray(creator.cta_options) && creator.cta_options.map((cta: any, i: number) => (
              <View key={i} style={{ backgroundColor: '#FAFAF7', borderRadius: 12, borderWidth: 1, borderColor: C.g200, padding: 15, marginBottom: 10 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <Text style={{ fontSize: 14, color: C.black, fontStyle: 'italic', lineHeight: 20, flex: 1, marginRight: 10 }}>"{cta.cta_text}"</Text>
                  <CopyBtn text={cta.cta_text} />
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
                  {cta.placement && <Chip label={`📍  ${cta.placement}`} />}
                  {cta.goal      && <Chip label={`🎯  ${cta.goal}`} />}
                </View>
              </View>
            ))}
          </>
        )}

        {/* SCENES */}
        {activeTab === 'scenes' && (
          <Block title={`🎬 Scene Breakdown — ${creator.scenes?.length || 0} Scenes`}>
            {Array.isArray(creator.scenes) && creator.scenes.length > 0
              ? creator.scenes.map((sc: any) => <SceneCard key={sc.scene_number} scene={sc} />)
              : <Prose text="No scene data." />}
          </Block>
        )}

        {/* HOOK */}
        {activeTab === 'hook' && (
          <>
            <View style={{ backgroundColor: '#FAFAF7', borderRadius: 14, borderWidth: 1, borderColor: C.gold + '60', padding: 18, marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Text style={{ fontSize: 10, fontWeight: '700', color: C.gold, textTransform: 'uppercase', letterSpacing: 0.8, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>🪝 Chosen Hook</Text>
                <CopyBtn text={research.chosen_hook || ''} />
              </View>
              <Text style={{ fontSize: 17, fontWeight: '600', color: C.black, fontStyle: 'italic', lineHeight: 25, marginBottom: 12 }}>"{research.chosen_hook}"</Text>
              {research.chosen_hook_trigger && (
                <View style={{ backgroundColor: C.goldLight, borderRadius: 8, paddingVertical: 5, paddingHorizontal: 12, alignSelf: 'flex-start', borderWidth: 1, borderColor: C.goldBorder }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: C.goldText }}>{research.chosen_hook_trigger.replace(/_/g, ' ')}</Text>
                </View>
              )}
            </View>
            {creator.hook_breakdown?.psychological_mechanism && (
              <Block title="🧠 Psychological Mechanism">
                <Prose text={creator.hook_breakdown.psychological_mechanism} />
              </Block>
            )}
            {creator.hook_breakdown?.what_viewer_is_thinking && (
              <Block title="💬 Viewer's Internal Monologue">
                <Prose text={creator.hook_breakdown.what_viewer_is_thinking} />
              </Block>
            )}
            {research.chosen_hook_deep_analysis && (
              <Block title="🧪 Deep Analysis" copyText={research.chosen_hook_deep_analysis}>
                <Prose text={research.chosen_hook_deep_analysis} />
              </Block>
            )}
          </>
        )}

        {/* YOUTUBE SEO */}
        {activeTab === 'youtube' && (
          <>
            {yt.recommended_title && (
              <Block title="⭐ Recommended Title" copyText={yt.recommended_title}>
                <View style={{ backgroundColor: '#FAFAF7', borderRadius: 12, borderWidth: 1, borderColor: C.gold + '50', padding: 16 }}>
                  <Text style={{ fontSize: 18, fontWeight: '700', color: C.black, letterSpacing: -0.4, lineHeight: 26 }}>{yt.recommended_title}</Text>
                </View>
              </Block>
            )}
            {Array.isArray(yt.title_options) && (
              <Block title="📊 All Title Variants">
                {yt.title_options.map((t: any, i: number) => (
                  <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 13, borderRadius: 12, borderWidth: 1, borderColor: C.g200, marginBottom: 8, backgroundColor: C.white }}>
                    <View style={{ width: 26, height: 26, borderRadius: 7, backgroundColor: i === 0 ? C.goldLight : C.g100, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: i === 0 ? C.goldBorder : C.g200 }}>
                      <Text style={{ fontSize: 10, fontWeight: '800', color: i === 0 ? C.gold : C.g500 }}>{i + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontWeight: '600', color: C.black, lineHeight: 19, marginBottom: 5 }}>{t.title}</Text>
                      {t.ctr_prediction && <Chip label={`CTR: ${t.ctr_prediction}`} color={t.ctr_prediction === 'HIGH' ? C.green : C.orange} bg={t.ctr_prediction === 'HIGH' ? C.greenLight : '#FFF7ED'} border={t.ctr_prediction === 'HIGH' ? C.greenBorder : '#FDE68A'} />}
                    </View>
                    <CopyBtn text={t.title} />
                  </View>
                ))}
              </Block>
            )}
            {yt.description && <Block title="📝 Description" copyText={yt.description}><Prose text={yt.description} /></Block>}
            {Array.isArray(yt.tags) && yt.tags.length > 0 && (
              <Block title={`🏷 Tags (${yt.tags.length})`} copyText={yt.tags.join(', ')}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                  {yt.tags.map((tag: string, i: number) => <Chip key={i} label={tag} />)}
                </View>
              </Block>
            )}
            {yt.primary_keyword && (
              <Block title="🔑 Keywords">
                <Chip label={yt.primary_keyword} color={C.blue} bg={C.blueLight} border={C.blueBorder} />
                {Array.isArray(yt.secondary_keywords) && (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
                    {yt.secondary_keywords.map((k: string, i: number) => <Chip key={i} label={k} />)}
                  </View>
                )}
              </Block>
            )}
          </>
        )}

        {/* SOCIAL */}
        {activeTab === 'social' && (
          <>
            {ig.caption && (
              <View style={{ marginBottom: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 13, backgroundColor: C.g50, borderWidth: 1, borderColor: C.g200, borderTopLeftRadius: 14, borderTopRightRadius: 14, borderBottomWidth: 0 }}>
                  <Text style={{ fontSize: 20 }}>📸</Text>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: C.black, flex: 1 }}>Instagram</Text>
                  <CopyBtn text={[ig.caption, ig.hashtags?.join(' ')].filter(Boolean).join('\n\n')} label="All" />
                </View>
                <View style={{ padding: 16, backgroundColor: C.white, borderWidth: 1, borderColor: C.g200, borderTopWidth: 0, borderBottomLeftRadius: 14, borderBottomRightRadius: 14 }}>
                  <Block title="Caption" copyText={ig.caption}><Prose text={ig.caption} /></Block>
                  {Array.isArray(ig.hashtags) && ig.hashtags.length > 0 && (
                    <Block title={`Hashtags (${ig.hashtags.length})`} copyText={ig.hashtags.join(' ')}>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                        {ig.hashtags.map((h: string, i: number) => <Chip key={i} label={h.startsWith('#') ? h : `#${h}`} color="#EC4899" bg="#FDF2F8" border="#FBCFE8" />)}
                      </View>
                    </Block>
                  )}
                </View>
              </View>
            )}
            {tt.caption && (
              <View style={{ marginBottom: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 13, backgroundColor: C.g50, borderWidth: 1, borderColor: C.g200, borderTopLeftRadius: 14, borderTopRightRadius: 14, borderBottomWidth: 0 }}>
                  <Text style={{ fontSize: 20 }}>🎵</Text>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: C.black, flex: 1 }}>TikTok</Text>
                  <CopyBtn text={[tt.caption, tt.hashtags?.join(' ')].filter(Boolean).join('\n')} label="All" />
                </View>
                <View style={{ padding: 16, backgroundColor: C.white, borderWidth: 1, borderColor: C.g200, borderTopWidth: 0, borderBottomLeftRadius: 14, borderBottomRightRadius: 14 }}>
                  <Block title="Caption" copyText={tt.caption}><Prose text={tt.caption} /></Block>
                  {Array.isArray(tt.hashtags) && (
                    <Block title="Hashtags" copyText={tt.hashtags.join(' ')}>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                        {tt.hashtags.map((h: string, i: number) => <Chip key={i} label={h} color={C.blue} bg={C.blueLight} border={C.blueBorder} />)}
                      </View>
                    </Block>
                  )}
                </View>
              </View>
            )}
            {ps.primary_post_day && (
              <Block title="🕐 Posting Schedule">
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  <Chip label={`📅  ${ps.primary_post_day}`} />
                  {ps.primary_post_time && <Chip label={`🕐  ${ps.primary_post_time}`} />}
                </View>
                {ps.reasoning && <Text style={{ fontSize: 12, color: C.g500, marginTop: 10, lineHeight: 18 }}>{ps.reasoning}</Text>}
              </Block>
            )}
          </>
        )}

        {/* 7-DAY */}
        {activeTab === 'plan' && <SprintTracker plan={publisher.seven_day_content_plan} />}

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root:    { flex: 1, backgroundColor: C.white },
  newBtn:  { backgroundColor: C.black, borderRadius: 9, paddingVertical: 7, paddingHorizontal: 13 },
  newBtnTxt:{ color: C.white, fontSize: 12, fontWeight: '700' },

  banner:     { padding: 20, borderBottomWidth: 1, borderBottomColor: C.g150, backgroundColor: C.white },
  metaRow:    { gap: 6, marginBottom: 12 },
  metaTag:    { backgroundColor: C.g50, borderRadius: 7, paddingVertical: 4, paddingHorizontal: 10, borderWidth: 1, borderColor: C.g200 },
  metaTagTxt: { fontSize: 11, color: C.g600, fontWeight: '500' },
  topic:      { fontSize: 22, fontWeight: '800', color: C.black, letterSpacing: -0.5, lineHeight: 29, marginBottom: 8 },
  hook:       { fontSize: 14, color: C.g500, lineHeight: 20, borderLeftWidth: 2.5, borderLeftColor: C.black, paddingLeft: 14, fontStyle: 'italic', marginBottom: 12 },
  stats:      { flexDirection: 'row', gap: 16, flexWrap: 'wrap' },
  stat:       { fontSize: 12, color: C.g500 },

  tabStrip: { backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.g150 },
  tabsRow:  { paddingHorizontal: 16, gap: 2 },
  tab:      { paddingVertical: 13, paddingHorizontal: 12, borderBottomWidth: 2.5, borderBottomColor: 'transparent', marginBottom: -1 },
  tabActive:{ borderBottomColor: C.black },
  tabTxt:   { fontSize: 12, fontWeight: '500', color: C.g500 },
  tabTxtActive:{ color: C.black, fontWeight: '700' },

  content:    { flex: 1 },
  contentPad: { padding: 20, paddingBottom: 60 },
});