import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../constants/theme';
import { Button3D } from '../components/ui';

type Props = {
  onLogin: () => void;
  onSignup: () => void;
};

export default function WelcomeScreen({ onLogin, onSignup }: Props) {
  const nav = useNavigation<any>();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.inner} showsVerticalScrollIndicator={false}>
        <View style={styles.spacerTop} />

        {/* 마스코트 + 타이틀 */}
        <View style={styles.mascotBox}>
          <MaterialCommunityIcons name="robot-happy" size={56} color="#fff" />
        </View>
        <Text style={styles.title}>AI Ready</Text>
        <Text style={styles.tagline}>AI 완전 초보부터 코드 마스터까지</Text>

        {/* 핵심 정보 한 줄 */}
        <View style={styles.infoRow}>
          <Text style={styles.infoText}>12문항 진단</Text>
          <View style={styles.infoDot} />
          <Text style={styles.infoText}>3가지 학습법</Text>
          <View style={styles.infoDot} />
          <Text style={styles.infoText}>8단계 레벨</Text>
        </View>

        <View style={styles.spacerMid} />

        {/* CTA */}
        <Button3D
          color={COLORS.primary}
          shadowColor={COLORS.primaryDark}
          radius={16}
          onPress={onSignup}
          style={styles.btnWrap}
        >
          <View style={styles.btnInner}>
            <Text style={styles.primaryBtnText}>시작하기</Text>
          </View>
        </Button3D>

        <TouchableOpacity style={styles.ghostBtn} onPress={onLogin} activeOpacity={0.8}>
          <Text style={styles.ghostBtnText}>이미 계정이 있어요</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.textBtn}
          onPress={() => nav.navigate('DiagnosticIntro')}
        >
          <Text style={styles.textBtnText}>비회원으로 시작하기</Text>
        </TouchableOpacity>

        {/* 바보로봇 코딩 — 컴팩트 링크 */}
        <TouchableOpacity
          style={styles.baboLink}
          onPress={() => nav.navigate('BaboRobot', { stageIndex: 0 })}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons name="robot-outline" size={16} color={COLORS.primaryDark} />
          <Text style={styles.baboLinkText}>바보로봇 코딩 체험하기</Text>
          <View style={styles.newChip}>
            <Text style={styles.newChipText}>NEW</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={16} color={COLORS.faint} />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  inner: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 32,
  },
  spacerTop: { flex: 1.2 },
  spacerMid: { flex: 1 },
  mascotBox: {
    width: 96,
    height: 96,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    boxShadow: `0 6px 0 ${COLORS.primaryDark}`,
  },
  title: { fontSize: 40, fontFamily: FONTS.title, color: COLORS.ink, marginBottom: 10 },
  tagline: {
    fontSize: 15,
    color: COLORS.muted,
    fontFamily: FONTS.bold,
    textAlign: 'center',
    marginBottom: 18,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoText: { fontSize: 13, color: COLORS.faint, fontFamily: FONTS.bold },
  infoDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: COLORS.faint },
  btnWrap: { width: '100%', maxWidth: 380, marginBottom: 10 },
  btnInner: { paddingVertical: 16, alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontSize: 16, fontFamily: FONTS.black },
  ghostBtn: {
    backgroundColor: COLORS.primaryTint,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
  },
  ghostBtnText: { color: COLORS.primaryDark, fontSize: 15, fontFamily: FONTS.black },
  textBtn: { marginTop: 14, paddingVertical: 10, paddingHorizontal: 16, minHeight: 44 },
  textBtnText: {
    color: COLORS.muted,
    fontSize: 14,
    fontFamily: FONTS.bold,
    textDecorationLine: 'underline',
  },
  baboLink: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  baboLinkText: { fontSize: 13, color: COLORS.primaryDark, fontFamily: FONTS.bold },
  newChip: {
    backgroundColor: COLORS.danger,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  newChipText: { fontSize: 9, color: '#fff', fontFamily: FONTS.black, letterSpacing: 0.5 },
});
