import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getWrongAnswers } from '../store/useAppStore';
import { UNITS } from '../data/questions';

export default function ReviewScreen() {
  const [wrongs, setWrongs] = React.useState(getWrongAnswers());

  useFocusEffect(
    useCallback(() => {
      setWrongs(getWrongAnswers());
    }, [])
  );

  const wrongQuestions = wrongs
    .map((w) => {
      const unit = UNITS.find((u) => u.id === w.unit);
      const q = unit?.questions.find((q) => q.id === w.questionId);
      return q ? { ...q, unitTitle: unit!.title, icon: unit!.icon } : null;
    })
    .filter(Boolean) as any[];

  if (wrongQuestions.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>오답노트</Text>
        </View>
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🎯</Text>
          <Text style={styles.emptyText}>오답이 없습니다!</Text>
          <Text style={styles.emptyDesc}>학습을 완료하면 틀린 문제가 여기에 표시됩니다.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>오답노트</Text>
        <Text style={styles.count}>{wrongQuestions.length}개</Text>
      </View>
      <FlatList
        data={wrongQuestions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.unitTag}>
                {item.icon} {item.unitTitle}
              </Text>
              <Text style={styles.topicTag}>{item.topic}</Text>
            </View>
            <Text style={styles.question}>{item.question}</Text>
            <View style={styles.answerBox}>
              <Text style={styles.answerLabel}>✅ 정답</Text>
              <Text style={styles.answerText}>{item.options[item.answer]}</Text>
            </View>
            <Text style={styles.explanation}>{item.explanation}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F8FF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    backgroundColor: '#4D7CFE',
    gap: 8,
  },
  title: { fontSize: 22, fontFamily: 'Jua_400Regular', color: '#fff', flex: 1 },
  count: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    color: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    fontSize: 13,
    fontFamily: 'NotoSansKR_700Bold',
  },
  list: { padding: 16, gap: 12 },
  card: {
    borderWidth: 2,
    borderColor: '#E4E9F8',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
  },
  cardHeader: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  unitTag: { fontSize: 11, color: '#4D7CFE', fontFamily: 'NotoSansKR_700Bold' },
  topicTag: {
    fontSize: 11,
    color: '#8A93B8',
    backgroundColor: '#E4E9F8',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  question: { fontSize: 14, color: '#1B2340', fontFamily: 'Jua_400Regular', lineHeight: 20, marginBottom: 10 },
  answerBox: {
    backgroundColor: '#E6F9F0',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  answerLabel: { fontSize: 12, fontFamily: 'NotoSansKR_700Bold', color: '#1E9A6C' },
  answerText: { flex: 1, fontSize: 13, color: '#1E9A6C' },
  explanation: { fontSize: 12, color: '#4A5375', lineHeight: 18 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, gap: 8 },
  emptyEmoji: { fontSize: 60 },
  emptyText: { fontSize: 20, fontFamily: 'NotoSansKR_700Bold', color: '#1B2340' },
  emptyDesc: { fontSize: 14, color: '#8A93B8', textAlign: 'center' },
});
