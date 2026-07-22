import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { signIn, signUp } from '../store/useAppStore';

type Props = {
  mode: 'login' | 'signup';
  onLoginSuccess: () => void;
  onSignupComplete: (email: string) => void;
  onBack?: () => void;
};

export default function AuthScreen({ mode, onLoginSuccess, onSignupComplete, onBack }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function validateEmail(e: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  }

  async function handleSubmit() {
    setError(null);
    if (!validateEmail(email)) {
      setError('이메일 형식이 올바르지 않습니다');
      return;
    }
    if (password.length < 6) {
      setError('비밀번호는 6자 이상이어야 합니다');
      return;
    }
    if (mode === 'signup' && password !== confirmPassword) {
      setError('비밀번호가 일치하지 않습니다');
      return;
    }

    setLoading(true);
    try {
      const result = mode === 'login'
        ? await signIn(email, password)
        : await signUp(email, password);
      if (result.error) {
        setError(result.error);
      } else {
        if (mode === 'login') {
          onLoginSuccess();
        } else {
          onSignupComplete(email);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        {onBack && (
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Text style={styles.backText}>← 뒤로</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.robot}>🤖</Text>
        <Text style={styles.title}>AI Ready</Text>
        <Text style={styles.subtitle}>{mode === 'login' ? '로그인' : '회원가입'}</Text>

        <View style={styles.form}>
          <Text style={styles.label}>이메일</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            returnKeyType="next"
            textContentType="emailAddress"
            placeholder="example@email.com"
            placeholderTextColor="#B9C1DC"
          />

          <Text style={styles.label}>비밀번호</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType="password"
            returnKeyType={mode === 'signup' ? 'next' : 'done'}
            placeholder="6자 이상 입력"
            placeholderTextColor="#B9C1DC"
          />

          {mode === 'signup' && (
            <>
              <Text style={styles.label}>비밀번호 확인</Text>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                placeholder="비밀번호를 다시 입력"
                placeholderTextColor="#B9C1DC"
              />
            </>
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.submitText}>
                {mode === 'login' ? '로그인' : '회원가입'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F8FF',
  },
  inner: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 32,
  },
  backBtn: { alignSelf: 'flex-start', marginBottom: 16 },
  backText: { fontSize: 15, color: '#4D7CFE', fontFamily: 'NotoSansKR_700Bold' },
  robot: { fontSize: 56, marginBottom: 8 },
  title: { fontSize: 28, fontFamily: 'Jua_400Regular', color: '#1B2340', marginBottom: 4 },
  subtitle: { fontSize: 15, color: '#4D7CFE', marginBottom: 32 },
  form: { width: '100%', maxWidth: 360 },
  label: { fontSize: 13, fontFamily: 'NotoSansKR_700Bold', color: '#4A5375', marginBottom: 6 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 15,
    minHeight: 48,
    fontSize: 15,
    color: '#1B2340',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E4E9F8',
  },
  error: {
    color: '#E04E3E',
    fontSize: 13,
    marginBottom: 12,
    textAlign: 'center',
  },
  submitBtn: {
    backgroundColor: '#4D7CFE',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  submitBtnDisabled: { opacity: 0.7 },
  submitText: { color: '#fff', fontSize: 16, fontFamily: 'NotoSansKR_700Bold' },
});
