import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  StatusBar, Platform, Linking,
} from 'react-native';
import { supabase, apiFetch } from '../lib/supabase';
import { C } from '../theme/colors';
import Sidebar from '../components/Sidebar';
import ScreenHeader from '../components/ScreenHeader';
import { Card, SectionLabel } from '../components/ui';

const PLANS = [
  {
    id: 'free', name: 'Free', price: 0, period: '',
    desc: 'Get started. See the magic. No card needed.',
    cta: 'Current Plan',
    color: C.g500,
    features: [
      { t: '3 content generations / month',              y: true  },
      { t: 'Core 3 agents (Research, Creator, Publisher)', y: true  },
      { t: 'YouTube only',                               y: true  },
      { t: 'Full script + scene breakdown',              y: true  },
      { t: 'Script history',                             y: false },
      { t: 'Hook Upgrader + Title Battle',               y: false },
      { t: 'Hindi / Tamil / Telugu mode',                y: false },
    ],
  },
  {
    id: 'pro', name: 'Creator Pro', price: 399, period: '/mo',
    desc: 'Everything you need to grow a real faceless channel.',
    cta: 'Upgrade to Pro →',
    highlight: true,
    color: C.gold,
    badge: 'Most Popular',
    checkoutPath: '/checkout/pro',
    features: [
      { t: 'Unlimited generations',                      y: true },
      { t: 'All 8 retention agents',                     y: true },
      { t: 'All platforms (YouTube + Insta + TikTok)',   y: true },
      { t: 'Full script + scene + hook psychology',      y: true },
      { t: 'Complete generation history',                y: true },
      { t: '7-day sprint + streak system',               y: true },
      { t: 'Hook Upgrader + Title A/B Battle',           y: true },
      { t: 'Hindi / Tamil / Telugu mode',                y: true },
    ],
  },
  {
    id: 'studio', name: 'Studio', price: 999, period: '/mo',
    desc: 'For agencies and creators managing multiple channels.',
    cta: 'Upgrade to Studio →',
    color: C.green,
    badge: 'For Agencies',
    checkoutPath: '/checkout/studio',
    features: [
      { t: 'Everything in Pro',                          y: true },
      { t: 'All 13 agents including Pro Power tier',     y: true },
      { t: '5 team member seats',                        y: true },
      { t: 'Competitor Autopsy + Viral Decoder',         y: true },
      { t: 'Script Localiser (Hindi/Tamil/Telugu+)',     y: true },
      { t: 'Monetisation Coach agent',                   y: true },
      { t: 'White-label export + API access',            y: true },
      { t: 'Priority support',                           y: true },
    ],
  },
];

interface Props { navigation: any; }

