import { useRouter } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'
import FormScreen from '../components/FormScreen.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useLeaveWhenLoggedIn } from '../hooks/useLeaveWhenLoggedIn.js'
import { colors } from '../theme.js'

export default function RegisterScreen() {
  const router = useRouter()
  const { register } = useAuth()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useLeaveWhenLoggedIn()

  async function submit() {
    if (password !== password2) {
      setError('Пароли не совпадают')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await register({ username: username.trim(), email: email.trim(), password })
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <FormScreen>
      <Text style={styles.title}>Регистрация</Text>
      <Field
        label="Имя пользователя"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        textContentType="username"
      />
      <Field
        label="Электронная почта"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
      />
      <Field
        label="Пароль"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <Field
        label="Пароль ещё раз"
        value={password2}
        onChangeText={setPassword2}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <Button title="Зарегистрироваться" onPress={submit} loading={submitting} />
      <Button
        title="У меня есть аккаунт"
        variant="secondary"
        onPress={() => router.replace('/login')}
      />
    </FormScreen>
  )
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '700', color: colors.text, textAlign: 'center' },
  error: { color: colors.danger, fontSize: 15, textAlign: 'center' },
})