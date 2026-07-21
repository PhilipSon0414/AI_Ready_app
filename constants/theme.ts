// "블루 아케이드" 디자인 토큰 — design_handoff_blue_arcade/README.md
export const COLORS = {
  bg: '#F6F8FF',
  surface: '#FFFFFF',
  border: '#E4E9F8',
  ink: '#1B2340',
  inkDark: '#10162C',
  muted: '#8A93B8',
  faint: '#B9C1DC',
  body: '#4A5375',
  primary: '#4D7CFE',
  primaryDark: '#3A61D9',
  primaryTint: '#E9EFFF',
  primaryChipBorder: '#C9D6FB',
  success: '#35C48D',
  successDark: '#1E9A6C',
  successTint: '#E6F9F0',
  danger: '#FF6B5A',
  dangerDark: '#E04E3E',
  dangerTint: '#FFF0EE',
  dangerBubbleBorder: '#FFD9D3',
  warning: '#FFC531',
  warningDark: '#D9A017',
  warningTint: '#FFF7E6',
  warningBorder: '#FFE1A6',
  warningText: '#C7920B',
  warningDeep: '#A8801E',
  flame: '#FF9600',
  code: '#7EE8B2',
  badgeLockedBg: '#F1F3FA',
  explanationText: '#3A4269',
};

export const FONTS = {
  title: 'Jua_400Regular',
  regular: 'NotoSansKR_400Regular',
  medium: 'NotoSansKR_500Medium',
  bold: 'NotoSansKR_700Bold',
  black: 'NotoSansKR_900Black',
};

// 단원별 라인 아이콘 (MaterialCommunityIcons)
export const UNIT_ICONS: Record<number, string> = {
  1: 'code-json',
  2: 'source-branch',
  3: 'function-variant',
  4: 'layers-outline',
  5: 'graph-outline',
  6: 'folder-open-outline',
  7: 'robot-outline',
  8: 'brain',
};

// 문제 유형 한국어 라벨
export const QUESTION_TYPE_LABELS: Record<string, string> = {
  multiple_choice: '객관식',
  fill_blank: '빈칸 채우기',
  code_output: '코드 출력',
  error_fix: '오류 고치기',
  concept: '개념',
};

// 배지 아이콘/컬러 (MaterialCommunityIcons)
export const BADGE_ICONS: Record<string, { icon: string; color: string }> = {
  first_correct: { icon: 'star', color: COLORS.warning },
  streak_3: { icon: 'fire', color: COLORS.flame },
  streak_7: { icon: 'dumbbell', color: COLORS.primary },
  unit_1_done: { icon: 'flag', color: COLORS.success },
  unit_4_done: { icon: 'layers', color: COLORS.primary },
  unit_8_done: { icon: 'trophy', color: COLORS.warning },
  xp_500: { icon: 'diamond-stone', color: COLORS.primary },
  no_hint: { icon: 'target', color: COLORS.danger },
};

// 로봇 미션 아이콘/틴트/개념 요약
export const MISSION_ICONS: Record<string, { icon: string; color: string; bg: string; concepts: string }> = {
  sandwich: { icon: 'hamburger', color: '#E8A20C', bg: '#FFF3DC', concepts: '순차 · 분해 · 명시성' },
  ramen: { icon: 'noodles', color: COLORS.danger, bg: COLORS.dangerTint, concepts: '기다림 · 조건 · 순서' },
  vending: { icon: 'cup', color: '#2EB8A6', bg: '#E6F6EE', concepts: '입력/출력 · 변수 · 조건문' },
};
