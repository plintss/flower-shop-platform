import { useRouter } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import Button from '../../components/Button.jsx'
import { useAuth } from '../../context/AuthContext.js'
import { colors } from '../../theme.js'

export default function ProfileScreen() {
  const router = useRouter()
  const { user, logout } = useAuth()

  if (!user) {
    return (
      <View style={styles.guest}>
        <Text style={styles.guestText}>
          Войдите, чтобы оформлять заказы и видеть их историю
        </Text>
        <Button title="Войти" onPress={() => router.push('/login')} />
        <Button
          title="Зарегистрироваться"
          variant="secondary"
          onPress={() => router.push('/register')}
        />
      </View>
    )
  }

  return (
    <View style={styles.guest}>
      <Text style={styles.name}>{user.first_name || user.username}</Text>
      <Text style={styles.login}>Логин: {user.username}</Text>
      <Button title="Выйти" variant="secondary" onPress={logout} />
    </View>
  )
}

const styles = StyleSheet.create({
  guest: {
    flex: 1,
    justifyContent: 'center',
    gap: 12,
    padding: 24,
    backgroundColor: colors.background,
  },
  guestText: {
    fontSize: 16,
    color: colors.muted,
    textAlign: 'center',
    marginBottom: 8,
  },
  name: { fontSize: 22, fontWeight: '700', color: colors.text, textAlign: 'center' },
  login: { fontSize: 14, color: colors.muted, textAlign: 'center', marginBottom: 16 },
})
