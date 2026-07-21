import React from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { UNITS, BADGES, LEVEL_XP_THRESHOLD } from '../constants/data';
import { COLORS, FONTS, UNIT_ICONS, BADGE_ICONS } from '../constants/theme';
import { ScreenHeader } from '../components/ui';

export default function StatsScreen() {
  const { state } = useAppStore();

  const totalAnswered = Object.values(state.unitProgress).reduce((sum, p) => sum + p.total, 0);
  const totalCorrect = Object.values(state.unitProgress).reduce((sum, p) => sum + p.correct, 0);
  const overallAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
  const xpToNext = LEVEL_XP_THRESHOLD - (state.xp % LEVEL_XP_THRESHOLD);
  const levelProgress = ((state.xp % LEVEL_XP_THRESHOLD) / LEVEL_XP_THRESHOLD) * 100;

  const stats: { value: string; label: string }[] = [
    { value: String(state.xp), label: '총 XP' },
    { value: String(totalAnswered), label: '푼 문제' },
    { value: String(totalCorrect), label: '정답' },
    { value: `${overallAccuracy}%`, label: '정답률' },
    { value: `${state.streak}일`, label: '연속 학습' },
    { value: String(state.wrongAnswers.length), label: '오답 누적' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader sub="차곡차곡 쌓이는 중" title="내 통계" />

        {/* 레벨 카드 */}
        <View style={styles.levelCard}>
          <View style={styles.levelRow}>
            <View style={styles.levelTitleRow}>
              <MaterialCommunityIcons name="star" size={24} color={COLORS.warning} />
              <Text style={styles.levelTitle}>레벨 {state.level}</Text>
            </View>
            <Text style={styles.levelSub}>다음 레벨까지 {xpToNext} XP</Text>
          </View>
          <View style={styles.levelBarTrack}>
            <View style={[styles.levelBarFill, { width: `${levelProgress}%` }]} />
          </View>
        </View>

        {/* 스탯 그리드 3열 ×2행 */}
        <View style={styles.statsGrid}>
          {stats.map((s) => (
            <View key={s.label} style={styles.statCell}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* 단원별 상세 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>단원별 상세</Text>
          {UNITS.map((u) => {
            const p = state.unitProgress[u.id];
            const unlocked = p?.unlocked ?? false;
            const accuracy = p && p.completed > 0 ? Math.round((p.correct / p.completed) * 100) : 0;
            const good = accuracy >= 70;
            return (
              <View key={u.id} style={[styles.unitRow, !unlocked && styles.unitRowLocked]}>
                <MaterialCommunityIcons
                  name={UNIT_ICONS[u.id] as any}
                  size={22}
                  color={unlocked ? COLORS.primary : COLORS.muted}
                />
                <View style={styles.unitInfo}>
                  <Text style={[styles.unitName, !unlocked && styles.unitNameLocked]}>{u.title}</Text>
                  <Text style={styles.unitStat}>
                    {unlocked && p ? `${p.correct}/${p.completed} 정답` : '잠금'}
                  </Text>
                </View>
                {unlocked && p && p.completed > 0 ? (
                  <View style={[styles.accuracyChip, good ? styles.accuracyGood : styles.accuracyBad]}>
                    <Text style={[styles.accuracyText, { color: good ? COLORS.successDark : COLORS.dangerDark }]}>
                      {accuracy}%
                    </Text>
                  </View>
                ) : !unlocked ? (
                  <MaterialCommunityIcons name="lock" size={18} color={COLORS.faint} />
                ) : null}
              </View>
            );
          })}
        </View>

        {/* 배지 컬렉션 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>배지 컬렉션</Text>
          <View style={styles.badgeGrid}>
            {BADGES.map((badge) => {
              const earned = state.badges.includes(badge.id);
              const iconInfo = BADGE_ICONS[badge.id];
              return (
                <View key={badge.id} style={[styles.badgeItem, !earned && styles.badgeLocked]}>
                  <MaterialCommunityIcons
                    name={(iconInfo?.icon ?? 'star') as any}
                    size={28}
                    color={earned ? iconInfo?.color ?? COLORS.warning : COLORS.faint}
                  />
                  <Text style={[styles.badgeName, !earned && styles.badgeNameLocked]}>{badge.name}</Text>
                  <Text style={[styles.badgeCondition, !earned && styles.badgeConditionLocked]}>
                    {badge.condition}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingBottom: 20 },
  levelCard: {
    marginHorizontal: 20,
    marginTop: 18,
    backgroundColor: COLORS.primary,
    borderRadius: 26,
    padding: 20,
    gap: 12,
    boxShadow: `0 6px 0 ${COLORS.primaryDark}`,
  },
  levelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  levelTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  levelTitle: { fontFamily: FONTS.title, fontSize: 20, color: '#fff' },
  levelSub: { fontSize: 13, fontFamily: FONTS.bold, color: 'rgba(255,255,255,.75)' },
  levelBarTrack: {
    height: 14,
    backgroundColor: 'rgba(255,255,255,.25)',
    borderRadius: 7,
    overflow: 'hidden',
  },
  levelBarFill: { height: 14, backgroundColor: COLORS.warning, borderRadius: 7 },
  statsGrid: {
    marginHorizontal: 20,
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCell: {
    width: '31%',
    flexGrow: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 2,
  },
  statValue: { fontSize: 20, fontFamily: FONTS.black, color: COLORS.ink },
  statLabel: { fontSize: 11, fontFamily: FONTS.bold, color: COLORS.muted },
  card: {
    marginHorizontal: 20,
    marginTop: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 22,
    padding: 16,
    gap: 14,
  },
  cardTitle: { fontFamily: FONTS.title, fontSize: 16, color: COLORS.ink },
  unitRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  unitRowLocked: { opacity: 0.55 },
  unitInfo: { flex: 1 },
  unitName: { fontSize: 14, fontFamily: FONTS.black, color: COLORS.ink },
  unitNameLocked: { color: COLORS.muted },
  unitStat: { fontSize: 12, color: COLORS.muted, marginTop: 1, fontFamily: FONTS.regular },
  accuracyChip: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  accuracyGood: { backgroundColor: COLORS.successTint },
  accuracyBad: { backgroundColor: COLORS.dangerTint },
  accuracyText: { fontSize: 13, fontFamily: FONTS.black },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badgeItem: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: COLORS.primaryTint,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  badgeLocked: { backgroundColor: COLORS.badgeLockedBg, opacity: 0.6 },
  badgeName: { fontSize: 13, fontFamily: FONTS.black, color: COLORS.ink, textAlign: 'center' },
  badgeNameLocked: { color: COLORS.muted },
  badgeCondition: { fontSize: 11, color: COLORS.muted, textAlign: 'center', fontFamily: FONTS.bold },
  badgeConditionLocked: { color: COLORS.faint },
});
