import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, ScrollView,
  StyleSheet, Platform, Clipboard, ActivityIndicator,
} from 'react-native';
import { C } from '../theme/colors';

// ─── Typography ────────────────────────────────────────────────────────────────
export const T = StyleSheet.create({
  h1:     { fontSize: 26, fontWeight: '800', color: C.black, letterSpacing: -0.6, lineHeight: 32 },
  h2:     { fontSize: 20, fontWeight: '700', color: C.black, letterSpacing: -0.4 },
  h3:     { fontSize: 16, fontWeight: '700', color: C.black, letterSpacing: -0.3 },
  body:   { fontSize: 14, color: C.g600, lineHeight: 20 },
  caption:{ fontSize: 12, color: C.g500, lineHeight: 17 },
  label:  { fontSize: 11, fontWeight: '700', color: C.black, textTransform: 'uppercase', letterSpacing: 0.8 },
  mono:   { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 12, color: C.g600 },
});

// ─── Surface card ──────────────────────────────────────────────────────────────
export function Card({
  children, style = {}, padded = true,
}: { children: React.ReactNode; style?: object; padded?: boolean }) {
  return (
    <View style={[card.base, padded && card.pad, style]}>
      {children}
    </View>
  );
}
const card = StyleSheet.create({
  base: {
    backgroundColor: C.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.g200,
  },
  pad: { padding: 18 },
});

// ─── Section label ─────────────────────────────────────────────────────────────
export function SectionLabel({ children }: { children: string }) {
  return (
    <Text style={[T.label, { color: C.g500, marginBottom: 8, marginTop: 4 }]}>
      {children}
    </Text>
  );
}

