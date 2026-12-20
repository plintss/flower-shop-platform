import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import AuthProvider from '../context/AuthProvider.jsx'
import CartProvider from '../context/CartProvider.jsx'
import CatalogProvider from '../context/CatalogProvider.jsx'

export default function RootLayout() {
  return (
    <AuthProvider>
      <CatalogProvider>
        <CartProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerBackTitle: 'Назад' }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="product/[id]" options={{ title: 'Товар' }} />
            <Stack.Screen name="login" options={{ title: 'Вход', presentation: 'modal' }} />
            <Stack.Screen name="register" options={{ title: 'Регистрация', presentation: 'modal' }} />
          </Stack>
        </CartProvider>
      </CatalogProvider>
    </AuthProvider>
  )
}