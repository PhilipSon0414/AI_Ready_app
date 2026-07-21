import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { UNITS, XP_PER_CORRECT, QUESTIONS_PER_UNIT } from '../constants/data';
import { COLORS, FONTS, QUESTION_TYPE_LABELS } from '../constants/theme';
import { generateQuestion, getHint, getExplanation } from '../api/claude';
import { useAppStore } from '../store/useAppStore';
import { Question } from '../types';
import { Button3D } from '../components/ui';

type Phase = 'loading' | 'answering' | 'result';

export default function QuizScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { state, recordAnswer } = useAppStore();
  const unitId: number = route.params?.unitId ?? 1;
  const unit = UNITS.find((u) => u.id === unitId)!;

  const [question, setQuestion] = useState<Question | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [userAnswer, setUserAnswer] = useState('');
  const [isCorrect, setIsCorrect] = useState(false);
  const [hint, setHint] = useState('');
  const [explanation, setExplanation] = useState('');
  const [hintUsed, setHintUsed] = useState(false);
  const [loadingHint, setLoadingHint] = useState(false);
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);

  const loadQuestion = useCallback(async () => {
    setPhase('loading');
    setUserAnswer('');
    setHint('');
    setExplanation('');
    setHintUsed(false);
    try {
      const q = await generateQuestion(unit);
      setQuestion(q);
      setPhase('answering');
    } catch (e) {
      Alert.alert(
        '⚠️ API 오류',
        '웹 브라우저는 CORS 정책으로 Anthropic API를 직접 호출할 수 없습니다.\n\n✅ 해결방법: Expo Go 앱(모바일)으로 실행하세요.\n\n① 앱스토어에서 "Expo Go" 설치\n② 터미널에서 npx expo start 실행\n③ QR 코드 스캔',
        [{ text: '확인', onPress: () => navigation.goBack() }]
      );
    }
  }, [unit, navigation]);

  useEffect(() => {
    loadQuestion();
  }, []);

  const handleHint = async () => {
    if (!question || hintUsed) return;
    setLoadingHint(true);
    try {
      const h = await getHint(question);
      setHint(h);
      setHintUsed(true);
    } catch {
      setHint('힌트를 불러올 수 없습니다.');
    } finally {
      setLoadingHint(false);
    }
  };

  const handleSubmit = async () => {
    if (!question || !userAnswer.trim()) return;
    const correct = userAnswer.trim().toLowerCase() === question.answer.toLowerCase();
    setIsCorrect(correct);
    recordAnswer(unitId, question, userAnswer.trim(), correct);
    setPhase('result');
    setLoadingExplanation(true);
    try {
      const exp = await getExplanation(question, userAnswer.trim());
      setExplanation(exp);
    } catch {
      setExplanation(question.explanation);
    } finally {
      setLoadingExplanation(false);
    }
  };

  const handleNext = () => {
    setQuestionCount((n) => n + 1);
    loadQuestion();
  };

  const progress = Math.min(((questionCount % QUESTIONS_PER_UNIT) + 1) / QUESTIONS_PER_UNIT, 1);

  if (phase === 'loading') {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Claude가 문제를 생성하고 있어요...</Text>
      </SafeAreaView>
    );
  }

  if (!question) return null;

  const choiceResultStyle = (choice: string) => {
    if (choice.toLowerCase() === question.answer.toLowerCase()) return styles.choiceCorrect;
    if (choice === userAnswer) return styles.choiceWrong;
    return null;
  };
  const choiceResultTextStyle = (choice: string) => {
    if (choice.toLowerCase() === question.answer.toLowerCase()) return styles.choiceCorrectText;
    if (choice === userAnswer) return styles.choiceWrongText;
    return null;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 상단바: 닫기 + 진행바 + XP */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <MaterialCommunityIcons name="close" size={26} color={COLORS.muted} />
        </TouchableOpacity>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <View style={styles.xpChip}>
          <MaterialCommunityIcons name="lightning-bolt" size={18} color={COLORS.primary} />
          <Text style={styles.xpText}>{state.xp}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {phase === 'answering' && (
          <View style={styles.typeChip}>
            <Text style={styles.typeChipText}>
              {QUESTION_TYPE_LABELS[question.type] ?? question.type}
            </Text>
          </View>
        )}

        <Text style={styles.prompt}>{question.prompt}</Text>
        {question.code && (
          <View style={styles.codeBox}>
            <Text style={styles.codeText}>{question.code}</Text>
          </View>
        )}

        {/* 풀기: 선택지 / 주관식 입력 */}
        {phase === 'answering' && (
          <>
            {question.choices ? (
              <View style={styles.choices}>
                {question.choices.map((choice, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[styles.choiceBtn, userAnswer === choice && styles.choiceSelected]}
                    onPress={() => setUserAnswer(choice)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[styles.choiceText, userAnswer === choice && styles.choiceTextSelected]}
                    >
                      {choice}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <TextInput
                style={styles.input}
                placeholder="답을 입력하세요..."
                placeholderTextColor={COLORS.faint}
                value={userAnswer}
                onChangeText={setUserAnswer}
                multiline
              />
            )}

            {hint ? (
              <View style={styles.hintBox}>
                <View style={styles.hintHeader}>
                  <MaterialCommunityIcons name="lightbulb" size={18} color={COLORS.warning} />
                  <Text style={styles.hintLabel}>힌트</Text>
                </View>
                <Text style={styles.hintText}>{hint}</Text>
              </View>
            ) : null}
          </>
        )}

        {/* 결과: 선택지가 결과 스타일로 */}
        {phase === 'result' && (
          <>
            {question.choices ? (
              <View style={styles.choices}>
                {question.choices.map((choice, i) => {
                  const isAnswer = choice.toLowerCase() === question.answer.toLowerCase();
                  const isMine = choice === userAnswer;
                  if (!isAnswer && !isMine) {
                    return (
                      <View key={i} style={styles.choiceBtn}>
                        <Text style={styles.choiceText}>{choice}</Text>
                      </View>
                    );
                  }
                  return (
                    <View key={i} style={[styles.choiceBtn, choiceResultStyle(choice)]}>
                      <Text style={[styles.choiceText, choiceResultTextStyle(choice)]}>{choice}</Text>
                      <MaterialCommunityIcons
                        name={isAnswer ? 'check-circle' : 'close-circle'}
                        size={22}
                        color={isAnswer ? COLORS.success : COLORS.danger}
                      />
                    </View>
                  );
                })}
              </View>
            ) : (
              <View style={[styles.choiceBtn, isCorrect ? styles.choiceCorrect : styles.choiceWrong]}>
                <Text style={[styles.choiceText, isCorrect ? styles.choiceCorrectText : styles.choiceWrongText]}>
                  {userAnswer}
                </Text>
                <MaterialCommunityIcons
                  name={isCorrect ? 'check-circle' : 'close-circle'}
                  size={22}
                  color={isCorrect ? COLORS.success : COLORS.danger}
                />
              </View>
            )}

            <View style={styles.explanationCard}>
              <View style={styles.explanationHeader}>
                <MaterialCommunityIcons name="school" size={18} color={COLORS.primary} />
                <Text style={styles.explanationTitle}>해설</Text>
              </View>
              {loadingExplanation ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <Text style={styles.explanationText}>{explanation}</Text>
              )}
            </View>
          </>
        )}
      </ScrollView>

      {/* 하단 고정 영역 */}
      <View style={styles.bottomArea}>
        {phase === 'answering' ? (
          <View style={styles.bottomRow}>
            {!hintUsed && (
              <TouchableOpacity style={styles.hintBtn} onPress={handleHint} disabled={loadingHint} activeOpacity={0.8}>
                {loadingHint ? (
                  <ActivityIndicator size="small" color={COLORS.warning} />
                ) : (
                  <>
                    <MaterialCommunityIcons name="lightbulb" size={20} color={COLORS.warning} />
                    <Text style={styles.hintBtnText}>힌트 −2</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
            <Button3D
              color={COLORS.primary}
              shadowColor={COLORS.primaryDark}
              radius={16}
              onPress={handleSubmit}
              disabled={!userAnswer.trim()}
              style={styles.submitWrap}
            >
              <View style={styles.submitBtn}>
                <Text style={styles.submitText}>확인</Text>
              </View>
            </Button3D>
          </View>
        ) : (
          <>
            <View style={[styles.resultBanner, isCorrect ? styles.resultBannerCorrect : styles.resultBannerWrong]}>
              <View
                style={[
                  styles.resultCircle,
                  isCorrect
                    ? { backgroundColor: COLORS.success, boxShadow: `0 4px 0 ${COLORS.successDark}` }
                    : { backgroundColor: COLORS.danger, boxShadow: `0 4px 0 ${COLORS.dangerDark}` },
                ]}
              >
                <MaterialCommunityIcons
                  name={isCorrect ? 'party-popper' : 'close-circle'}
                  size={28}
                  color="#fff"
                />
              </View>
              <View style={styles.resultInfo}>
                <Text style={[styles.resultTitle, { color: isCorrect ? COLORS.successDark : COLORS.dangerDark }]}>
                  {isCorrect ? '정답!' : '오답'}
                </Text>
                <Text style={[styles.resultSub, { color: isCorrect ? COLORS.successDark : COLORS.dangerDark }]}>
                  {isCorrect ? `+${XP_PER_CORRECT} XP` : `정답: ${question.answer}`}
                </Text>
              </View>
            </View>
            <Button3D
              color={isCorrect ? COLORS.success : COLORS.danger}
              shadowColor={isCorrect ? COLORS.successDark : COLORS.dangerDark}
              radius={16}
              onPress={handleNext}
            >
              <View style={styles.submitBtn}>
                <Text style={styles.submitText}>계속하기</Text>
              </View>
            </Button3D>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    gap: 16,
  },
  loadingText: { fontSize: 15, color: COLORS.primary, fontFamily: FONTS.bold },
  topBar: {
    paddingTop: 18,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  progressTrack: {
    flex: 1,
    height: 14,
    backgroundColor: COLORS.border,
    borderRadius: 7,
    overflow: 'hidden',
  },
  progressFill: { height: 14, backgroundColor: COLORS.primary, borderRadius: 7 },
  xpChip: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  xpText: { fontSize: 13, fontFamily: FONTS.black, color: COLORS.ink },
  scroll: { padding: 20, gap: 14 },
  typeChip: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryTint,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  typeChipText: {
    color: COLORS.primaryDark,
    fontSize: 12,
    fontFamily: FONTS.black,
    letterSpacing: 0.48,
  },
  prompt: { fontFamily: FONTS.title, fontSize: 21, color: COLORS.ink, lineHeight: 30 },
  codeBox: { backgroundColor: COLORS.ink, borderRadius: 18, padding: 16 },
  codeText: { fontFamily: 'monospace', color: COLORS.code, fontSize: 14, lineHeight: 22 },
  choices: { gap: 10 },
  choiceBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  choiceText: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.ink, flexShrink: 1 },
  choiceSelected: { backgroundColor: COLORS.primaryTint, borderColor: COLORS.primary },
  choiceTextSelected: { color: COLORS.primaryDark, fontFamily: FONTS.black },
  choiceCorrect: { backgroundColor: COLORS.successTint, borderColor: COLORS.success },
  choiceCorrectText: { color: COLORS.successDark, fontFamily: FONTS.black },
  choiceWrong: { backgroundColor: COLORS.dangerTint, borderColor: COLORS.danger },
  choiceWrongText: { color: COLORS.dangerDark, fontFamily: FONTS.black },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 15,
    fontSize: 15,
    fontFamily: FONTS.medium,
    color: COLORS.ink,
    borderWidth: 2,
    borderColor: COLORS.border,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  hintBox: {
    backgroundColor: COLORS.warningTint,
    borderWidth: 2,
    borderColor: COLORS.warningBorder,
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
  hintHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  hintLabel: { fontFamily: FONTS.black, fontSize: 14, color: COLORS.warningText },
  hintText: { color: COLORS.body, lineHeight: 21, fontSize: 14, fontFamily: FONTS.regular },
  bottomArea: { padding: 20, paddingTop: 10, gap: 14 },
  bottomRow: { flexDirection: 'row', gap: 10 },
  hintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: COLORS.warning,
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  hintBtnText: { fontSize: 14, fontFamily: FONTS.black, color: COLORS.warningText },
  submitWrap: { flex: 1 },
  submitBtn: { paddingVertical: 15, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 16, fontFamily: FONTS.black },
  resultBanner: {
    borderRadius: 22,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  resultBannerCorrect: { backgroundColor: COLORS.successTint },
  resultBannerWrong: { backgroundColor: COLORS.dangerTint },
  resultCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultInfo: { flex: 1 },
  resultTitle: { fontFamily: FONTS.title, fontSize: 20 },
  resultSub: { fontSize: 13, fontFamily: FONTS.bold, opacity: 0.75, marginTop: 2 },
  explanationCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 16,
    gap: 8,
  },
  explanationHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  explanationTitle: { fontSize: 14, fontFamily: FONTS.black, color: COLORS.ink },
  explanationText: { fontSize: 14, color: COLORS.body, lineHeight: 22, fontFamily: FONTS.regular },
});
