import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { C } from '../theme/colors';

interface Props {
  title:       string;
  onMenuPress: () => void;
  right?:      React.ReactNode;
}

export default function ScreenHeader({ title, onMenuPress, right }: Props) {
  return (
    <View style={s.bar}>
      <TouchableOpacity style={s.menu} onPress={onMenuPress} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }} activeOpacity={0.7}>
        <View style={s.line} />
        <View style={[s.line, { width: 16 }]} />
        <View style={s.line} />
      </TouchableOpacity>

      <Text style={s.title}>{title}</Text>

      <View style={s.right}>
        {right ?? <View style={{ width: 36 }} />}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    flexDirection:    'row',
    alignItems:       'center',
    justifyContent:   'space-between',
    paddingTop:       Platform.OS === 'ios' ? 56 : 20,
    paddingBottom:    14,
    paddingHorizontal: 20,
    backgroundColor:  C.white,
    borderBottomWidth: 1,
    borderBottomColor: C.g150,
  },
  menu: { width: 36, height: 36, justifyContent: 'center', gap: 4 },
  line: { height: 2, width: 22, backgroundColor: C.black, borderRadius: 1 },
  title: { fontSize: 16, fontWeight: '700', color: C.black, letterSpacing: -0.3, flex: 1, textAlign: 'center' },
  right: { width: 36, alignItems: 'flex-end' },
});
