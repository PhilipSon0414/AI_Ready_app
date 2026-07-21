import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { UNITS, QUESTIONS_PER_UNIT } from '../constants/data';
import { COLORS, FONTS, UNIT_ICONS } from '../constants/theme';
import { useAppStore } from '../store/useAppStore';
import { Button3D, ScreenHeader, StatCard, ProgressRing } from '../components/ui';

export default function UnitsScreen() {
  const navigation = useNavigation<any>();
  const { state } = useAppStore();

  const unitStats = UNITS.map((u) => {
    const p = state.unitProgress[u.id];
    const completed = p?.completed ?? 0;
    const correct = p?.correct ?? 0;
    const pct = Math.min(Math.round((completed / QUESTIONS_PER_UNIT) * 100), 100);
    const accuracy = completed > 0 ? Math.round((correct / completed) * 100) : 0;
    return { unit: u, unlocked: p?.unlocked ?? false, completed, pct, accuracy };
  });

  // 진행 중 단원: 잠금 해제됐지만 아직 완료(100%)하지 않은 첫 단원. 모두 완료면 마지막 해제 단원.
  const current =
    unitStats.find((s) => s.unlocked && s.pct < 100) ??
    [...unitStats].reverse().find((s) => s.unlocked) ??
    unitStats[0];
  const remaining = Math.max(QUESTIONS_PER_UNIT - current.completed, 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        sub={state.streak > 0 ? `${state.streak}일째 달리는 중` : '오늘부터 시작!'}
        title="오늘도 한 문제!"
        right={
          <Button3D color={COLORS.warning} shadowColor={COLORS.warningDark} radius={16}>
            <View style={styles.flameBox}>
              <MaterialCommunityIcons name="fire" size={24} color={COLORS.ink} />
            </View>
          </Button3D>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* 히어로 카드 — 진행 중 단원 */}
        <Button3D
          color={COLORS.primary}
          shadowColor={COLORS.primaryDark}
          radius={26}
          shadowHeight={6}
          onPress={() => navigation.navigate('Quiz', { unitId: current.unit.id })}
        >
          <View style={styles.hero}>
            <View style={styles.heroTop}>
              <ProgressRing
                size={64}
                strokeWidth={6}
                progress={current.pct / 100}
                color="#fff"
                trackColor="rgba(255,255,255,.25)"
              />
              <View style={styles.heroInfo}>
                <Text style={styles.heroLabel}>진행 중 · PART {current.unit.id}</Text>
                <Text style={styles.heroTitle}>{current.unit.title}</Text>
                <Text style={styles.heroSub}>
                  {current.completed > 0
                    ? `정답률 ${current.accuracy}% · ${remaining}문제 남음`
                    : current.unit.subtitle}
                </Text>
              </View>
            </View>
            <View style={styles.heroCta}>
              <Text style={styles.heroCtaText}>이어서 풀기</Text>
            </View>
          </View>
        </Button3D>

        {/* 스탯 3칸 */}
        <View style={styles.statsRow}>
          <StatCard icon="lightning-bolt" iconColor={COLORS.primary} value={String(state.xp)} label="XP" />
          <StatCard icon="fire" iconColor={COLORS.flame} value={`${state.streak}일`} label="연속" />
          <StatCard icon="medal" iconColor={COLORS.warning} value={`${state.badges.length}개`} label="배지" />
        </View>

        {/* 전체 단원 그리드 */}
        <Text style={styles.sectionTitle}>전체 단원</Text>
        <View style={styles.grid}>
          {unitStats.map(({ unit, unlocked, pct, completed }) => {
            const isCurrent = unit.id === current.unit.id && unlocked;
            const isDone = unlocked && pct >= 100;
            return (
              <TouchableOpacity
                key={unit.id}
                style={[
                  styles.tile,
                  isCurrent && styles.tileCurrent,
                  !unlocked && styles.tileLocked,
                ]}
                activeOpacity={unlocked ? 0.7 : 1}
                onPress={() => unlocked && navigation.navigate('Quiz', { unitId: unit.id })}
              >
                <View style={styles.tileHeader}>
                  <MaterialCommunityIcons
                    name={UNIT_ICONS[unit.id] as any}
                    size={24}
                    color={unlocked ? COLORS.primary : COLORS.muted}
                  />
                  {isDone ? (
                    <MaterialCommunityIcons name="check-circle" size={20} color={COLORS.success} />
                  ) : unlocked ? (
                    <Text style={styles.tilePct}>{pct}%</Text>
                  ) : (
                    <MaterialCommunityIcons name="lock" size={20} color={COLORS.faint} />
                  )}
                </View>
                <Text style={[styles.tileTitle, !unlocked && styles.tileTitleLocked]} numberOfLines={1}>
                  {unit.title}
                </Text>
                <View style={styles.tileBarTrack}>
                  {unlocked && completed > 0 && (
                    <View
                      style={[
                        styles.tileBarFill,
                        { width: `${pct}%`, backgroundColor: isDone ? COLORS.success : COLORS.primary },
                      ]}
                    />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  flameBox: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 20, paddingTop: 18, gap: 14 },
  hero: { padding: 20, gap: 16 },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroInfo: { flex: 1 },
  heroLabel: {
    fontSize: 12,
    fontFamily: FONTS.bold,
    color: 'rgba(255,255,255,.7)',
    letterSpacing: 0.72,
  },
  heroTitle: { fontFamily: FONTS.title, fontSize: 21, color: '#fff', marginTop: 2 },
  heroSub: { fontSize: 13, fontFamily: FONTS.regular, color: 'rgba(255,255,255,.75)', marginTop: 2 },
  heroCta: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 13,
    alignItems: 'center',
    boxShadow: '0 4px 0 rgba(0,0,0,.15)',
  },
  heroCtaText: { color: COLORS.primaryDark, fontSize: 15, fontFamily: FONTS.black },
  statsRow: { flexDirection: 'row', gap: 10 },
  sectionTitle: { fontFamily: FONTS.title, fontSize: 17, color: COLORS.ink, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 14,
    gap: 8,
  },
  tileCurrent: { borderColor: COLORS.primary },
  tileLocked: { opacity: 0.6 },
  tileHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tilePct: { fontSize: 12, fontFamily: FONTS.black, color: COLORS.primary },
  tileTitle: { fontSize: 14, fontFamily: FONTS.black, color: COLORS.ink },
  tileTitleLocked: { color: COLORS.muted },
  tileBarTrack: { height: 6, backgroundColor: COLORS.primaryTint, borderRadius: 3, overflow: 'hidden' },
  tileBarFill: { height: 6, borderRadius: 3 },
});
