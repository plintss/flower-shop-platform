const KEY = 'flower-shop-cart'

export function loadCart() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) {
      return []
    }

    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveCart(cartItems) {
  localStorage.setItem(KEY, JSON.stringify(cartItems))
}