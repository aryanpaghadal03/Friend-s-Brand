import { createContext, useContext, useEffect, useState } from 'react'

import { useAuth } from './AuthContext'
import api from '../services/api'

const CART_SESSION_KEY = 'friends_brand_cart_session'
const CartContext = createContext(null)

function getStoredSession() {
  return localStorage.getItem(CART_SESSION_KEY)
}

function saveStoredSession(id) {
  if (id) {
    localStorage.setItem(CART_SESSION_KEY, id)
  } else {
    localStorage.removeItem(CART_SESSION_KEY)
  }
}

function getHeaders() {
  const id = getStoredSession()
  return id ? { 'X-Cart-Session': id } : undefined
}

export function CartProvider({ children }) {
  const { user, isLoading: authLoading } = useAuth()
  const [cart, setCart] = useState({ items: [], subtotal: '0.00', item_count: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  async function syncCart() {
    try {
      const { data } = await api.get('/cart', { headers: getHeaders() })
      if (user) {
        // Once authenticated, backend merges any guest session into user's cart; remove session key
        saveStoredSession(null)
      } else {
        saveStoredSession(data.session_id)
      }
      setCart(data)
      setError('')
      return data
    } catch (err) {
      setError('Your bag is unavailable right now.')
      throw err
    }
  }

  // Synchronize cart when auth state changes (initial load, login, logout, user switch)
  useEffect(() => {
    if (authLoading) return
    setIsLoading(true)
    syncCart()
      .catch(() => {})
      .finally(() => setIsLoading(false))
  }, [user?.id, authLoading])

  async function addItem(productVariantId, quantity = 1) {
    const { data } = await api.post('/cart/items', { product_variant_id: productVariantId, quantity }, { headers: getHeaders() })
    if (user) {
      saveStoredSession(null)
    } else {
      saveStoredSession(data.session_id)
    }
    setCart(data)
    return data
  }

  async function updateItem(itemId, quantity) {
    const { data } = await api.put(`/cart/items/${itemId}`, { quantity }, { headers: getHeaders() })
    if (user) {
      saveStoredSession(null)
    } else {
      saveStoredSession(data.session_id)
    }
    setCart(data)
    return data
  }

  async function removeItem(itemId) {
    const { data } = await api.delete(`/cart/items/${itemId}`, { headers: getHeaders() })
    if (user) {
      saveStoredSession(null)
    } else {
      saveStoredSession(data.session_id)
    }
    setCart(data)
    return data
  }

  async function clearCart() {
    try {
      await api.delete('/cart', { headers: getHeaders() })
    } catch (_) {}
    if (!user) {
      saveStoredSession(null)
    }
    setCart({ items: [], subtotal: '0.00', item_count: 0 })
  }

  return (
    <CartContext.Provider value={{ cart, isLoading, error, addItem, updateItem, removeItem, clearCart, refreshCart: syncCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within CartProvider')
  return context
}

