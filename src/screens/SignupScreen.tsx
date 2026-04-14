import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, KeyboardAvoidingView,
  Platform, StatusBar,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { colors } from '../theme/colors';

interface Props { navigation: any; route?: any; }

export default function SignupScreen({ navigation, route }: Props) {
  const initialMode = route?.params?.mode || 'signup';
  const [mode, setMode] = useState<'signup' | 'forgot'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const pwdStrength = password.length === 0 ? 0 : password.length < 8 ? 1 : password.length < 12 ? 2 : 3;
  const pwdBarColors = ['transparent', colors.red, colors.gold, colors.green];
  const pwdBarWidth = [0, 33, 66, 100];

  function clearAlerts() { setError(''); setInfo(''); }

  async function handleSignup() {
    clearAlerts();
    if (!name.trim()) { setError('Full name is required.'); return; }
    if (!email.trim()) { setError('Email is required.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    const { data, error: authErr } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { data: { full_name: name.trim() } },
    });
    setLoading(false);
    if (authErr) {
      const msg = authErr.message.toLowerCase();
      if (msg.includes('already')) setError('An account with this email already exists.');
      else setError(authErr.message);
      return;
    }
    if (data?.session) { navigation.replace('Generate'); return; }
    setInfo(`Confirmation link sent to ${email.trim()}. Check your inbox, then sign in.`);
  }

  async function handleForgot() {
    clearAlerts();
    if (!email.trim()) { setError('Enter your email address.'); return; }
    setLoading(true);
    const { error: authErr } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
    setLoading(false);
    if (authErr) { setError(authErr.message); return; }
    setInfo(`Password reset link sent to ${email.trim()}.`);
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>S</Text>
          </View>
          <Text style={styles.brand}>Studio AI</Text>
        </View>

        {/* Features chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll} contentContainerStyle={styles.chips}>
          {['Script', 'Scenes', 'Hook Psychology', 'YouTube SEO', 'Social Captions', '7-Day Plan'].map(f => (
            <View key={f} style={styles.chip}>
              <Text style={styles.chipText}>{f}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Mode tabs — only for signup/forgot */}
        {mode !== 'forgot' && (
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, mode === 'signup' && styles.tabActive]}
              onPress={() => { setMode('signup'); clearAlerts(); }}>
              <Text style={[styles.tabText, mode === 'signup' && styles.tabTextActive]}>Sign Up</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab]}
              onPress={() => navigation.navigate('Login')}>
              <Text style={[styles.tabText]}>Sign In</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Title */}
        <Text style={styles.title}>
          {mode === 'forgot' ? 'Reset password' : 'Create account'}
        </Text>
        <Text style={styles.subtitle}>
          {mode === 'forgot'
            ? "Enter your email and we'll send a reset link."
            : 'Free plan — 3 generations/month. No card needed.'}
        </Text>

        {/* Alerts */}
        {error ? (
          <View style={styles.errorBox}><Text style={styles.errorText}>⚠ {error}</Text></View>
        ) : null}
        {info ? (
          <View style={styles.infoBox}><Text style={styles.infoText}>✓ {info}</Text></View>
        ) : null}

        {/* Form */}
        {!info && (
          <View style={styles.form}>
            {mode === 'signup' && (
              <View style={styles.field}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Arjun Kumar"
                  placeholderTextColor={colors.gray400}
                  value={name}
                  onChangeText={t => { setName(t); clearAlerts(); }}
                  autoCapitalize="words"
                />
              </View>
            )}

            <View style={styles.field}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor={colors.gray400}
                value={email}
                onChangeText={t => { setEmail(t); clearAlerts(); }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {mode === 'signup' && (
              <View style={styles.field}>
                <Text style={styles.label}>
                  Password{' '}
                  <Text style={styles.labelHint}>(min 8 characters)</Text>
                </Text>
                <View style={styles.pwdWrap}>
                  <TextInput
                    style={[styles.input, { paddingRight: 50 }]}
                    placeholder="Create a strong password"
                    placeholderTextColor={colors.gray400}
                    value={password}
                    onChangeText={t => { setPassword(t); clearAlerts(); }}
                    secureTextEntry={!showPwd}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPwd(!showPwd)}>
                    <Text style={styles.eyeIcon}>{showPwd ? '🙈' : '👁'}</Text>
                  </TouchableOpacity>
                </View>
                {password.length > 0 && (
                  <View style={styles.strengthTrack}>
                    <View style={[styles.strengthFill, {
                      width: `${pwdBarWidth[pwdStrength]}%` as any,
                      backgroundColor: pwdBarColors[pwdStrength],
                    }]} />
                  </View>
                )}
              </View>
            )}

            <TouchableOpacity
              style={[styles.submitBtn, loading && styles.submitDisabled]}
              onPress={mode === 'forgot' ? handleForgot : handleSignup}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading
                ? <ActivityIndicator color={colors.white} size="small" />
                : <Text style={styles.submitText}>
                  {mode === 'forgot' ? 'Send reset link →' : 'Create free account →'}
                </Text>}
            </TouchableOpacity>

            {mode === 'signup' && (
              <Text style={styles.terms}>
                By signing up you agree to our Terms of Service and Privacy Policy.
              </Text>
            )}

            {mode === 'forgot' && (
              <TouchableOpacity style={styles.backLink} onPress={() => navigation.navigate('Login')}>
                <Text style={styles.backLinkText}>← Back to sign in</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {info && (
          <TouchableOpacity style={styles.goSignin} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.goSigninText}>→ Go to sign in</Text>
          </TouchableOpacity>
        )}

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },

  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingTop: Platform.OS === 'ios' ? 60 : 40, marginBottom: 20,
  },
  backBtn: { marginRight: 4 },
  backIcon: { fontSize: 20, color: colors.gray600 },
  logoBox: {
    width: 30, height: 30, backgroundColor: colors.black,
    borderRadius: 7, justifyContent: 'center', alignItems: 'center',
  },
  logoText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  brand: { fontSize: 17, fontWeight: '700', color: colors.black, letterSpacing: -0.3 },

  chipsScroll: { marginBottom: 24 },
  chips: { gap: 6, paddingRight: 24 },
  chip: {
    paddingHorizontal: 12, paddingVertical: 5,
    backgroundColor: '#F5F5F5', borderRadius: 20,
    borderWidth: 1, borderColor: colors.gray200,
  },
  chipText: { fontSize: 11, fontWeight: '600', color: colors.gray600 },

  tabs: {
    flexDirection: 'row', backgroundColor: colors.gray100,
    borderRadius: 10, padding: 4, marginBottom: 24, gap: 3,
  },
  tab: { flex: 1, paddingVertical: 9, borderRadius: 7, alignItems: 'center' },
  tabActive: {
    backgroundColor: colors.white,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08, shadowRadius: 3, elevation: 2,
  },
  tabText: { fontSize: 13, fontWeight: '600', color: colors.gray500 },
  tabTextActive: { color: colors.black },

  title: { fontSize: 26, fontWeight: '800', color: colors.black, letterSpacing: -0.6, marginBottom: 6 },
  subtitle: { fontSize: 13, color: colors.gray500, lineHeight: 19, marginBottom: 20 },

  errorBox: {
    backgroundColor: colors.redLight, borderRadius: 8,
    borderWidth: 1, borderColor: '#FCA5A5', padding: 12, marginBottom: 16,
  },
  errorText: { color: colors.red, fontSize: 13, lineHeight: 18 },
  infoBox: {
    backgroundColor: colors.greenLight, borderRadius: 8,
    borderWidth: 1, borderColor: colors.greenBorder, padding: 12, marginBottom: 16,
  },
  infoText: { color: colors.green, fontSize: 13, lineHeight: 18 },

  form: { gap: 16 },
  field: {},
  label: { fontSize: 11, fontWeight: '700', color: colors.black, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 },
  labelHint: { fontSize: 10, color: colors.gray400, textTransform: 'none', letterSpacing: 0, fontWeight: '400' },
  input: {
    backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.gray200,
    borderRadius: 10, paddingVertical: 12, paddingHorizontal: 14,
    fontSize: 15, color: colors.black,
  },
  pwdWrap: { position: 'relative' },
  eyeBtn: { position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' },
  eyeIcon: { fontSize: 16 },
  strengthTrack: { height: 3, backgroundColor: colors.gray100, borderRadius: 2, marginTop: 6, overflow: 'hidden' },
  strengthFill: { height: '100%', borderRadius: 2 },

  submitBtn: {
    backgroundColor: colors.black, borderRadius: 10,
    paddingVertical: 15, alignItems: 'center', marginTop: 4,
  },
  submitDisabled: { opacity: 0.5 },
  submitText: { color: colors.white, fontSize: 15, fontWeight: '700', letterSpacing: -0.3 },

  terms: { fontSize: 11, color: colors.gray400, textAlign: 'center', lineHeight: 16 },

  backLink: { alignItems: 'center', marginTop: 8 },
  backLinkText: { fontSize: 13, color: colors.black, fontWeight: '700', textDecorationLine: 'underline' },

  goSignin: {
    alignSelf: 'center', marginTop: 16, paddingVertical: 12, paddingHorizontal: 24,
    backgroundColor: colors.black, borderRadius: 10,
  },
  goSigninText: { color: colors.white, fontSize: 14, fontWeight: '700' },
});