// ─── Copy button ───────────────────────────────────────────────────────────────
export function CopyBtn({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <TouchableOpacity
      style={[cp.btn, done && cp.done]}
      onPress={() => { Clipboard.setString(text || ''); setDone(true); setTimeout(() => setDone(false), 2000); }}
      activeOpacity={0.75}
    >
      <Text style={[cp.txt, done && cp.doneTxt]}>{done ? '✓' : label}</Text>
    </TouchableOpacity>
  );
}
const cp = StyleSheet.create({
  btn:    { paddingVertical: 5, paddingHorizontal: 12, borderRadius: 8, backgroundColor: C.g100, borderWidth: 1, borderColor: C.g200 },
  done:   { backgroundColor: C.greenLight, borderColor: C.greenBorder },
  txt:    { fontSize: 11, fontWeight: '600', color: C.g600, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  doneTxt:{ color: C.green },
});

// ─── Pill chip ─────────────────────────────────────────────────────────────────
export function Chip({
  label, color = C.black, bg = C.g100, border = C.g200,
}: { label: string; color?: string; bg?: string; border?: string }) {
  return (
    <View style={{ backgroundColor: bg, borderRadius: 6, paddingVertical: 3, paddingHorizontal: 9, borderWidth: 1, borderColor: border, margin: 2 }}>
      <Text style={{ fontSize: 11, fontWeight: '600', color, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>{label}</Text>
    </View>
  );
}

// ─── Inline Select ─────────────────────────────────────────────────────────────
export function Select({
  label, options, value, onChange, disabled = false,
}: {
  label: string;
  options: string[] | { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const items = options.map((o: any) => typeof o === 'string' ? { value: o, label: o } : o);
  const selected = items.find(i => i.value === value) || items[0];

  return (
    <View style={[sel.wrap, { zIndex: open ? 999 : 1 }]}>
      <Text style={T.label}>{label}</Text>
      <TouchableOpacity
        style={[sel.trigger, disabled && { opacity: 0.45 }]}
        onPress={() => !disabled && setOpen(v => !v)}
        activeOpacity={0.8}
      >
        <Text style={sel.val}>{selected?.label}</Text>
        <Text style={{ fontSize: 9, color: C.g400 }}>{open ? '▲' : '▼'}</Text>
      </TouchableOpacity>
      {open && (
        <View style={sel.drop}>
          <ScrollView nestedScrollEnabled style={{ maxHeight: 200 }}>
            {items.map(it => (
              <TouchableOpacity
                key={it.value}
                style={[sel.opt, it.value === value && sel.optActive]}
                onPress={() => { onChange(it.value); setOpen(false); }}
              >
                <Text style={[sel.optTxt, it.value === value && sel.optActiveTxt]}>{it.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}
const sel = StyleSheet.create({
  wrap:       { marginBottom: 16 },
  trigger:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1.5, borderColor: C.g200, borderRadius: 12, paddingVertical: 13, paddingHorizontal: 15, backgroundColor: C.white, marginTop: 7 },
  val:        { fontSize: 14, color: C.black, flex: 1 },
  drop:       { position: 'absolute', top: '100%', left: 0, right: 0, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.g200, borderRadius: 12, marginTop: 3, shadowColor: C.shadowColor, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 10 },
  opt:        { paddingVertical: 12, paddingHorizontal: 15, borderBottomWidth: 1, borderBottomColor: C.g100 },
  optActive:  { backgroundColor: C.g50 },
  optTxt:     { fontSize: 14, color: C.g700 },
  optActiveTxt:{ color: C.black, fontWeight: '600' },
});

// ─── Field input ───────────────────────────────────────────────────────────────
export function Field({
  label, value, onChange, placeholder = '', multiline = false,
  required = false, disabled = false, hint = '',
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; multiline?: boolean; required?: boolean;
  disabled?: boolean; hint?: string;
}) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={[T.label, { marginBottom: 7 }]}>
        {label}{required && <Text style={{ color: C.gold }}> *</Text>}
      </Text>
      <TextInput
        style={[
          fi.input,
          multiline && { height: 100, textAlignVertical: 'top', paddingTop: 12 },
          disabled && { opacity: 0.45 },
        ]}
        placeholder={placeholder}
        placeholderTextColor={C.g300}
        value={value}
        onChangeText={onChange}
        multiline={multiline}
        editable={!disabled}
      />
      {!!hint && <Text style={[T.caption, { marginTop: 5, color: C.g400 }]}>{hint}</Text>}
    </View>
  );
}
const fi = StyleSheet.create({
  input: {
    borderWidth: 1.5, borderColor: C.g200, borderRadius: 12,
    paddingVertical: 13, paddingHorizontal: 15,
    fontSize: 15, color: C.black, backgroundColor: C.white,
  },
});

// ─── Primary button ────────────────────────────────────────────────────────────
export function PrimaryBtn({
  label, onPress, loading = false, disabled = false, icon = '',
}: { label: string; onPress: () => void; loading?: boolean; disabled?: boolean; icon?: string }) {
  const off = disabled || loading;
  return (
    <TouchableOpacity
      style={[btn.base, off && btn.off]}
      onPress={onPress}
      disabled={off}
      activeOpacity={0.85}
    >
      {loading
        ? <ActivityIndicator color={C.white} size="small" />
        : <>{!!icon && <Text style={{ fontSize: 16, marginRight: 8 }}>{icon}</Text>}
           <Text style={btn.txt}>{label}</Text></>
      }
    </TouchableOpacity>
  );
}
const btn = StyleSheet.create({
  base: { backgroundColor: C.black, borderRadius: 14, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  off:  { opacity: 0.4 },
  txt:  { color: C.white, fontSize: 15, fontWeight: '700', letterSpacing: -0.3 },
});

// ─── Ghost button ──────────────────────────────────────────────────────────────
export function GhostBtn({
  label, onPress, color = C.black,
}: { label: string; onPress: () => void; color?: string }) {
  return (
    <TouchableOpacity style={[ghost.base, { borderColor: color + '30' }]} onPress={onPress} activeOpacity={0.8}>
      <Text style={[ghost.txt, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}
const ghost = StyleSheet.create({
  base: { borderWidth: 1.5, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  txt:  { fontSize: 14, fontWeight: '600', letterSpacing: -0.2 },
});

// ─── Info / Error / Success alert ─────────────────────────────────────────────
export function Alert({
  type, text,
}: { type: 'error' | 'success' | 'info'; text: string }) {
  const map = {
    error:   { bg: C.redLight,   border: C.redBorder,   color: C.red,   icon: '⚠' },
    success: { bg: C.greenLight, border: C.greenBorder,  color: C.green, icon: '✓' },
    info:    { bg: C.blueLight,  border: C.blueBorder,   color: C.blue,  icon: 'ℹ' },
  };
  const s = map[type];
  return (
    <View style={{ backgroundColor: s.bg, borderRadius: 12, borderWidth: 1, borderColor: s.border, padding: 14, flexDirection: 'row', gap: 10, marginBottom: 16 }}>
      <Text style={{ fontSize: 13, color: s.color }}>{s.icon}</Text>
      <Text style={{ fontSize: 13, color: s.color, flex: 1, lineHeight: 19 }}>{text}</Text>
    </View>
  );
}

// ─── List row (settings style) ─────────────────────────────────────────────────
export function ListRow({
  icon, label, value, onPress, chevron = true, danger = false, bottom = true,
}: { icon?: string; label: string; value?: string; onPress?: () => void; chevron?: boolean; danger?: boolean; bottom?: boolean }) {
  const Row = onPress ? TouchableOpacity : View;
  return (
    <Row
      style={[lr.row, !bottom && { borderBottomWidth: 0 }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {!!icon && (
        <View style={lr.iconWrap}>
          <Text style={{ fontSize: 16 }}>{icon}</Text>
        </View>
      )}
      <Text style={[lr.label, danger && { color: C.red }]}>{label}</Text>
      {!!value && <Text style={lr.value} numberOfLines={1}>{value}</Text>}
      {chevron && onPress && <Text style={lr.chevron}>›</Text>}
    </Row>
  );
}
const lr = StyleSheet.create({
  row:      { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: C.g100, backgroundColor: C.white },
  iconWrap: { width: 32, height: 32, borderRadius: 9, backgroundColor: C.g100, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  label:    { flex: 1, fontSize: 15, color: C.black, fontWeight: '500' },
  value:    { fontSize: 13, color: C.g400, marginRight: 8, maxWidth: 120 },
  chevron:  { fontSize: 20, color: C.g300, fontWeight: '300' },
});