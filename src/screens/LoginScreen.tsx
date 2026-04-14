import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, StatusBar,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { C } from '../theme/colors';
import { Alert } from '../components/ui';

interface Props { navigation: any; }

export default function LoginScreen({ navigation }: Props) {
  const [mode,    setMode]    = useState<'login' | 'signup' | 'forgot'>('login');
  const [email,   setEmail]   = useState('');
  const [password,setPassword]= useState('');
  const [name,    setName]    = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [info,    setInfo]    = useState('');
  const [showPwd, setShowPwd] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigation.replace('App');
    });
  }, []);

  const pwdStrength = password.length === 0 ? 0 : password.length < 8 ? 1 : password.length < 12 ? 2 : 3;
  const pwdColors   = ['transparent', C.red, C.gold, C.green];

  function clear() { setError(''); setInfo(''); }

  async function handleLogin() {
    clear();
    if (!email.trim()) { setError('Email is required.'); return; }
    if (!password)     { setError('Password is required.'); return; }
    setLoading(true);
    const { error: e } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    setLoading(false);
    if (e) {
      const m = e.message.toLowerCase();
      setError(m.includes('invalid') ? 'Incorrect email or password.' : m.includes('confirmed') ? 'Please confirm your email first.' : e.message);
      return;
    }
    navigation.replace('App');
  }

  async function handleSignup() {
    clear();
    if (!name.trim())        { setError('Full name is required.'); return; }
    if (!email.trim())       { setError('Email is required.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    const { data, error: e } = await supabase.auth.signUp({ email: email.trim().toLowerCase(), password, options: { data: { full_name: name.trim() } } });
    setLoading(false);
    if (e) { const m = e.message.toLowerCase(); setError(m.includes('already') ? 'Account already exists. Sign in instead.' : e.message); return; }
    if (data?.session) { navigation.replace('App'); return; }
    setInfo(`Confirmation link sent to ${email.trim()}. Check your inbox then sign in.`);
    setMode('login');
  }

  async function handleForgot() {
    clear();
    if (!email.trim()) { setError('Enter your email address.'); return; }
    setLoading(true);
    const { error: e } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
    setLoading(false);
    if (e) { setError(e.message); return; }
    setInfo(`Password reset link sent to ${email.trim()}.`);
  }

  const submitAction = mode === 'login' ? handleLogin : mode === 'signup' ? handleSignup : handleForgot;
  const submitLabel  = mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Free Account' : 'Send Reset Link';

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        {/* Logo */}
        <View style={s.logoArea}>
          <View style={s.logo}><Text style={s.logoTxt}>S</Text></View>
          <Text style={s.brand}>Studio AI</Text>
          <Text style={s.tagline}>Your content, researched & written in 90s</Text>
        </View>

        {/* Mode tabs */}
        {mode !== 'forgot' && (
          <View style={s.tabs}>
            {(['login', 'signup'] as const).map(m => (
              <TouchableOpacity key={m} style={[s.tab, mode === m && s.tabActive]} onPress={() => { setMode(m); clear(); }} activeOpacity={0.8}>
                <Text style={[s.tabTxt, mode === m && s.tabTxtActive]}>{m === 'login' ? 'Sign In' : 'Sign Up'}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Title */}
        <Text style={s.formTitle}>
          {mode === 'login' ? 'Welcome back' : mode === 'signup' ? 'Create account' : 'Reset password'}
        </Text>
        <Text style={s.formSub}>
          {mode === 'login' ? 'Sign in to your AI content pipeline.' :
           mode === 'signup' ? 'Free plan — 3 generations/month. No card needed.' :
           "Enter your email and we'll send a reset link."}
        </Text>

        {/* Alerts */}
        {!!error && <Alert type="error"   text={error} />}
        {!!info  && <Alert type="success" text={info}  />}

        {!info && (
          <View style={s.form}>
            {mode === 'signup' && (
              <View style={s.fieldWrap}>
                <Text style={s.label}>Full Name</Text>
                <TextInput style={s.input} placeholder="Arjun Kumar" placeholderTextColor={C.g300}
                  value={name} onChangeText={t => { setName(t); clear(); }} autoCapitalize="words" />
              </View>
            )}

            <View style={s.fieldWrap}>
              <Text style={s.label}>Email Address</Text>
              <TextInput style={s.input} placeholder="you@example.com" placeholderTextColor={C.g300}
                value={email} onChangeText={t => { setEmail(t); clear(); }}
                keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
            </View>

            {mode !== 'forgot' && (
              <View style={s.fieldWrap}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <Text style={s.label}>Password</Text>
                  {mode === 'login' && (
                    <TouchableOpacity onPress={() => setMode('forgot')}>
                      <Text style={s.forgotLink}>Forgot?</Text>
                    </TouchableOpacity>
                  )}
                </View>
                <View>
                  <TextInput style={[s.input, { paddingRight: 52 }]}
                    placeholder={mode === 'signup' ? 'Min. 8 characters' : '••••••••'}
                    placeholderTextColor={C.g300}
                    value={password} onChangeText={t => { setPassword(t); clear(); }}
                    secureTextEntry={!showPwd} autoCapitalize="none" />
                  <TouchableOpacity style={s.eye} onPress={() => setShowPwd(v => !v)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Text style={{ fontSize: 16 }}>{showPwd ? '🙈' : '👁'}</Text>
                  </TouchableOpacity>
                </View>
                {mode === 'signup' && password.length > 0 && (
                  <View style={{ height: 3, backgroundColor: C.g100, borderRadius: 2, marginTop: 6, overflow: 'hidden' }}>
                    <View style={{ height: '100%', backgroundColor: pwdColors[pwdStrength], width: `${[0,33,66,100][pwdStrength]}%`, borderRadius: 2 }} />
                  </View>
                )}
              </View>
            )}

            {/* Submit */}
            <TouchableOpacity style={[s.submit, loading && { opacity: 0.5 }]} onPress={submitAction} disabled={loading} activeOpacity={0.88}>
              {loading
                ? <ActivityIndicator color={C.white} size="small" />
                : <Text style={s.submitTxt}>{submitLabel} →</Text>}
            </TouchableOpacity>

            {mode === 'signup' && (
              <Text style={s.terms}>By signing up you agree to our Terms of Service.</Text>
            )}

            {mode === 'forgot' && (
              <TouchableOpacity style={{ alignItems: 'center', marginTop: 12 }} onPress={() => { setMode('login'); clear(); }}>
                <Text style={{ fontSize: 13, color: C.g500, fontWeight: '600' }}>← Back to sign in</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Stats strip */}
        <View style={s.statsRow}>
          {[['13', 'AI Agents'], ['90s', 'Full Pipeline'], ['Free', 'To Start']].map(([n, l]) => (
            <View key={l} style={s.stat}>
              <Text style={s.statNum}>{n}</Text>
              <Text style={s.statLbl}>{l}</Text>
            </View>
          ))}
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: C.white },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },

  logoArea: { alignItems: 'center', paddingTop: Platform.OS === 'ios' ? 70 : 48, paddingBottom: 36 },
  logo:     { width: 56, height: 56, backgroundColor: C.black, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  logoTxt:  { fontSize: 26, fontWeight: '800', color: C.white },
  brand:    { fontSize: 22, fontWeight: '800', color: C.black, letterSpacing: -0.5, marginBottom: 4 },
  tagline:  { fontSize: 13, color: C.g500, letterSpacing: -0.1 },

  tabs:       { flexDirection: 'row', backgroundColor: C.g100, borderRadius: 14, padding: 4, marginBottom: 24, gap: 4 },
  tab:        { flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: 'center' },
  tabActive:  { backgroundColor: C.white, shadowColor: C.black, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3, elevation: 2 },
  tabTxt:     { fontSize: 14, fontWeight: '600', color: C.g500 },
  tabTxtActive:{ color: C.black, fontWeight: '700' },

  formTitle: { fontSize: 24, fontWeight: '800', color: C.black, letterSpacing: -0.6, marginBottom: 6 },
  formSub:   { fontSize: 13, color: C.g500, lineHeight: 19, marginBottom: 22 },

  form:      { gap: 0 },
  fieldWrap: { marginBottom: 18 },
  label:     { fontSize: 12, fontWeight: '700', color: C.g700, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 },
  input:     { borderWidth: 1.5, borderColor: C.g200, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 16, fontSize: 15, color: C.black, backgroundColor: C.white },
  eye:       { position: 'absolute', right: 14, top: 0, bottom: 0, justifyContent: 'center' },
  forgotLink:{ fontSize: 12, color: C.g500, fontWeight: '600', textDecorationLine: 'underline' },

  submit:    { backgroundColor: C.black, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  submitTxt: { color: C.white, fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  terms:     { fontSize: 11, color: C.g400, textAlign: 'center', marginTop: 12, lineHeight: 16 },

  statsRow:  { flexDirection: 'row', justifyContent: 'space-around', marginTop: 36, paddingTop: 24, borderTopWidth: 1, borderTopColor: C.g150 },
  stat:      { alignItems: 'center' },
  statNum:   { fontSize: 22, fontWeight: '800', color: C.black, letterSpacing: -0.5 },
  statLbl:   { fontSize: 11, color: C.g500, marginTop: 2 },
});