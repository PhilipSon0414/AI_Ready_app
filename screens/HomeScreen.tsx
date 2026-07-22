import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { UNITS } from '../data/questions';
import { getStore, getUnitProgress, getLevelProgress } from '../store/useAppStore';

const LEVEL_CONFIG: Record<number, { name: string; icon: string; color: string; bgColor: string }> = {
  0: { name: 'AI 완전 입문',    icon: '🌿', color: '#78909C', bgColor: '#E9EFFF' },
  1: { name: 'AI 이름만 들어봤어요', icon: '👂', color: '#35C48D', bgColor: '#E6F9F0' },
  2: { name: 'AI 개념 이해 중',  icon: '📖', color: '#42A5F5', bgColor: '#E3F2FD' },
  3: { name: '코딩 첫걸음',     icon: '💻', color: '#AB47BC', bgColor: '#F3E5F5' },
  4: { name: '파이썬 기초',     icon: '🐍', color: '#FF7043', bgColor: '#FBE9E7' },
  5: { name: '데이터 분석 입문', icon: '📊', color: '#FFC531', bgColor: '#FFF7E6' },
  6: { name: '알고리즘 적용',   icon: '⚙️', color: '#EC407A', bgColor: '#FCE4EC' },
  7: { name: '코드 마스터',     icon: '🔥', color: '#8D6E63', bgColor: '#EFEBE9' },
};

