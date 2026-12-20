import { useRouter } from 'expo-router'
import { useRef, useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'
import FormScreen from '../components/FormScreen.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useLeaveWhenLoggedIn } from '../hooks/useLeaveWhenLoggedIn.js'
import { colors } from '../theme.js'

export default function LoginScreen() {
  const router = useRouter()
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const passwordRef = useRef(null)

  useLeaveWhenLoggedIn()

  async function submit() {
    setSubmitting(true)
    setError(null)
    try {
      await login(username.trim(), password)
    } catch (err) {
      setError(err.status === 401 ? 'Неверный логин или пароль' : err.message)
      setSubmitting(false)
    }
  }

  return (
    <FormScreen>
      <Text style={styles.title}>Вход</Text>
      <Field
        label="Имя пользователя"
        testID="login-username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        textContentType="username"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <Field
        label="Пароль"
        testID="login-password"
        ref={passwordRef}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={submit}
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <Button title="Войти" onPress={submit} loading={submitting} />
      <Button
        title="Зарегистрироваться"
        variant="secondary"
        onPress={() => router.replace('/register')}
      />
    </FormScreen>
  )
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '700', color: colors.text, textAlign: 'center' },
  error: { color: colors.danger, fontSize: 15, textAlign: 'center' },
})