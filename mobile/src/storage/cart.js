import AsyncStorage from '@react-native-async-storage/async-storage'

const KEY = 'flower-shop-cart'

export async function loadCart() {
  try {
    const raw = await AsyncStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveCart(cartItems) {
  AsyncStorage.setItem(KEY, JSON.stringify(cartItems)).catch(() => {})
}