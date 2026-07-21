import React from 'react';
import { View, Text, Pressable, StyleSheet, ViewStyle, TextStyle, StyleProp } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../constants/theme';

/* 듀오링고식 3D 버튼 — 하단 솔리드 섀도, 누르면 아래로 내려감 */
export function Button3D({
  color,
  shadowColor,
  radius = 16,
  shadowHeight = 4,
  onPress,
  disabled,
  style,
  children,
}: {
  color: string;
  shadowColor: string;
  radius?: number;
  shadowHeight?: number;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={style}>
      {({ pressed }) => (
        <View>
          <View
            style={[
              StyleSheet.absoluteFill,
              { top: shadowHeight, borderRadius: radius, backgroundColor: disabled ? COLORS.faint : shadowColor },
            ]}
          />
          <View
            style={{
              borderRadius: radius,
              backgroundColor: disabled ? COLORS.faint : color,
              marginBottom: shadowHeight,
              transform: [{ translateY: pressed && !disabled ? shadowHeight - 1 : 0 }],
            }}
          >
            {children}
          </View>
        </View>
      )}
    </Pressable>
  );
}

/* 화면 상단 헤더 — 보조문구 + Jua 타이틀 (+ 오른쪽 액세서리) */
export function ScreenHeader({
  sub,
  title,
  right,
}: {
  sub: string;
  title: string;
  right?: React.ReactNode;
}) {
  return (
    <View style={headerStyles.row}>
      <View>
        <Text style={headerStyles.sub}>{sub}</Text>
        <Text style={headerStyles.title}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

const headerStyles = StyleSheet.create({
  row: {
    paddingTop: 18,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sub: { fontSize: 13, fontFamily: FONTS.bold, color: COLORS.muted },
  title: { fontFamily: FONTS.title, fontSize: 24, color: COLORS.ink, marginTop: 2 },
});

/* 스탯 카드 — 아이콘 + 값 + 라벨 */
export function StatCard({
  icon,
  iconColor,
  value,
  label,
}: {
  icon: string;
  iconColor: string;
  value: string;
  label: string;
}) {
  return (
    <View style={statStyles.card}>
      <MaterialCommunityIcons name={icon as any} size={20} color={iconColor} />
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 12,
    alignItems: 'center',
    gap: 2,
  },
  value: { fontSize: 17, fontFamily: FONTS.black, color: COLORS.ink },
  label: { fontSize: 11, fontFamily: FONTS.bold, color: COLORS.muted },
});

/* 원형 진행 링 (SVG) */
export function ProgressRing({
  size,
  strokeWidth,
  progress,
  color,
  trackColor,
  textStyle,
}: {
  size: number;
  strokeWidth: number;
  progress: number; // 0..1
  color: string;
  trackColor: string;
  textStyle?: StyleProp<TextStyle>;
}) {
  const r = size / 2 - strokeWidth / 2 - 1;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(progress, 1));
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={strokeWidth} />
        {clamped > 0 && (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${circumference * clamped} ${circumference * (1 - clamped)}`}
          />
        )}
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={[{ fontSize: 14, fontFamily: FONTS.black, color: '#fff' }, textStyle]}>
          {Math.round(clamped * 100)}%
        </Text>
      </View>
    </View>
  );
}
