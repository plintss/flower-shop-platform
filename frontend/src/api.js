import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from './utils/tokenStorage.js'

const API_URL = ''

let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

function buildHeaders(options, access) {
  const headers = { ...options?.headers }
  if (access) {
    headers.Authorization = `Bearer ${access}`
  }
  return headers
}

async function rawRequest(path, options = {}) {
  const access = getAccessToken()
  return fetch(API_URL + path, {
    ...options,
    headers: buildHeaders(options, access),
  })
}

async function refreshAccess() {
  const refresh = getRefreshToken()
  if (!refresh) {
    return null
  }

  const response = await fetch(API_URL + '/api/auth/token/refresh/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  })

  if (!response.ok) {
    return null
  }

  const data = await response.json()
  saveTokens({ access: data.access, refresh: data.refresh ?? refresh })
  return data.access
}

function formatDrfError(data) {
  if (!data || typeof data !== 'object') {
    return null
  }
  if (typeof data.detail === 'string') {
    return data.detail
  }
  const parts = []
  for (const [field, value] of Object.entries(data)) {
    if (Array.isArray(value)) {
      parts.push(`${field}: ${value.join(' ')}`)
    } else if (typeof value === 'string') {
      parts.push(`${field}: ${value}`)
    }
  }
  return parts.length > 0 ? parts.join('; ') : null
}

async function parseError(response) {
  let message = `Сервер ответил ошибкой ${response.status}`
  try {
    const data = await response.json()
    message = formatDrfError(data) ?? message
  } catch {
    // ignore
  }
  const error = new Error(message)
  error.status = response.status
  return error
}

async function request(path, options = {}, retry = true) {
  let response

  try {
    response = await rawRequest(path, options)
  } catch {
    const error = new Error('Сервер недоступен')
    error.status = 0
    throw error
  }

  if (response.status === 401 && retry) {
    const newAccess = await refreshAccess()
    if (newAccess) {
      return request(path, options, false)
    }
    clearTokens()
    unauthorizedHandler?.()
  }

  if (!response.ok) {
    throw await parseError(response)
  }

  if (response.status === 204) {
    return null
  }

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