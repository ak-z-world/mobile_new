import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  StatusBar, Share, TextInput, ActivityIndicator, Clipboard,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { C } from '../theme/colors';
import Sidebar from '../components/Sidebar';
import ScreenHeader from '../components/ScreenHeader';
import { Card, SectionLabel, Alert as UiAlert } from '../components/ui';

interface Props { navigation: any; }

const GIFT_PLANS = [
  {
    id: 'pro-1',
    name: 'Creator Pro — 1 Month',
    price: '₹399',
    desc: 'Unlimited generations + all 8 retention agents for 1 month.',
    icon: '⚡',
    color: C.gold,
    popular: true,
  },
  {
    id: 'pro-3',
    name: 'Creator Pro — 3 Months',
    price: '₹999',
    desc: 'Three months of unlimited AI content generation.',
    icon: '🚀',
    color: C.blue,
    popular: false,
  },
  {
    id: 'studio-1',
    name: 'Studio — 1 Month',
    price: '₹999',
    desc: 'All 13 agents including competitor autopsy and script localiser.',
    icon: '🏢',
    color: C.green,
    popular: false,
  },
];

export default function GiftScreen({ navigation }: Props) {
  const [sidebar,    setSidebar]    = useState(false);
  const [user,       setUser]       = useState<any>(null);
  const [usage,      setUsage]      = useState<any>(null);
  const [selected,   setSelected]   = useState('pro-1');
  const [recipient,  setRecipient]  = useState('');
  const [message,    setMessage]    = useState('');
  const [step,       setStep]       = useState<'choose' | 'compose' | 'sent'>('choose');
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');
  const [refCode,    setRefCode]    = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { navigation.replace('Login'); return; }
      setUser(session.user);
      // Generate a simple referral code from user id
      const code = 'STUDIO-' + session.user.id.slice(0, 6).toUpperCase();
      setRefCode(code);
    });
  }, []);

  const selectedPlan = GIFT_PLANS.find(p => p.id === selected)!;

  async function handleSendGift() {
    if (!recipient.trim() || !recipient.includes('@')) { setError('Enter a valid email address for the recipient.'); return; }
    setError(''); setLoading(true);
    // Simulate gift flow — in production this would call your API to create a Lemon Squeezy gift code
    await new Promise(r => setTimeout(r, 1800));
    setLoading(false);
    setStep('sent');
  }

  async function handleShareReferral() {
    const BASE_URL = 'https://YOUR_VERCEL_APP.vercel.app';
    await Share.share({
      message: `🎁 I'm gifting you Studio AI — the AI content pipeline that writes your entire YouTube/Reels script in 90 seconds!\n\nUse my referral link to get started free:\n${BASE_URL}/signup?ref=${refCode}`,
      title: 'Gift Studio AI',
    });
  }

  function handleCopyCode() {
    Clipboard.setString(refCode);
  }

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      <Sidebar visible={sidebar} onClose={() => setSidebar(false)} activeScreen="Gift" onNavigate={screen => navigation.navigate(screen)} user={user} usage={usage} />

      <ScreenHeader title="Gift Studio AI" onMenuPress={() => setSidebar(true)} />

      <ScrollView style={s.scroll} contentContainerStyle={s.pad} showsVerticalScrollIndicator={false}>

        {/* Hero */}
        <View style={s.hero}>
          <Text style={s.heroIcon}>🎁</Text>
          <Text style={s.heroTitle}>Give the gift of content</Text>
          <Text style={s.heroSub}>Send a Studio AI subscription to any creator — YouTuber, Reels creator, podcaster, blogger.</Text>
        </View>

        {step === 'choose' && (
          <>
            <SectionLabel>Choose a Gift Plan</SectionLabel>
            {GIFT_PLANS.map(plan => (
              <TouchableOpacity
                key={plan.id}
                style={[s.planCard, selected === plan.id && { borderColor: plan.color, borderWidth: 2 }]}
                onPress={() => setSelected(plan.id)}
                activeOpacity={0.85}
              >
                {plan.popular && (
                  <View style={[s.popularBadge, { backgroundColor: plan.color }]}>
                    <Text style={s.popularBadgeTxt}>Most Gifted</Text>
                  </View>
                )}
                <View style={s.planRow}>
                  <View style={[s.planIcon, { backgroundColor: plan.color + '18' }]}>
                    <Text style={{ fontSize: 22 }}>{plan.icon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.planName}>{plan.name}</Text>
                    <Text style={s.planDesc}>{plan.desc}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[s.planPrice, { color: plan.color }]}>{plan.price}</Text>
                    <View style={[s.radio, selected === plan.id && { borderColor: plan.color, backgroundColor: plan.color }]}>
                      {selected === plan.id && <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: C.white }} />}
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}

            <TouchableOpacity style={s.nextBtn} onPress={() => setStep('compose')} activeOpacity={0.88}>
              <Text style={s.nextBtnTxt}>Continue with {selectedPlan.name.split(' — ')[0]} →</Text>
            </TouchableOpacity>
          </>
        )}

        {step === 'compose' && (
          <>
            <Card style={s.selectedCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Text style={{ fontSize: 24 }}>{selectedPlan.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: C.black }}>{selectedPlan.name}</Text>
                  <Text style={{ fontSize: 13, color: C.g500 }}>{selectedPlan.price}</Text>
                </View>
                <TouchableOpacity onPress={() => setStep('choose')}>
                  <Text style={{ fontSize: 12, color: C.blue, fontWeight: '600' }}>Change</Text>
                </TouchableOpacity>
              </View>
            </Card>

            <SectionLabel>Recipient Details</SectionLabel>
            <Card>
              <Text style={s.fieldLabel}>Recipient's Email Address</Text>
              <TextInput
                style={s.input}
                placeholder="friend@example.com"
                placeholderTextColor={C.g300}
                value={recipient}
                onChangeText={t => { setRecipient(t); setError(''); }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Text style={[s.fieldLabel, { marginTop: 16 }]}>Personal Message (optional)</Text>
              <TextInput
                style={[s.input, { height: 90, textAlignVertical: 'top', paddingTop: 12 }]}
                placeholder="Hey! I got you Studio AI — it writes your full YouTube script in 90 seconds. Thought you'd love it!"
                placeholderTextColor={C.g300}
                value={message}
                onChangeText={setMessage}
                multiline
              />
            </Card>

            {!!error && <UiAlert type="error" text={error} />}

            <TouchableOpacity style={[s.nextBtn, loading && { opacity: 0.5 }]} onPress={handleSendGift} disabled={loading} activeOpacity={0.88}>
              {loading
                ? <ActivityIndicator color={C.white} size="small" />
                : <Text style={s.nextBtnTxt}>Send Gift — {selectedPlan.price}  →</Text>}
            </TouchableOpacity>

            <Text style={s.note}>The recipient will receive an email with instructions to activate their gift.</Text>
          </>
        )}

        {step === 'sent' && (
          <View style={s.sentCard}>
            <Text style={s.sentIcon}>🎉</Text>
            <Text style={s.sentTitle}>Gift sent!</Text>
            <Text style={s.sentSub}>
              An activation email has been sent to {recipient}. They'll receive {selectedPlan.name} to start creating content.
            </Text>
            <TouchableOpacity style={s.nextBtn} onPress={() => { setStep('choose'); setRecipient(''); setMessage(''); }} activeOpacity={0.88}>
              <Text style={s.nextBtnTxt}>Send Another Gift</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Referral section */}
        <View style={s.separator} />
        <SectionLabel>Share & Earn</SectionLabel>
        <Card style={s.referralCard}>
          <Text style={s.referralTitle}>🔗  Your Referral Link</Text>
          <Text style={s.referralSub}>Share Studio AI with your creator friends. When they sign up using your link, both of you get bonus generations.</Text>

          <View style={s.codeRow}>
            <View style={s.codeBox}>
              <Text style={s.codeText}>{refCode}</Text>
            </View>
            <TouchableOpacity style={s.copyCodeBtn} onPress={handleCopyCode} activeOpacity={0.8}>
              <Text style={s.copyCodeTxt}>Copy</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={s.shareBtn} onPress={handleShareReferral} activeOpacity={0.85}>
            <Text style={s.shareBtnTxt}>📤  Share Referral Link</Text>
          </TouchableOpacity>
        </Card>

        {/* Benefits */}
        <SectionLabel>Why Gift Studio AI?</SectionLabel>
        <View style={s.benefitsRow}>
          {[
            { icon: '⚡', title: '90-second pipeline', desc: 'Full content pack in under 2 minutes.' },
            { icon: '🎯', title: 'India-first', desc: 'Hindi, Tamil, Telugu support built in.' },
            { icon: '🤖', title: '13 AI agents', desc: 'Research → Script → Publish, chained.' },
          ].map(b => (
            <View key={b.title} style={s.benefitCard}>
              <Text style={{ fontSize: 22, marginBottom: 8 }}>{b.icon}</Text>
              <Text style={s.benefitTitle}>{b.title}</Text>
              <Text style={s.benefitDesc}>{b.desc}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root:  { flex: 1, backgroundColor: C.bg },
  scroll:{ flex: 1 },
  pad:   { padding: 16, paddingBottom: 48, gap: 14 },

  hero:     { alignItems: 'center', paddingVertical: 24, backgroundColor: C.white, borderRadius: 16, borderWidth: 1, borderColor: C.g200 },
  heroIcon: { fontSize: 52, marginBottom: 14 },
  heroTitle:{ fontSize: 22, fontWeight: '800', color: C.black, letterSpacing: -0.5, marginBottom: 8 },
  heroSub:  { fontSize: 13, color: C.g500, textAlign: 'center', lineHeight: 19, paddingHorizontal: 24 },

  planCard:   { backgroundColor: C.white, borderRadius: 14, borderWidth: 1.5, borderColor: C.g200, padding: 16, position: 'relative', overflow: 'visible' },
  popularBadge:   { position: 'absolute', top: -11, right: 16, borderRadius: 20, paddingVertical: 3, paddingHorizontal: 10 },
  popularBadgeTxt:{ fontSize: 10, fontWeight: '800', color: C.black },
  planRow:    { flexDirection: 'row', alignItems: 'center', gap: 14 },
  planIcon:   { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  planName:   { fontSize: 14, fontWeight: '700', color: C.black, marginBottom: 4 },
  planDesc:   { fontSize: 12, color: C.g500, lineHeight: 16 },
  planPrice:  { fontSize: 16, fontWeight: '800', marginBottom: 8 },
  radio:      { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: C.g300, justifyContent: 'center', alignItems: 'center' },

  nextBtn:    { backgroundColor: C.black, borderRadius: 14, paddingVertical: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
  nextBtnTxt: { color: C.white, fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },

  selectedCard: { padding: 16 },

  fieldLabel: { fontSize: 12, fontWeight: '700', color: C.g700, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 },
  input:      { borderWidth: 1.5, borderColor: C.g200, borderRadius: 12, paddingVertical: 13, paddingHorizontal: 15, fontSize: 15, color: C.black, backgroundColor: C.white },

  note:       { fontSize: 12, color: C.g400, textAlign: 'center', lineHeight: 17 },

  sentCard:  { backgroundColor: C.white, borderRadius: 16, borderWidth: 1, borderColor: C.g200, padding: 32, alignItems: 'center', gap: 12 },
  sentIcon:  { fontSize: 52 },
  sentTitle: { fontSize: 22, fontWeight: '800', color: C.black, letterSpacing: -0.5 },
  sentSub:   { fontSize: 13, color: C.g600, textAlign: 'center', lineHeight: 19, marginBottom: 8 },

  separator:    { height: 1, backgroundColor: C.g200 },
  referralCard: { padding: 20, gap: 12 },
  referralTitle:{ fontSize: 16, fontWeight: '700', color: C.black },
  referralSub:  { fontSize: 13, color: C.g600, lineHeight: 19 },
  codeRow:      { flexDirection: 'row', gap: 10, alignItems: 'center' },
  codeBox:      { flex: 1, backgroundColor: C.g50, borderRadius: 10, borderWidth: 1.5, borderColor: C.g200, paddingVertical: 12, paddingHorizontal: 15 },
  codeText:     { fontSize: 15, fontWeight: '700', color: C.black, fontFamily: 'Courier', letterSpacing: 1 },
  copyCodeBtn:  { backgroundColor: C.black, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 18 },
  copyCodeTxt:  { color: C.white, fontSize: 13, fontWeight: '700' },
  shareBtn:     { backgroundColor: C.g50, borderRadius: 12, borderWidth: 1.5, borderColor: C.g200, paddingVertical: 14, alignItems: 'center' },
  shareBtnTxt:  { fontSize: 14, fontWeight: '700', color: C.black },

  benefitsRow: { flexDirection: 'row', gap: 10 },
  benefitCard: { flex: 1, backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.g200, padding: 14 },
  benefitTitle:{ fontSize: 12, fontWeight: '700', color: C.black, marginBottom: 4, lineHeight: 17 },
  benefitDesc: { fontSize: 11, color: C.g500, lineHeight: 15 },
});
