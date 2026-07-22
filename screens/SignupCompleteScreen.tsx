import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

type Props = {
  email: string;
};

export default function SignupCompleteScreen({ email }: Props) {
  const nav = useNavigation<any>();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.checkmark}>✅</Text>
        <Text style={styles.title}>회원가입이 완료됐습니다!</Text>
        <Text style={styles.emailText}>
          <Text style={styles.emailHighlight}>{email}</Text> 으로{'\n'}가입되었습니다.
        </Text>
        <Text style={styles.nextDesc}>
          이제 12문항으로 나의 AI · Python{'\n'}수준을 진단해 볼까요?{'\n'}결과에 따라 Lv.0~Lv.7 중{'\n'}딱 맞는 레벨이 배정됩니다.
        </Text>
        <TouchableOpacity style={styles.nextBtn} onPress={() => nav.navigate('DiagnosticIntro')}>
          <Text style={styles.nextBtnText}>다음 →</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F8FF' },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingBottom: 60,
  },
  checkmark: { fontSize: 72, marginBottom: 20 },
  title: {
    fontSize: 22,
    fontFamily: 'Jua_400Regular',
    color: '#1B2340',
    textAlign: 'center',
    marginBottom: 16,
  },
  emailText: {
    fontSize: 15,
    color: '#4A5375',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  emailHighlight: { fontFamily: 'NotoSansKR_700Bold', color: '#4D7CFE' },
  nextDesc: {
    fontSize: 16,
    color: '#3A4269',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 36,
  },
  nextBtn: {
    backgroundColor: '#4D7CFE',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 48,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
  },
  nextBtnText: { color: '#fff', fontSize: 16, fontFamily: 'NotoSansKR_700Bold' },
});
