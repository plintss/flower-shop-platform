import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect } from 'react'
import { useAuth } from '../context/AuthContext.js'

export function useLeaveWhenLoggedIn() {
  const { user } = useAuth()
  const router = useRouter()
  const { next } = useLocalSearchParams()

  useEffect(() => {
    if (user) {
      if (next) {
        router.replace(next)
      } else {
        router.back()
      }
    }
  }, [user, next, router])

  return next
}