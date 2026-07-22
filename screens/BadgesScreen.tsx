import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getStore, BADGE_INFO, BadgeId } from '../store/useAppStore';

const ALL_BADGES: BadgeId[] = ['first_quiz', 'streak_3', 'perfect_unit', 'level_up', 'master'];

export default function BadgesScreen() {
  const [store, setStore] = React.useState(getStore());

  useFocusEffect(
    useCallback(() => {
      setStore(getStore());
    }, [])
  );

  const earned = store.badges;
  const earnedCount = earned.length;
  const totalCount = ALL_BADGES.length;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>뱃지 & 업적</Text>
        <View style={styles.headerRight}>
          <View style={styles.xpPill}>
            <Text style={styles.xpPillText}>⭐ {store.xp} XP</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{earnedCount}/{totalCount}</Text>
              <Text style={styles.summaryLabel}>뱃지 획득</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{store.xp}</Text>
              <Text style={styles.summaryLabel}>총 XP</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{store.streak}일</Text>
              <Text style={styles.summaryLabel}>학습 연속</Text>
            </View>
          </View>
          <View style={styles.badgeProgressBg}>
            <View
              style={[
                styles.badgeProgressFill,
                { width: `${(earnedCount / totalCount) * 100}%` as any },
              ]}
            />
          </View>
          <Text style={styles.badgeProgressLabel}>
            {earnedCount === totalCount ? '모든 뱃지 획득 완료! 🏆' : `${totalCount - earnedCount}개 뱃지 남음`}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>모든 뱃지</Text>

        <View style={styles.grid}>
          {ALL_BADGES.map((badgeId) => {
            const info = BADGE_INFO[badgeId];
            const isEarned = earned.includes(badgeId);
            return (
              <View
                key={badgeId}
                style={[styles.badgeCard, isEarned ? styles.badgeCardEarned : styles.badgeCardLocked]}
              >
                <View style={[styles.badgeEmojiContainer, !isEarned && styles.badgeEmojiGray]}>
                  <Text style={[styles.badgeEmoji, !isEarned && styles.emojiGray]}>{info.emoji}</Text>
                </View>
                <Text style={[styles.badgeName, !isEarned && styles.lockedText]}>{info.name}</Text>
                <Text style={[styles.badgeDesc, !isEarned && styles.lockedText]} numberOfLines={2}>
                  {info.desc}
                </Text>
                {isEarned ? (
                  <View style={styles.earnedTag}>
                    <Text style={styles.earnedTagText}>획득 완료</Text>
                  </View>
                ) : (
                  <View style={styles.lockedTag}>
                    <Text style={styles.lockedTagText}>🔒 미획득</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        <Text style={styles.hintTitle}>XP 획득 방법</Text>
        <View style={styles.hintCard}>
          {[
            { icon: '✅', text: '정답 1개', xp: '+10 XP' },
            { icon: '📚', text: '단원 완료 보너스', xp: '+50 XP' },
            { icon: '🚀', text: '레벨 잠금 해제', xp: '+100 XP' },
          ].map((h, i) => (
            <View key={i} style={styles.hintRow}>
              <Text style={styles.hintIcon}>{h.icon}</Text>
              <Text style={styles.hintText}>{h.text}</Text>
              <Text style={styles.hintXP}>{h.xp}</Text>
            </View>
          ))}
        </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 22, fontFamily: 'Jua_400Regular', color: '#fff' },
  headerRight: {},
  xpPill: {
    backgroundColor: 'rgba(255,179,0,0.3)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  xpPillText: { color: '#FFE082', fontFamily: 'NotoSansKR_700Bold', fontSize: 13 },
  scroll: { padding: 16, gap: 14 },
  summaryCard: {
    borderWidth: 2,
    borderColor: '#E4E9F8',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  summaryItem: { alignItems: 'center' },
  summaryValue: { fontSize: 22, fontFamily: 'NotoSansKR_900Black', color: '#4D7CFE' },
  summaryLabel: { fontSize: 11, color: '#8A93B8', marginTop: 2 },
  divider: { width: 1, height: 36, backgroundColor: '#E4E9F8' },
  badgeProgressBg: {
    height: 8,
    backgroundColor: '#E4E9F8',
    borderRadius: 4,
    overflow: 'hidden',
  },
  badgeProgressFill: { height: '100%', backgroundColor: '#FFC531', borderRadius: 4 },
  badgeProgressLabel: { fontSize: 12, color: '#8A93B8', textAlign: 'center' },
  sectionTitle: { fontSize: 16, fontFamily: 'Jua_400Regular', color: '#1B2340' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  badgeCard: {
    width: '47%',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    gap: 6,
  },
  badgeCardEarned: { backgroundColor: '#fff', borderWidth: 2, borderColor: '#FFC531' },
  badgeCardLocked: { backgroundColor: '#F1F3FA', borderWidth: 1.5, borderColor: '#E4E9F8' },
  badgeEmojiContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeEmojiGray: { backgroundColor: '#E4E9F8' },
  badgeEmoji: { fontSize: 30 },
  emojiGray: { opacity: 0.4 },
  badgeName: { fontSize: 14, fontFamily: 'NotoSansKR_900Black', color: '#1B2340', textAlign: 'center' },
  badgeDesc: { fontSize: 11, color: '#4A5375', textAlign: 'center', lineHeight: 16 },
  lockedText: { color: '#B9C1DC' },
  earnedTag: {
    backgroundColor: '#FFF7E6',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 2,
  },
  earnedTagText: { fontSize: 11, color: '#FFC531', fontFamily: 'NotoSansKR_700Bold' },
  lockedTag: {
    backgroundColor: '#F1F3FA',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 2,
  },
  lockedTagText: { fontSize: 11, color: '#8A93B8', fontFamily: 'NotoSansKR_700Bold' },
  hintTitle: { fontSize: 15, fontFamily: 'NotoSansKR_700Bold', color: '#1B2340' },
  hintCard: {
    borderWidth: 2,
    borderColor: '#E4E9F8',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    gap: 12,
    marginBottom: 16,
  },
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hintIcon: { fontSize: 22, width: 32, textAlign: 'center' },
  hintText: { flex: 1, fontSize: 13, color: '#4A5375' },
  hintXP: { fontSize: 14, fontFamily: 'NotoSansKR_700Bold', color: '#FFC531' },
});
