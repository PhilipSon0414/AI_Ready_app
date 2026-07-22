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
        {/* 바보로봇 코딩 안내 배너 — 최상단 */}
        <TouchableOpacity
          style={styles.baboBanner}
          onPress={() => nav.navigate('BaboRobot', { stageIndex: 0 })}
          activeOpacity={0.85}
        >
          <View style={styles.baboBannerIconBox}>
            <MaterialCommunityIcons name="robot" size={22} color={COLORS.ink} />
          </View>
          <View style={styles.baboBannerBody}>
            <Text style={styles.baboBannerTitle}>바보로봇 코딩 — NEW!</Text>
            <Text style={styles.baboBannerDesc}>
              명령을 그대로만 따르는 바보로봇과 함께{'\n'}알고리즘 사고를 재미있게 배워요!
            </Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#7EE8B2" />
        </TouchableOpacity>

        {/* 마스코트 + 타이틀 */}
        <View style={styles.mascotBox}>
          <MaterialCommunityIcons name="robot-happy" size={64} color="#fff" />
        </View>
        <Text style={styles.title}>AI Ready</Text>
        <Text style={styles.tagline}>AI 완전 초보부터{'\n'}코드 마스터까지</Text>

        {/* 스탯 3칸 */}
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <MaterialCommunityIcons name="target" size={26} color={COLORS.danger} />
            <Text style={styles.cardValue}>12문항</Text>
            <Text style={styles.cardLabel}>진단</Text>
          </View>
          <View style={styles.card}>
            <MaterialCommunityIcons name="note-edit-outline" size={26} color={COLORS.primary} />
            <Text style={styles.cardValue}>3가지</Text>
            <Text style={styles.cardLabel}>학습법</Text>
          </View>
          <View style={styles.card}>
            <MaterialCommunityIcons name="trophy-outline" size={26} color={COLORS.warning} />
            <Text style={styles.cardValue}>8단계</Text>
            <Text style={styles.cardLabel}>레벨</Text>
          </View>
        </View>

        {/* CTA */}
        <Button3D
          color={COLORS.primary}
          shadowColor={COLORS.primaryDark}
          radius={16}
          onPress={onSignup}
          style={styles.btnWrap}
        >
          <View style={styles.btnInner}>
            <Text style={styles.primaryBtnText}>회원가입</Text>
          </View>
        </Button3D>

        <TouchableOpacity style={styles.secondaryBtn} onPress={onLogin} activeOpacity={0.85}>
          <Text style={styles.secondaryBtnText}>로그인</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.textBtn}
          onPress={() => nav.navigate('DiagnosticIntro')}
        >
          <Text style={styles.textBtnText}>비회원으로 시작하기</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingTop: 40,
    paddingBottom: 40,
  },
  baboBanner: {
    backgroundColor: COLORS.ink,
    borderRadius: 22,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
    gap: 12,
    marginBottom: 36,
    boxShadow: `0 5px 0 ${COLORS.inkDark}`,
  },
  baboBannerIconBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#7EE8B2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  baboBannerBody: { flex: 1 },
  baboBannerTitle: { color: '#7EE8B2', fontFamily: FONTS.black, fontSize: 13, marginBottom: 4 },
  baboBannerDesc: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    lineHeight: 17,
    fontFamily: FONTS.regular,
  },
  mascotBox: {
    width: 112,
    height: 112,
    borderRadius: 34,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    boxShadow: `0 7px 0 ${COLORS.primaryDark}`,
  },
  title: { fontSize: 38, fontFamily: FONTS.title, color: COLORS.ink, marginBottom: 8 },
  tagline: {
    fontSize: 16,
    color: COLORS.muted,
    fontFamily: FONTS.bold,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 36,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 36,
    width: '100%',
    maxWidth: 380,
  },
  card: {
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: 'center',
    flex: 1,
    gap: 4,
  },
  cardValue: { fontSize: 15, fontFamily: FONTS.black, color: COLORS.ink },
  cardLabel: { fontSize: 11, color: COLORS.muted, fontFamily: FONTS.bold },
  btnWrap: { width: '100%', maxWidth: 380, marginBottom: 12 },
  btnInner: { paddingVertical: 15, alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontSize: 16, fontFamily: FONTS.black },
  secondaryBtn: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: COLORS.primary,
  },
  secondaryBtnText: { color: COLORS.primaryDark, fontSize: 16, fontFamily: FONTS.black },
  textBtn: { marginTop: 20, paddingVertical: 12, paddingHorizontal: 16, minHeight: 44 },
  textBtnText: {
    color: COLORS.muted,
    fontSize: 14,
    fontFamily: FONTS.bold,
    textDecorationLine: 'underline',
  },
});
