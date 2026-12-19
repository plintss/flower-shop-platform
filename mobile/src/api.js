import { API_URL } from './config.js'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from './storage/tokens.js'

const TIMEOUT_MS = 10000

let unauthorizedHandler = null
let refreshPromise = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Сервер не отвечает. Проверьте подключение к Wi-Fi.')
    }
    throw new Error('Сервер недоступен. Проверьте, что Django запущен')
  } finally {
    clearTimeout(timer)
  }
}

async function rawRequest(path, options = {}) {
  const access = await getAccessToken()
  const headers = { ...options?.headers }
  if (access) headers.Authorization = `Bearer ${access}`
  return fetchWithTimeout(API_URL + path, { ...options, headers })
}

async function refreshAccess() {
  if (refreshPromise) {
    return refreshPromise
  }

  refreshPromise = (async () => {
    const refresh = await getRefreshToken()
    if (!refresh) return null

    try {
      const response = await fetchWithTimeout(API_URL + '/api/auth/token/refresh/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      })
      if (!response.ok) return null
      const data = await response.json()
      await saveTokens({ access: data.access, refresh: data.refresh ?? refresh })
      return data.access
    } catch {
      return null
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

function formatDrfError(data) {
  if (!data || typeof data !== 'object') return null
  if (typeof data.detail === 'string') return data.detail
  const parts = []
  for (const [field, value] of Object.entries(data)) {
    if (Array.isArray(value)) parts.push(`${field}: ${value.join(' ')}`)
    else if (typeof value === 'string') parts.push(`${field}: ${value}`)
  }
  return parts.length > 0 ? parts.join('; ') : null
}

async function parseError(response) {
  let message = `Сервер ответил ошибкой ${response.status}`
  try {
    const data = await response.json()
    message = formatDrfError(data) ?? message
  } catch {}
  const error = new Error(message)
  error.status = response.status
  return error
}

async function request(path, options = {}, retry = true) {
  let response
  try {
    response = await rawRequest(path, options)
  } catch (error) {
    error.status = 0
    throw error
  }

  if (response.status === 401 && retry) {
    const newAccess = await refreshAccess()
    if (newAccess) {
      return request(path, options, false)
    }
    await clearTokens()
    unauthorizedHandler?.()
  }

  if (!response.ok) {
    throw await parseError(response)
  }

  if (response.status === 204) return null
  return response.json()
}

export function login(username, password) {
  return request(
    '/api/auth/token/',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    },
    false,
  )
}

export function register(data) {
  return request('/api/auth/register/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export function fetchMe() {
  return request('/api/auth/me/')
}

export function fetchProducts(params = {}) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, value)
    }
  }
  const query = search.toString()
  return request(`/api/catalog/products/${query ? `?${query}` : ''}`)
}

export function fetchProduct(id) {
  return request(`/api/catalog/products/${id}/`)
}

export function fetchCategories() {
  return request('/api/catalog/categories/')
}

export function createOrder(order) {
  return request('/api/orders/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
  })
}

export function fetchOrders() {
  return request('/api/orders/')
}

export function fetchOrder(id) {
  return request(`/api/orders/${id}/`)
}

export function mediaUrl(uri) {
  if (!uri) return null
  return uri
}