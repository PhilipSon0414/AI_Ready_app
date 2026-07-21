import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { callRobotClaude, RobotMessage } from '../api/robot';
import { MISSIONS, Mission, CommandCard } from '../constants/robotMissions';
import { COLORS, FONTS, MISSION_ICONS } from '../constants/theme';
import { Button3D, ScreenHeader } from '../components/ui';

type Stage = 'select' | 'playing' | 'success';
type InputMode = 'block' | 'text';

export default function RobotScreen() {
  const [stage, setStage] = useState<Stage>('select');
  const [currentMission, setCurrentMission] = useState<Mission | null>(null);
  const [inputMode, setInputMode] = useState<InputMode>('block');
  const [messages, setMessages] = useState<RobotMessage[]>([]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [textInput, setTextInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successConcept, setSuccessConcept] = useState('');
  const [availableCards, setAvailableCards] = useState<CommandCard[]>([]);
  const [queuedCards, setQueuedCards] = useState<CommandCard[]>([]);
  const scrollRef = useRef<ScrollView>(null);

  const startMission = useCallback((mission: Mission) => {
    setCurrentMission(mission);
    setMessages([
      {
        role: 'robot',
        text: `삐빅- 안녕하십니까. 저는 당신의 명령을 100% 그대로만 실행하는 바보 로봇입니다.\n\n🎯 미션: ${mission.title}\n\n${mission.description}\n\n📦 준비된 환경:\n${mission.environment.join('\n')}\n\n첫 번째 명령어를 입력해 주세요.`,
      },
    ]);
    setCommandHistory([]);
    setAvailableCards(mission.commandCards);
    setQueuedCards([]);
    setTextInput('');
    setStage('playing');
  }, []);

  const addCardToQueue = useCallback((card: CommandCard) => {
    setQueuedCards((prev) => [...prev, { ...card, id: `${card.id}_${Date.now()}` }]);
  }, []);

  const removeCardFromQueue = useCallback((idx: number) => {
    setQueuedCards((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const sendCommands = useCallback(async () => {
    if (!currentMission) return;

    const commands =
      inputMode === 'block'
        ? queuedCards.map((c, i) => `${i + 1}. ${c.label}`)
        : textInput
            .split('\n')
            .map((l, i) => `${i + 1}. ${l.trim()}`)
            .filter((l) => l.replace(/^\d+\. /, '').length > 0);

    if (commands.length === 0) return;

    const cmdText = commands.join('\n');
    const newHistory = [...commandHistory, ...commands.map((c) => c.replace(/^\d+\. /, ''))];
    setCommandHistory(newHistory);

    const userMsg: RobotMessage = { role: 'user', text: cmdText };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    setQueuedCards([]);
    setTextInput('');

    try {
      const { reply, isSuccess, concept } = await callRobotClaude(
        currentMission,
        [...messages, userMsg],
        newHistory
      );
      setMessages((prev) => [...prev, { role: 'robot', text: reply }]);

      if (isSuccess) {
        setSuccessConcept(concept ?? '');
        setTimeout(() => setShowSuccessModal(true), 600);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'robot', text: '⚠️ 통신 오류가 발생했습니다. 다시 시도해주세요.' },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 200);
    }
  }, [currentMission, inputMode, queuedCards, textInput, commandHistory, messages]);

  const resetMission = useCallback(() => {
    if (currentMission) startMission(currentMission);
  }, [currentMission, startMission]);

  if (stage === 'select') {
    return (
      <SafeAreaView style={styles.container}>
        <ScreenHeader
          sub="Level 0 · 컴퓨팅 사고력"
          title="바보 로봇"
          right={
            <View style={styles.headerIconBox}>
              <MaterialCommunityIcons name="robot" size={26} color={COLORS.primary} />
            </View>
          }
        />
        <ScrollView contentContainerStyle={styles.missionList}>
          {/* 인트로 카드 */}
          <View style={styles.introBox}>
            <Text style={styles.introTitle}>컴퓨터는 왜{'\n'}내 말을 못 알아들을까?</Text>
            <Text style={styles.introDesc}>
              명령을 100% 그대로만 실행하는 로봇에게 미션을 시켜보며 알고리즘 사고를 배워요.
            </Text>
          </View>
          {MISSIONS.map((m) => {
            const iconInfo = MISSION_ICONS[m.id] ?? MISSION_ICONS.sandwich;
            return (
              <TouchableOpacity
                key={m.id}
                style={styles.missionCard}
                onPress={() => startMission(m)}
                activeOpacity={0.8}
              >
                <View style={[styles.missionIconBox, { backgroundColor: iconInfo.bg }]}>
                  <MaterialCommunityIcons name={iconInfo.icon as any} size={28} color={iconInfo.color} />
                </View>
                <View style={styles.missionInfo}>
                  <Text style={styles.missionTitle}>{m.title}</Text>
                  <Text style={styles.missionDesc}>{iconInfo.concepts ?? m.shortDesc}</Text>
                </View>
                <View style={styles.stageChip}>
                  <Text style={styles.stageChipText}>STAGE {m.stage}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* 헤더 */}
      <View style={styles.playHeader}>
        <TouchableOpacity onPress={() => setStage('select')} hitSlop={8}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.muted} />
        </TouchableOpacity>
        <Text style={styles.playTitle}>{currentMission?.title}</Text>
        <TouchableOpacity onPress={resetMission} hitSlop={8}>
          <MaterialCommunityIcons name="restart" size={24} color={COLORS.danger} />
        </TouchableOpacity>
      </View>

      {/* 모드 토글 — 세그먼트 컨트롤 */}
      <View style={styles.segmentTrack}>
        <TouchableOpacity
          style={[styles.segment, inputMode === 'block' && styles.segmentActive]}
          onPress={() => setInputMode('block')}
          activeOpacity={0.8}
        >
          <Text style={[styles.segmentText, inputMode === 'block' && styles.segmentTextActive]}>
            블록 코딩
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segment, inputMode === 'text' && styles.segmentActive]}
          onPress={() => setInputMode('text')}
          activeOpacity={0.8}
        >
          <Text style={[styles.segmentText, inputMode === 'text' && styles.segmentTextActive]}>
            직접 입력
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* 채팅 영역 */}
        <ScrollView
          ref={scrollRef}
          style={styles.chat}
          contentContainerStyle={styles.chatContent}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((msg, i) =>
            msg.role === 'robot' ? (
              <View key={i} style={styles.robotRow}>
                <View style={styles.robotAvatar}>
                  <MaterialCommunityIcons name="robot" size={20} color={COLORS.primary} />
                </View>
                <View
                  style={[
                    styles.robotBubble,
                    /오류|⚠️/.test(msg.text) && styles.robotBubbleError,
                  ]}
                >
                  <Text style={styles.bubbleText}>{msg.text}</Text>
                </View>
              </View>
            ) : (
              <View key={i} style={styles.userBubble}>
                <Text style={styles.userBubbleText}>{msg.text}</Text>
              </View>
            )
          )}
          {loading && (
            <View style={styles.robotRow}>
              <View style={styles.robotAvatar}>
                <MaterialCommunityIcons name="robot" size={20} color={COLORS.primary} />
              </View>
              <View style={styles.robotBubble}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text style={styles.loadingText}>실행 중...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* 입력 패널 */}
        {inputMode === 'block' ? (
          <BlockInput
            availableCards={availableCards}
            queuedCards={queuedCards}
            onAddCard={addCardToQueue}
            onRemoveCard={removeCardFromQueue}
            onSend={sendCommands}
            loading={loading}
          />
        ) : (
          <TextInputArea
            value={textInput}
            onChange={setTextInput}
            onSend={sendCommands}
            loading={loading}
          />
        )}
      </KeyboardAvoidingView>

      {/* 성공 모달 */}
      <Modal visible={showSuccessModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalIconCircle}>
              <MaterialCommunityIcons name="party-popper" size={34} color="#fff" />
            </View>
            <Text style={styles.modalTitle}>미션 클리어!</Text>
            <Text style={styles.modalConceptLabel}>오늘 배운 컴퓨팅 개념</Text>
            <Text style={styles.modalConcept}>{successConcept}</Text>
            <Button3D
              color={COLORS.primary}
              shadowColor={COLORS.primaryDark}
              radius={16}
              onPress={() => {
                setShowSuccessModal(false);
                setStage('select');
              }}
              style={{ alignSelf: 'stretch' }}
            >
              <View style={styles.modalBtnInner}>
                <Text style={styles.modalBtnText}>다음 미션 도전!</Text>
              </View>
            </Button3D>
            <TouchableOpacity
              style={styles.modalSecondBtn}
              onPress={() => {
                setShowSuccessModal(false);
                resetMission();
              }}
            >
              <Text style={styles.modalSecondBtnText}>다시 풀어보기</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ─── 블록 코딩 입력 패널 ─── */
function BlockInput({
  availableCards,
  queuedCards,
  onAddCard,
  onRemoveCard,
  onSend,
  loading,
}: {
  availableCards: CommandCard[];
  queuedCards: CommandCard[];
  onAddCard: (card: CommandCard) => void;
  onRemoveCard: (idx: number) => void;
  onSend: () => void;
  loading: boolean;
}) {
  return (
    <View style={styles.panel}>
      <Text style={styles.panelLabel}>명령 카드 · 탭해서 추가</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.paletteRow}>
        {availableCards.map((card) => (
          <TouchableOpacity
            key={card.id}
            style={styles.commandChip}
            onPress={() => onAddCard(card)}
            activeOpacity={0.8}
          >
            <Text style={styles.commandChipText}>{card.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.panelLabel}>실행 순서</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.queueRow}>
        {queuedCards.length === 0 ? (
          <Text style={styles.queueEmpty}>위 카드를 탭해서 명령을 추가하세요</Text>
        ) : (
          queuedCards.map((card, i) => (
            <TouchableOpacity
              key={card.id}
              style={styles.queueChip}
              onPress={() => onRemoveCard(i)}
              activeOpacity={0.8}
            >
              <Text style={styles.queueChipNum}>{i + 1}</Text>
              <Text style={styles.queueChipText}>{card.label}</Text>
              <MaterialCommunityIcons name="close" size={16} color="rgba(255,255,255,.7)" />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <Button3D
        color={COLORS.primary}
        shadowColor={COLORS.primaryDark}
        radius={16}
        onPress={onSend}
        disabled={loading || queuedCards.length === 0}
      >
        <View style={styles.sendBtnInner}>
          <MaterialCommunityIcons name="play" size={20} color="#fff" />
          <Text style={styles.sendBtnText}>실행</Text>
        </View>
      </Button3D>
    </View>
  );
}

/* ─── 직접 입력 패널 ─── */
function TextInputArea({
  value,
  onChange,
  onSend,
  loading,
}: {
  value: string;
  onChange: (t: string) => void;
  onSend: () => void;
  loading: boolean;
}) {
  return (
    <View style={styles.panel}>
      <Text style={styles.panelLabel}>명령을 한 줄씩 입력하세요</Text>
      <TextInput
        style={styles.textEditor}
        multiline
        value={value}
        onChangeText={onChange}
        placeholder={'예:\n1. 식빵 봉지를 연다\n2. 잼통 뚜껑을 연다\n3. 버터나이프로 잼을 퍼낸다'}
        placeholderTextColor={COLORS.faint}
      />
      <Button3D
        color={COLORS.primary}
        shadowColor={COLORS.primaryDark}
        radius={16}
        onPress={onSend}
        disabled={loading || !value.trim()}
      >
        <View style={styles.sendBtnInner}>
          <MaterialCommunityIcons name="play" size={20} color="#fff" />
          <Text style={styles.sendBtnText}>실행</Text>
        </View>
      </Button3D>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  headerIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missionList: { padding: 20, paddingTop: 18, gap: 12 },
  introBox: {
    backgroundColor: COLORS.ink,
    borderRadius: 26,
    padding: 20,
    gap: 6,
    boxShadow: `0 6px 0 ${COLORS.inkDark}`,
  },
  introTitle: { fontFamily: FONTS.title, fontSize: 19, color: '#fff', lineHeight: 27 },
  introDesc: { fontSize: 13, color: '#9BA5CC', lineHeight: 20, fontFamily: FONTS.regular },
  missionCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: COLORS.border,
    borderRadius: 22,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  missionIconBox: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missionInfo: { flex: 1 },
  missionTitle: { fontSize: 16, fontFamily: FONTS.black, color: COLORS.ink },
  missionDesc: { fontSize: 13, color: COLORS.muted, marginTop: 2, fontFamily: FONTS.regular },
  stageChip: {
    backgroundColor: COLORS.primaryTint,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  stageChipText: { fontSize: 11, fontFamily: FONTS.black, color: COLORS.primaryDark },
  playHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
  },
  playTitle: {
    flex: 1,
    fontFamily: FONTS.title,
    fontSize: 18,
    color: COLORS.ink,
    textAlign: 'center',
  },
  segmentTrack: {
    marginHorizontal: 20,
    marginTop: 12,
    backgroundColor: COLORS.border,
    borderRadius: 14,
    padding: 4,
    flexDirection: 'row',
  },
  segment: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 11 },
  segmentActive: {
    backgroundColor: COLORS.surface,
    boxShadow: '0 2px 4px rgba(27,35,64,.1)',
  },
  segmentText: { fontSize: 13, fontFamily: FONTS.bold, color: COLORS.muted },
  segmentTextActive: { fontFamily: FONTS.black, color: COLORS.primaryDark },
  chat: { flex: 1 },
  chatContent: { paddingHorizontal: 20, paddingVertical: 16, gap: 12 },
  robotRow: { flexDirection: 'row', gap: 10, maxWidth: '88%', alignSelf: 'flex-start' },
  robotAvatar: {
    width: 36,
    height: 36,
    borderRadius: 13,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  robotBubble: {
    flexShrink: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 18,
    borderTopLeftRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  robotBubbleError: { borderColor: COLORS.dangerBubbleBorder },
  userBubble: {
    alignSelf: 'flex-end',
    maxWidth: '88%',
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    borderTopRightRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 14,
    boxShadow: `0 3px 0 ${COLORS.primaryDark}`,
  },
  bubbleText: { fontSize: 14, color: COLORS.ink, lineHeight: 21, fontFamily: FONTS.regular },
  userBubbleText: { fontSize: 14, color: '#fff', lineHeight: 21, fontFamily: FONTS.regular },
  loadingText: { fontSize: 13, color: COLORS.muted, marginTop: 4, fontFamily: FONTS.regular },
  panel: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 2,
    borderTopColor: COLORS.border,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 16,
    gap: 10,
  },
  panelLabel: {
    fontSize: 11,
    fontFamily: FONTS.black,
    color: COLORS.muted,
    letterSpacing: 0.55,
  },
  paletteRow: { flexGrow: 0 },
  commandChip: {
    backgroundColor: COLORS.primaryTint,
    borderWidth: 2,
    borderColor: COLORS.primaryChipBorder,
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 13,
    marginRight: 8,
  },
  commandChipText: { fontSize: 13, fontFamily: FONTS.bold, color: COLORS.primaryDark },
  queueRow: { flexGrow: 0 },
  queueEmpty: { fontSize: 12, color: COLORS.faint, paddingVertical: 10, fontFamily: FONTS.regular },
  queueChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 13,
    marginRight: 8,
    marginBottom: 3,
    boxShadow: `0 3px 0 ${COLORS.primaryDark}`,
  },
  queueChipNum: { fontSize: 11, fontFamily: FONTS.black, color: 'rgba(255,255,255,.7)' },
  queueChipText: { fontSize: 13, fontFamily: FONTS.bold, color: '#fff' },
  sendBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
  },
  sendBtnText: { color: '#fff', fontFamily: FONTS.black, fontSize: 15 },
  textEditor: {
    backgroundColor: COLORS.bg,
    borderRadius: 16,
    padding: 14,
    fontSize: 14,
    color: COLORS.ink,
    minHeight: 100,
    maxHeight: 150,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    borderWidth: 2,
    borderColor: COLORS.border,
    textAlignVertical: 'top',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(27,35,64,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 26,
    padding: 28,
    alignItems: 'center',
    width: '100%',
  },
  modalIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.success,
    boxShadow: `0 4px 0 ${COLORS.successDark}`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  modalTitle: { fontFamily: FONTS.title, fontSize: 26, color: COLORS.ink, marginBottom: 16 },
  modalConceptLabel: {
    fontSize: 13,
    color: COLORS.primaryDark,
    fontFamily: FONTS.black,
    marginBottom: 8,
  },
  modalConcept: {
    fontSize: 14,
    color: COLORS.body,
    textAlign: 'center',
    lineHeight: 21,
    backgroundColor: COLORS.primaryTint,
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
    width: '100%',
    fontFamily: FONTS.regular,
  },
  modalBtnInner: { paddingVertical: 14, alignItems: 'center' },
  modalBtnText: { color: '#fff', fontFamily: FONTS.black, fontSize: 16 },
  modalSecondBtn: { paddingVertical: 10, marginTop: 4 },
  modalSecondBtnText: { color: COLORS.muted, fontSize: 14, fontFamily: FONTS.bold },
});
