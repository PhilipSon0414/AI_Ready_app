import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getStats, getUnitProgress } from '../store/useAppStore';
import { UNITS } from '../data/questions';

export default function DashScreen() {
  const [stats, setStats] = React.useState(getStats());

  useFocusEffect(
    useCallback(() => {
      setStats(getStats());
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>대시보드</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.row}>
          <StatCard emoji="🎯" label="전체 정답률" value={`${stats.accuracy}%`} color="#4D7CFE" />
          <StatCard emoji="🔥" label="학습 스트릭" value={`${stats.streak}일`} color="#FF6B5A" />
        </View>
        <View style={styles.row}>
          <StatCard emoji="📝" label="총 문제 수" value={`${stats.total}`} color="#4ECDC4" />
          <StatCard emoji="✅" label="맞힌 문제" value={`${stats.correct}`} color="#45B7D1" />
        </View>

        <Text style={styles.sectionTitle}>단원별 현황</Text>
        {UNITS.map((unit) => {
          const s = stats.byUnit[unit.id] ?? { correct: 0, total: 0 };
          const prog = getUnitProgress(unit.id);
          const acc = s.total === 0 ? 0 : Math.round((s.correct / s.total) * 100);
          const studyPct = prog.total === 0 ? 0 : (prog.completed / prog.total) * 100;
          return (
            <View key={unit.id} style={styles.unitCard}>
              <View style={styles.unitHeader}>
                <Text style={styles.unitIcon}>{unit.icon}</Text>
                <View style={styles.unitInfo}>
                  <Text style={styles.unitName}>{unit.title}</Text>
                  <Text style={styles.unitMeta}>
                    풀이 {s.total}회 · 정답률 {acc}%
                  </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: acc >= 80 ? '#E6F9F0' : '#E9EFFF' }]}>
                  <Text style={[styles.badgeText, { color: acc >= 80 ? '#1E9A6C' : '#3A61D9' }]}>
                    {acc}%
                  </Text>
                </View>
              </View>
              <View style={styles.progressRow}>
                <View style={styles.progressBg}>
                  <View style={[styles.progressFill, { width: `${studyPct}%` as any }]} />
                </View>
                <Text style={styles.progressLabel}>
                  {prog.completed}/{prog.total} 완료
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({
  emoji,
  label,
  value,
  color,
}: {
  emoji: string;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <View style={[styles.statCard, { borderTopColor: color }]}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F8FF' },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    backgroundColor: '#4D7CFE',
  },
  title: { fontSize: 22, fontFamily: 'Jua_400Regular', color: '#fff' },
  scroll: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
  statCard: {
    borderWidth: 2,
    borderColor: '#E4E9F8',
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderTopWidth: 3,
  },
  statEmoji: { fontSize: 28, marginBottom: 4 },
  statValue: { fontSize: 24, fontFamily: 'NotoSansKR_900Black' },
  statLabel: { fontSize: 11, color: '#8A93B8', marginTop: 2 },
  sectionTitle: { fontSize: 15, fontFamily: 'Jua_400Regular', color: '#1B2340', marginTop: 8 },
  unitCard: {
    borderWidth: 2,
    borderColor: '#E4E9F8',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  unitHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  unitIcon: { fontSize: 28 },
  unitInfo: { flex: 1 },
  unitName: { fontSize: 14, fontFamily: 'NotoSansKR_700Bold', color: '#1B2340' },
  unitMeta: { fontSize: 12, color: '#8A93B8', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 13, fontFamily: 'NotoSansKR_700Bold' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progressBg: {
    flex: 1,
    height: 6,
    backgroundColor: '#E4E9F8',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#4D7CFE', borderRadius: 3 },
  progressLabel: { fontSize: 11, color: '#8A93B8', minWidth: 60, textAlign: 'right' },
});
