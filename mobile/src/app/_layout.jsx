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
            <Stack.Screen name="index" options={{ title: 'Каталог' }} />
          </Stack>
        </CartProvider>
      </CatalogProvider>
    </AuthProvider>
  )
}