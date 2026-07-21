import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { UNITS } from '../constants/data';
import { COLORS, FONTS, UNIT_ICONS } from '../constants/theme';
import { getExplanation } from '../api/claude';
import { WrongAnswer } from '../types';
import { ScreenHeader } from '../components/ui';

export default function ReviewScreen() {
  const { state, removeWrongAnswer } = useAppStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [aiExplanations, setAiExplanations] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<string | null>(null);

  const handleAiExplain = async (item: WrongAnswer) => {
    if (aiExplanations[item.id]) {
      setExpandedId(item.id);
      return;
    }
    setLoading(item.id);
    try {
      const exp = await getExplanation(item.question, item.userAnswer);
      setAiExplanations((prev) => ({ ...prev, [item.id]: exp }));
      setExpandedId(item.id);
    } catch {
      Alert.alert('오류', 'AI 해설을 불러올 수 없습니다.');
    } finally {
      setLoading(null);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('삭제', '이 오답을 오답노트에서 제거할까요?', [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => removeWrongAnswer(id) },
    ]);
  };

  const renderItem = ({ item }: { item: WrongAnswer }) => {
    const unit = UNITS.find((u) => u.id === item.question.unitId);
    const isExpanded = expandedId === item.id;
    const isLoading = loading === item.id;
    const d = new Date(item.timestamp);
    const date = `${d.getMonth() + 1}월 ${d.getDate()}일`;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.unitTag}>
            <MaterialCommunityIcons
              name={(UNIT_ICONS[item.question.unitId] ?? 'code-json') as any}
              size={16}
              color={COLORS.primary}
            />
            <Text style={styles.unitTagText}>{unit?.title}</Text>
          </View>
          <Text style={styles.date}>{date}</Text>
        </View>
        <Text style={styles.question}>{item.question.prompt}</Text>
        {item.question.code && (
          <View style={styles.codeBox}>
            <Text style={styles.codeText}>{item.question.code}</Text>
          </View>
        )}
        <View style={styles.answerRow}>
          <View style={[styles.answerChip, styles.wrongChip]}>
            <MaterialCommunityIcons name="close-circle" size={16} color={COLORS.danger} />
            <Text style={styles.wrongAnswer} numberOfLines={1}>{item.userAnswer}</Text>
          </View>
          <View style={[styles.answerChip, styles.correctChip]}>
            <MaterialCommunityIcons name="check-circle" size={16} color={COLORS.success} />
            <Text style={styles.correctAnswer} numberOfLines={1}>{item.question.answer}</Text>
          </View>
        </View>

        {isExpanded && (
          <View style={styles.explanationBox}>
            <Text style={styles.explanationText}>
              {aiExplanations[item.id] || item.question.explanation}
            </Text>
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.aiBtn}
            onPress={() => (isExpanded ? setExpandedId(null) : handleAiExplain(item))}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={COLORS.primaryDark} />
            ) : isExpanded ? (
              <Text style={styles.aiBtnText}>닫기</Text>
            ) : (
              <>
                <MaterialCommunityIcons name="robot-outline" size={18} color={COLORS.primaryDark} />
                <Text style={styles.aiBtnText}>AI 해설</Text>
              </>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)} activeOpacity={0.8}>
            <MaterialCommunityIcons name="trash-can-outline" size={18} color={COLORS.faint} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        sub="다시 보면 실력이 돼요"
        title="오답노트"
        right={
          <View style={styles.countChip}>
            <Text style={styles.countText}>{state.wrongAnswers.length}개</Text>
          </View>
        }
      />
      {state.wrongAnswers.length === 0 ? (
        <View style={styles.empty}>
          <MaterialCommunityIcons name="party-popper" size={56} color={COLORS.primary} />
          <Text style={styles.emptyTitle}>오답이 없어요!</Text>
          <Text style={styles.emptySubtitle}>퀴즈를 풀면 틀린 문제가 여기에 쌓여요.</Text>
        </View>
      ) : (
        <FlatList
          data={[...state.wrongAnswers].reverse()}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  countChip: {
    backgroundColor: COLORS.primaryTint,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  countText: { fontSize: 14, fontFamily: FONTS.black, color: COLORS.primaryDark },
  list: { padding: 20, paddingTop: 18, gap: 12 },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 22,
    padding: 16,
    gap: 12,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  unitTag: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  unitTagText: { fontSize: 12, fontFamily: FONTS.black, color: COLORS.primaryDark },
  date: { fontSize: 12, color: COLORS.faint, fontFamily: FONTS.bold },
  question: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.ink, lineHeight: 22 },
  codeBox: { backgroundColor: COLORS.ink, borderRadius: 14, padding: 12 },
  codeText: { fontFamily: 'monospace', color: COLORS.code, fontSize: 13 },
  answerRow: { flexDirection: 'row', gap: 8 },
  answerChip: {
    flex: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  wrongChip: { backgroundColor: COLORS.dangerTint },
  correctChip: { backgroundColor: COLORS.successTint },
  wrongAnswer: { fontSize: 13, fontFamily: FONTS.black, color: COLORS.dangerDark, flexShrink: 1 },
  correctAnswer: { fontSize: 13, fontFamily: FONTS.black, color: COLORS.successDark, flexShrink: 1 },
  explanationBox: {
    backgroundColor: COLORS.primaryTint,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  explanationText: { fontSize: 13, color: COLORS.explanationText, lineHeight: 20, fontFamily: FONTS.regular },
  actions: { flexDirection: 'row', gap: 8 },
  aiBtn: {
    flex: 1,
    backgroundColor: COLORS.primaryTint,
    borderRadius: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 42,
  },
  aiBtnText: { color: COLORS.primaryDark, fontFamily: FONTS.black, fontSize: 14 },
  deleteBtn: {
    width: 48,
    backgroundColor: COLORS.bg,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10 },
  emptyTitle: { fontSize: 20, fontFamily: FONTS.title, color: COLORS.ink },
  emptySubtitle: { fontSize: 14, color: COLORS.muted, fontFamily: FONTS.regular },
});
