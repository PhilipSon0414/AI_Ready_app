import React from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import Svg, { Polyline, Line, Text as SvgText, Circle } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { UNITS, QUESTIONS_PER_UNIT, BADGES } from '../constants/data';
import { COLORS, FONTS, BADGE_ICONS } from '../constants/theme';
import { ScreenHeader, StatCard } from '../components/ui';

const CHART_W = 330;
const CHART_H = 150;
const PAD_X = 30;
const PAD_TOP = 30;
const PAD_BOTTOM = 35;

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

function getLast7Days() {
  const days: { date: string; label: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      date: d.toISOString().split('T')[0],
      label: i === 0 ? '오늘' : WEEKDAYS[d.getDay()],
    });
  }
  return days;
}

export default function DashScreen() {
  const navigation = useNavigation<any>();
  const { state } = useAppStore();
  const days = getLast7Days();

  const xpByDay = days.map((d) => {
    const rec = state.dailyRecords.find((r) => r.date === d.date);
    return rec?.xp ?? 0;
  });
  const maxXp = Math.max(...xpByDay, 1);

  const pointFor = (xp: number, i: number) => {
    const x = PAD_X + (i / 6) * (CHART_W - PAD_X * 2);
    const y = CHART_H - PAD_BOTTOM - (xp / maxXp) * (CHART_H - PAD_TOP - PAD_BOTTOM);
    return { x, y };
  };
  const linePoints = xpByDay.map((xp, i) => {
    const { x, y } = pointFor(xp, i);
    return `${x},${y}`;
  }).join(' ');

  const unitStats = UNITS.map((u) => {
    const p = state.unitProgress[u.id];
    const accuracy = p && p.completed > 0 ? Math.round((p.correct / p.completed) * 100) : 0;
    const progress = p ? Math.min(Math.round((p.completed / QUESTIONS_PER_UNIT) * 100), 100) : 0;
    return { unit: u, accuracy, progress, unlocked: p?.unlocked ?? false, completed: p?.completed ?? 0 };
  });

  const weakUnits = unitStats.filter((s) => s.unlocked && s.completed > 0 && s.accuracy < 70);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader sub="이번 주 학습 기록" title="기록" />

        {/* 스탯 4칸 */}
        <View style={styles.statsRow}>
          <StatCard icon="lightning-bolt" iconColor={COLORS.primary} value={String(state.xp)} label="총 XP" />
          <StatCard icon="star" iconColor={COLORS.warning} value={`Lv.${state.level}`} label="레벨" />
          <StatCard icon="fire" iconColor={COLORS.flame} value={`${state.streak}일`} label="연속" />
          <StatCard icon="medal" iconColor={COLORS.success} value={`${state.badges.length}개`} label="배지" />
        </View>

        {/* 7일 XP 차트 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>7일 XP 추이</Text>
          <View style={styles.chartBox}>
            <Svg width={CHART_W} height={CHART_H}>
              {[0, 0.5, 1].map((ratio, i) => {
                const y = CHART_H - PAD_BOTTOM - ratio * (CHART_H - PAD_TOP - PAD_BOTTOM);
                return (
                  <Line
                    key={i}
                    x1={PAD_X}
                    y1={y}
                    x2={CHART_W - PAD_X}
                    y2={y}
                    stroke={COLORS.border}
                    strokeWidth={1.5}
                  />
                );
              })}
              {xpByDay.some((v) => v > 0) && (
                <Polyline
                  points={linePoints}
                  fill="none"
                  stroke={COLORS.primary}
                  strokeWidth={3}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}
              {xpByDay.map((xp, i) => {
                const { x, y } = pointFor(xp, i);
                const isToday = i === 6;
                return (
                  <Circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={isToday ? 5.5 : 4.5}
                    fill={isToday ? COLORS.primary : '#fff'}
                    stroke={COLORS.primary}
                    strokeWidth={3}
                  />
                );
              })}
              {days.map((d, i) => {
                const x = PAD_X + (i / 6) * (CHART_W - PAD_X * 2);
                const isToday = i === 6;
                return (
                  <SvgText
                    key={i}
                    x={x}
                    y={CHART_H - 10}
                    fontSize={10}
                    fontWeight={isToday ? '900' : '700'}
                    fill={isToday ? COLORS.primary : COLORS.faint}
                    textAnchor="middle"
                  >
                    {d.label}
                  </SvgText>
                );
              })}
            </Svg>
          </View>
        </View>

        {/* 단원별 정답률 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>단원별 정답률</Text>
          {unitStats.map(({ unit, accuracy, unlocked, completed }) => (
            <View key={unit.id} style={styles.barRow}>
              <Text style={[styles.barLabel, !unlocked && styles.barLabelLocked]} numberOfLines={1}>
                {unit.title}
              </Text>
              <View style={styles.barTrack}>
                {unlocked && completed > 0 && (
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${accuracy}%`,
                        backgroundColor: accuracy >= 90 ? COLORS.success : COLORS.primary,
                      },
                    ]}
                  />
                )}
              </View>
              {unlocked ? (
                <Text style={styles.barPct}>{completed > 0 ? `${accuracy}%` : '-'}</Text>
              ) : (
                <View style={styles.barLock}>
                  <MaterialCommunityIcons name="lock" size={14} color={COLORS.faint} />
                </View>
              )}
            </View>
          ))}
        </View>

        {/* 취약 단원 */}
        {weakUnits.map(({ unit, accuracy }) => (
          <View key={unit.id} style={styles.weakCard}>
            <View style={styles.weakIconBox}>
              <MaterialCommunityIcons name="exclamation-thick" size={22} color={COLORS.ink} />
            </View>
            <View style={styles.weakInfo}>
              <Text style={styles.weakTitle}>{unit.title}이 약해요</Text>
              <Text style={styles.weakSub}>정답률 {accuracy}% · 복습을 추천해요</Text>
            </View>
            <TouchableOpacity
              style={styles.reviewBtn}
              onPress={() => navigation.navigate('Home', { screen: 'Quiz', params: { unitId: unit.id } })}
              activeOpacity={0.8}
            >
              <Text style={styles.reviewBtnText}>복습</Text>
            </TouchableOpacity>
          </View>
        ))}

        {/* 획득한 배지 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>획득한 배지</Text>
          {state.badges.length === 0 ? (
            <Text style={styles.noBadge}>아직 배지가 없어요. 퀴즈를 풀어보세요!</Text>
          ) : (
            <View style={styles.badgeWrap}>
              {state.badges.map((id) => {
                const badge = BADGES.find((b) => b.id === id);
                const iconInfo = BADGE_ICONS[id];
                return (
                  <View key={id} style={styles.badgeChip}>
                    <MaterialCommunityIcons
                      name={(iconInfo?.icon ?? 'star') as any}
                      size={16}
                      color={iconInfo?.color ?? COLORS.warning}
                    />
                    <Text style={styles.badgeText}>{badge?.name ?? id}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginTop: 18 },
  card: {
    marginHorizontal: 20,
    marginTop: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 22,
    padding: 16,
    gap: 12,
  },
  cardTitle: { fontFamily: FONTS.title, fontSize: 16, color: COLORS.ink },
  chartBox: { alignItems: 'center' },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  barLabel: { width: 92, fontSize: 12, color: COLORS.body, fontFamily: FONTS.bold },
  barLabelLocked: { color: COLORS.faint },
  barTrack: {
    flex: 1,
    height: 12,
    backgroundColor: COLORS.primaryTint,
    borderRadius: 6,
    overflow: 'hidden',
  },
  barFill: { height: 12, borderRadius: 6 },
  barPct: { width: 36, fontSize: 12, color: COLORS.ink, fontFamily: FONTS.black, textAlign: 'right' },
  barLock: { width: 36, alignItems: 'flex-end' },
  weakCard: {
    marginHorizontal: 20,
    marginTop: 14,
    backgroundColor: COLORS.warningTint,
    borderWidth: 2,
    borderColor: COLORS.warningBorder,
    borderRadius: 22,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  weakIconBox: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: COLORS.warning,
    boxShadow: `0 3px 0 ${COLORS.warningDark}`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weakInfo: { flex: 1 },
  weakTitle: { fontSize: 14, fontFamily: FONTS.black, color: COLORS.ink },
  weakSub: { fontSize: 12, color: COLORS.warningDeep, marginTop: 2, fontFamily: FONTS.bold },
  reviewBtn: {
    backgroundColor: COLORS.ink,
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 14,
  },
  reviewBtnText: { fontSize: 13, fontFamily: FONTS.black, color: '#fff' },
  noBadge: { fontSize: 14, color: COLORS.muted, fontFamily: FONTS.regular },
  badgeWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badgeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primaryTint,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  badgeText: { fontSize: 13, fontFamily: FONTS.black, color: COLORS.primaryDark },
});