export default function HomeScreen() {
  const nav = useNavigation<any>();
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  useFocusEffect(
    useCallback(() => {
      forceUpdate();
    }, [])
  );

  const store = getStore();
  const { xp, streak, unlockedLevels } = store;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>AI Ready</Text>
          <Text style={styles.subtitle}>AI 자격증 대비 학습</Text>
        </View>
        <View style={styles.headerStats}>
          <View style={styles.statChip}>
            <Text style={styles.statChipText}>🔥 {streak}일</Text>
          </View>
          <View style={[styles.statChip, styles.xpChip]}>
            <Text style={[styles.statChipText, styles.xpText]}>⭐ {xp} XP</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* 바보로봇 코딩 안내 배너 */}
        <TouchableOpacity
          style={styles.baboBanner}
          onPress={() => nav.navigate('BaboRobot', { stageIndex: 0 })}
        >
          <Text style={styles.baboBannerEmoji}>🤖</Text>
          <View style={styles.baboBannerText}>
            <Text style={styles.baboBannerTitle}>바보로봇 코딩 — NEW!</Text>
            <Text style={styles.baboBannerDesc}>명령을 주면 그대로 실행하는 바보로봇과 함께{'\n'}알고리즘 사고를 재미있게 배워요!</Text>
          </View>
          <Text style={styles.baboBannerArrow}>›</Text>
        </TouchableOpacity>

        {[0, 1, 2, 3, 4, 5, 6, 7].map((level) => {
          const cfg = LEVEL_CONFIG[level];
          const locked = !unlockedLevels.includes(level);
          const levelUnits = UNITS.filter((u) => u.level === level);
          const lvlProg = getLevelProgress(level);
          const prevLevelProg = level > 0 ? getLevelProgress(level - 1) : null;

          return (
            <View
              key={level}
              style={[
                styles.levelCard,
                locked && styles.levelCardLocked,
                { borderLeftColor: locked ? '#E4E9F8' : cfg.color },
              ]}
            >
              {/* Level header */}
              <View style={styles.levelHeader}>
                <View style={[styles.levelIconBg, { backgroundColor: locked ? '#F1F3FA' : cfg.bgColor }]}>
                  <Text style={styles.levelIcon}>{locked ? '🔒' : cfg.icon}</Text>
                </View>
                <View style={styles.levelTitleGroup}>
                  <Text style={[styles.levelNum, { color: locked ? '#8A93B8' : cfg.color }]}>
                    레벨 {level}
                  </Text>
                  <Text style={[styles.levelName, locked && styles.lockedText]}>{cfg.name}</Text>
                  {locked && level > 0 && (
                    <Text style={styles.lockHint}>이전 레벨 완료 필요 (70% 이상)</Text>
                  )}
                </View>
                <View style={styles.levelRight}>
                  <Text style={[styles.levelProgress, { color: locked ? '#8A93B8' : cfg.color }]}>
                    {lvlProg.completed}/{lvlProg.total}
                  </Text>
                  {!locked && lvlProg.total > 0 && (
                    <Text style={styles.levelAccuracy}>{lvlProg.accuracy}% 정답</Text>
                  )}
                </View>
              </View>

              {/* Level progress bar */}
              {!locked && (
                <View style={styles.levelProgressBarBg}>
                  <View
                    style={[
                      styles.levelProgressBarFill,
                      {
                        backgroundColor: cfg.color,
                        width: lvlProg.total === 0
                          ? '0%'
                          : (`${(lvlProg.completed / lvlProg.total) * 100}%` as any),
                      },
                    ]}
                  />
                </View>
              )}

              {/* Units list */}
              {levelUnits.map((unit) => {
                const prog = getUnitProgress(unit.id);
                const pct = prog.total === 0 ? 0 : (prog.completed / prog.total) * 100;
                const unitDone = prog.completed >= prog.total && prog.total > 0;

                return (
                  <TouchableOpacity
                    key={unit.id}
                    style={[
                      styles.unitRow,
                      locked && styles.unitRowLocked,
                      unitDone && styles.unitRowDone,
                    ]}
                    onPress={() => {
                      if (!locked) {
                        if (unit.unitType === 'baboRobot') {
                          nav.navigate('BaboRobot', { stageIndex: 0 });
                        } else {
                          nav.navigate('StudyMode', { unitId: unit.id });
                        }
                      }
                    }}
                    disabled={locked}
                  >
                    <Text style={[styles.unitIcon, locked && styles.lockedText]}>{unit.icon}</Text>
                    <View style={styles.unitInfo}>
                      <View style={styles.unitTitleRow}>
                        <Text style={[styles.unitTitle, locked && styles.lockedText]}>
                          {unit.title}
                        </Text>
                        {unitDone && <Text style={styles.doneTag}>완료 ✓</Text>}
                      </View>
                      <Text style={[styles.unitDesc, locked && styles.lockedText]}>
                        {unit.description}
                      </Text>
                      <View style={styles.unitProgressRow}>
                        <View style={[styles.unitProgressBg, locked && styles.unitProgressBgLocked]}>
                          <View
                            style={[
                              styles.unitProgressFill,
                              { backgroundColor: locked ? '#8A93B8' : cfg.color, width: `${pct}%` as any },
                            ]}
                          />
                        </View>
                        <Text style={[styles.unitProgressLabel, locked && styles.lockedText]}>
                          {unit.unitType === 'baboRobot' ? '인터랙티브' : `${prog.completed}/${prog.total}`}
                        </Text>
                      </View>
                    </View>
                    {!locked && (
                      <Text style={[styles.arrowIcon, { color: cfg.color }]}>›</Text>
                    )}
                  </TouchableOpacity>
                );
              })}

              {/* Locked overlay note */}
              {locked && level > 0 && (
                <View style={styles.lockedNote}>
                  <Text style={styles.lockedNoteText}>
                    🔒 레벨 {level - 1} 단원을 70% 이상 정답률로 완료하면 잠금 해제됩니다
                  </Text>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F8FF' },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    backgroundColor: '#4D7CFE',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  title: { fontSize: 26, fontFamily: 'Jua_400Regular', color: '#fff' },
  subtitle: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  headerStats: { flexDirection: 'row', gap: 8, paddingBottom: 4 },
  statChip: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  xpChip: { backgroundColor: 'rgba(255,179,0,0.25)' },
  statChipText: { color: '#fff', fontSize: 13, fontFamily: 'NotoSansKR_700Bold' },
  xpText: { color: '#FFE082' },
  scroll: { padding: 16, gap: 16 },
  baboBanner: {
    backgroundColor: '#1B2340',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#7EE8B2',
  },
  baboBannerEmoji: { fontSize: 36 },
  baboBannerText: { flex: 1 },
  baboBannerTitle: { color: '#7EE8B2', fontFamily: 'NotoSansKR_900Black', fontSize: 14, marginBottom: 4 },
  baboBannerDesc: { color: 'rgba(255,255,255,0.75)', fontSize: 12, lineHeight: 18 },
  baboBannerArrow: { color: '#7EE8B2', fontSize: 24, fontFamily: 'NotoSansKR_700Bold' },
  levelCard: {
    borderWidth: 2,
    borderColor: '#E4E9F8',
    backgroundColor: '#fff',
    borderRadius: 18,
    overflow: 'hidden',
    borderLeftWidth: 5,
  },
  levelCardLocked: { opacity: 0.75 },
  levelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  levelIconBg: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  levelIcon: { fontSize: 26 },
  levelTitleGroup: { flex: 1 },
  levelNum: { fontSize: 12, fontFamily: 'NotoSansKR_700Bold', marginBottom: 1 },
  levelName: { fontSize: 17, fontFamily: 'NotoSansKR_900Black', color: '#1B2340' },
  lockHint: { fontSize: 11, color: '#8A93B8', marginTop: 2 },
  lockedText: { color: '#8A93B8' },
  levelRight: { alignItems: 'flex-end' },
  levelProgress: { fontSize: 16, fontFamily: 'NotoSansKR_900Black' },
  levelAccuracy: { fontSize: 11, color: '#8A93B8', marginTop: 2 },
  levelProgressBarBg: {
    height: 6,
    backgroundColor: '#E4E9F8',
    marginHorizontal: 14,
    marginBottom: 8,
    borderRadius: 3,
    overflow: 'hidden',
  },
  levelProgressBarFill: { height: '100%', borderRadius: 3 },
  unitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E4E9F8',
    gap: 12,
  },
  unitRowLocked: { backgroundColor: '#F6F8FF' },
  unitRowDone: { backgroundColor: '#FAFFFE' },
  unitIcon: { fontSize: 28 },
  unitInfo: { flex: 1 },
  unitTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  unitTitle: { fontSize: 14, fontFamily: 'NotoSansKR_700Bold', color: '#1B2340' },
  doneTag: {
    fontSize: 10,
    color: '#35C48D',
    backgroundColor: '#E6F9F0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    fontFamily: 'NotoSansKR_700Bold',
  },
  unitDesc: { fontSize: 12, color: '#8A93B8', marginTop: 2, marginBottom: 6 },
  unitProgressRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  unitProgressBg: {
    flex: 1,
    height: 5,
    backgroundColor: '#E4E9F8',
    borderRadius: 3,
    overflow: 'hidden',
  },
  unitProgressBgLocked: { backgroundColor: '#E4E9F8' },
  unitProgressFill: { height: '100%', borderRadius: 3 },
  unitProgressLabel: { fontSize: 11, color: '#8A93B8', minWidth: 32, textAlign: 'right' },
  arrowIcon: { fontSize: 24, fontWeight: '300' },
  lockedNote: {
    margin: 12,
    marginTop: 4,
    backgroundColor: '#F1F3FA',
    borderRadius: 10,
    padding: 10,
  },
  lockedNoteText: { fontSize: 12, color: '#8A93B8', textAlign: 'center' },
});
