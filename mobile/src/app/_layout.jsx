import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import AuthProvider from '../context/AuthProvider.jsx'
import CartProvider from '../context/CartProvider.jsx'
import CatalogProvider from '../context/CatalogProvider.jsx'
import { useAuth } from '../context/AuthContext.js'

function RootStack() {
  const { user } = useAuth()
  return (
    <Stack screenOptions={{ headerBackTitle: 'Назад' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="product/[id]" options={{ title: 'Товар' }} />
      <Stack.Screen
        name="login"
        options={{ title: 'Вход', presentation: 'modal' }}
      />
      <Stack.Screen
        name="register"
        options={{ title: 'Регистрация', presentation: 'modal' }}
      />
      <Stack.Protected guard={user !== null}>
        <Stack.Screen name="checkout" options={{ title: 'Оформление заказа' }} />
        <Stack.Screen name="orders/[id]" options={{ title: 'Заказ' }} />
      </Stack.Protected>
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <CatalogProvider>
        <CartProvider>
          <StatusBar style="dark" />
          <RootStack />
        </CartProvider>
      </CatalogProvider>
    </AuthProvider>
  )
}