export default function PlansScreen({ navigation }: Props) {
  const [sidebar, setSidebar] = useState(false);
  const [user,    setUser]    = useState<any>(null);
  const [usage,   setUsage]   = useState<any>(null);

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

  const currentPlan = usage?.plan || 'free';

  function handleUpgrade(plan: any) {
    if (plan.id === 'free' || plan.id === currentPlan) return;
    // Open Lemon Squeezy checkout in browser
    const BASE_URL = 'https://YOUR_VERCEL_APP.vercel.app';
    Linking.openURL(`${BASE_URL}${plan.checkoutPath}`);
  }

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      <Sidebar visible={sidebar} onClose={() => setSidebar(false)} activeScreen="Plans" onNavigate={screen => navigation.navigate(screen)} user={user} usage={usage} />

      <ScreenHeader title="Plans & Billing" onMenuPress={() => setSidebar(true)} />

      <ScrollView style={s.scroll} contentContainerStyle={s.pad} showsVerticalScrollIndicator={false}>

        {/* Current plan info */}
        {usage && (
          <Card style={s.currentCard}>
            <View style={s.currentRow}>
              <View>
                <Text style={s.currentLabel}>Current Plan</Text>
                <Text style={s.currentPlan}>{currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)}</Text>
              </View>
              <View style={s.currentStats}>
                <Text style={s.currentStat}><Text style={{ fontWeight: '800', color: C.black }}>{usage.used || 0}</Text> used</Text>
                {currentPlan === 'free' && <Text style={s.currentStat}><Text style={{ fontWeight: '800', color: C.black }}>{usage.remaining ?? 0}</Text> left</Text>}
              </View>
            </View>
            {currentPlan === 'free' && usage.limit && (
              <View style={{ marginTop: 12 }}>
                <View style={{ height: 5, backgroundColor: C.g150, borderRadius: 3, overflow: 'hidden' }}>
                  <View style={{ height: '100%', backgroundColor: C.black, borderRadius: 3, width: `${Math.min(100, ((usage.used || 0) / usage.limit) * 100)}%` }} />
                </View>
                {usage.reset_date && (
                  <Text style={s.resetDate}>Resets {new Date(usage.reset_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                )}
              </View>
            )}
          </Card>
        )}

        {/* Plan cards */}
        {PLANS.map((plan, i) => {
          const isCurrent = plan.id === currentPlan;
          const isUpgrade  = PLANS.findIndex(p => p.id === currentPlan) < i;
          return (
            <View key={plan.id} style={[s.planCard, plan.highlight && s.planCardHL]}>
              {plan.badge && (
                <View style={[s.planBadge, { backgroundColor: plan.color }]}>
                  <Text style={s.planBadgeTxt}>{plan.badge}</Text>
                </View>
              )}

              <View style={s.planHeader}>
                <View>
                  <Text style={s.planName}>{plan.name}</Text>
                  <Text style={s.planDesc}>{plan.desc}</Text>
                </View>
                <View style={s.planPriceBox}>
                  {plan.price > 0
                    ? <><Text style={s.planCurrency}>₹</Text><Text style={s.planPrice}>{plan.price}</Text><Text style={s.planPeriod}>{plan.period}</Text></>
                    : <Text style={[s.planPrice, { fontSize: 24 }]}>Free</Text>}
                </View>
              </View>

              <View style={{ height: 1, backgroundColor: C.g150, marginBottom: 16 }} />

              {plan.features.map((f, fi) => (
                <View key={fi} style={s.featureRow}>
                  <Text style={[s.featureIcon, f.y ? { color: C.green } : { color: C.g300 }]}>{f.y ? '✓' : '✕'}</Text>
                  <Text style={[s.featureTxt, !f.y && { color: C.g400, textDecorationLine: 'line-through' }]}>{f.t}</Text>
                </View>
              ))}

              <TouchableOpacity
                style={[s.planCta,
                  isCurrent && s.planCtaCurrent,
                  plan.highlight && !isCurrent && { backgroundColor: C.gold },
                  plan.id === 'studio' && !isCurrent && { backgroundColor: C.green },
                ]}
                onPress={() => handleUpgrade(plan)}
                disabled={isCurrent}
                activeOpacity={0.85}
              >
                <Text style={[s.planCtaTxt, isCurrent && { color: C.g500 }]}>
                  {isCurrent ? 'Current Plan' : plan.cta}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}

        {/* Note */}
        <Text style={s.note}>
          All plans include Lemon Squeezy secure checkout. INR billing for Indian users. Cancel anytime.
        </Text>

        {/* FAQ */}
        <SectionLabel>Common Questions</SectionLabel>
        {[
          { q: 'Can I cancel anytime?', a: 'Yes — cancel from your Lemon Squeezy customer portal anytime. No questions asked.' },
          { q: 'Do unused generations carry over?', a: 'Free plan resets on the 1st of every month. Paid plans have unlimited generations so there is nothing to carry over.' },
          { q: 'What payment methods are accepted?', a: 'All major credit/debit cards, UPI, and net banking. Secure checkout powered by Lemon Squeezy.' },
        ].map((item, i) => (
          <Card key={i} style={{ marginBottom: 10 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: C.black, marginBottom: 6 }}>{item.q}</Text>
            <Text style={{ fontSize: 13, color: C.g600, lineHeight: 19 }}>{item.a}</Text>
          </Card>
        ))}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root:  { flex: 1, backgroundColor: C.bg },
  scroll:{ flex: 1 },
  pad:   { padding: 16, paddingBottom: 48, gap: 14 },

  currentCard:  { padding: 18 },
  currentRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  currentLabel: { fontSize: 11, color: C.g500, textTransform: 'uppercase', letterSpacing: 0.6, fontWeight: '700', marginBottom: 4 },
  currentPlan:  { fontSize: 22, fontWeight: '800', color: C.black, letterSpacing: -0.5 },
  currentStats: { alignItems: 'flex-end', gap: 2 },
  currentStat:  { fontSize: 13, color: C.g500 },
  resetDate:    { fontSize: 11, color: C.g400, marginTop: 6 },

  planCard:    { backgroundColor: C.white, borderRadius: 16, borderWidth: 1.5, borderColor: C.g200, padding: 20, position: 'relative', overflow: 'visible' },
  planCardHL:  { borderColor: C.gold + '80', shadowColor: C.gold, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 4 },
  planBadge:   { position: 'absolute', top: -12, alignSelf: 'center', borderRadius: 20, paddingVertical: 4, paddingHorizontal: 14 },
  planBadgeTxt:{ fontSize: 10, fontWeight: '800', color: C.black, textTransform: 'uppercase', letterSpacing: 0.5 },

  planHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, marginTop: 8 },
  planName:     { fontSize: 16, fontWeight: '800', color: C.black, letterSpacing: -0.3, marginBottom: 4 },
  planDesc:     { fontSize: 12, color: C.g500, lineHeight: 17, maxWidth: 180 },
  planPriceBox: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  planCurrency: { fontSize: 16, fontWeight: '700', color: C.black },
  planPrice:    { fontSize: 32, fontWeight: '800', color: C.black, letterSpacing: -0.8 },
  planPeriod:   { fontSize: 13, color: C.g500 },

  featureRow:   { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  featureIcon:  { fontSize: 13, fontWeight: '700', width: 18, textAlign: 'center', marginTop: 1 },
  featureTxt:   { fontSize: 13, color: C.g700, flex: 1, lineHeight: 19 },

  planCta:        { backgroundColor: C.black, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
  planCtaCurrent: { backgroundColor: C.g100, borderWidth: 1.5, borderColor: C.g200 },
  planCtaTxt:     { color: C.white, fontSize: 15, fontWeight: '700', letterSpacing: -0.3 },

  note: { fontSize: 12, color: C.g400, textAlign: 'center', lineHeight: 17, paddingHorizontal: 20 },
});
