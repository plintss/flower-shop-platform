import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

const ACCESS_KEY = 'flower-shop-access'
const REFRESH_KEY = 'flower-shop-refresh'
const isWeb = Platform.OS === 'web'

export async function getAccessToken() {
  try {
    return isWeb ? localStorage.getItem(ACCESS_KEY) : await SecureStore.getItemAsync(ACCESS_KEY)
  } catch {
    return null
  }
}

export async function getRefreshToken() {
  try {
    return isWeb ? localStorage.getItem(REFRESH_KEY) : await SecureStore.getItemAsync(REFRESH_KEY)
  } catch {
    return null
  }
}

export async function saveTokens({ access, refresh }) {
  try {
    if (isWeb) {
      if (access) localStorage.setItem(ACCESS_KEY, access)
      if (refresh) localStorage.setItem(REFRESH_KEY, refresh)
      return
    }
    if (access) await SecureStore.setItemAsync(ACCESS_KEY, access)
    if (refresh) await SecureStore.setItemAsync(REFRESH_KEY, refresh)
  } catch {
    // ignore
  }
}

export async function clearTokens() {
  try {
    if (isWeb) {
      localStorage.removeItem(ACCESS_KEY)
      localStorage.removeItem(REFRESH_KEY)
      return
    }
    await SecureStore.deleteItemAsync(ACCESS_KEY)
    await SecureStore.deleteItemAsync(REFRESH_KEY)
  } catch {
    // ignore
  }
}