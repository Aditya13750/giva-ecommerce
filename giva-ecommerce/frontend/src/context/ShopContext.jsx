import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../services/api.js'

const ShopContext = createContext(null)
export const useShop = () => useContext(ShopContext)

const sampleProducts = [
  { id: 'ring', name: '925 Sterling Silver Charm Finger Ring', description: '925 Sterling Silver Charm fingerRing, Adjustable Rings For Women.', image_url: '/assets/product.jpeg', original_price: 5499, selling_price: 1819, category: 'Rings', inventory: 25, rating: 4.2, rating_count: 123 },
  { id: 'bracelet', name: 'Silver Evil Eye Style Bracelet', description: 'Silver evil eye bracelet for everyday elegance.', image_url: '', original_price: 8999, selling_price: 5599, category: 'Bracelets', inventory: 12, rating: 4.8, rating_count: 1400 },
  { id: 'pendant', name: 'Rose Gold Heart Pendant', description: 'Rose gold heart pendant necklace.', image_url: '', original_price: 3999, selling_price: 2499, category: 'Pendants', inventory: 18, rating: 4.6, rating_count: 842 },
  { id: 'earrings', name: 'Silver Zircon Hoop Earrings', description: 'Silver zircon hoop earrings.', image_url: '', original_price: 4999, selling_price: 3299, category: 'Earrings', inventory: 20, rating: 4.5, rating_count: 620 },
]

export function ShopProvider({ children }) {
  const [products, setProducts] = useState(sampleProducts)
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('giva_cart') || '[]'))
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('giva_wishlist') || '[]'))
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('giva_user') || 'null'))
  const [loading, setLoading] = useState(false)

  useEffect(() => { api.get('/products').then(r => r.data?.length && setProducts(r.data)).catch(() => {}) }, [])

  const addToCart = product => setCart(items => {
    const found = items.find(item => item.id === product.id)
    const next = found ? items.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...items, { ...product, quantity: 1 }]
    localStorage.setItem('giva_cart', JSON.stringify(next))
    return next
  })
  const removeFromCart = id => setCart(items => {
    const next = items.filter(item => item.id !== id)
    localStorage.setItem('giva_cart', JSON.stringify(next))
    return next
  })
  const toggleWishlist = product => setWishlist(items => {
    const next = items.some(item => item.id === product.id) ? items.filter(item => item.id !== product.id) : [...items, product]
    localStorage.setItem('giva_wishlist', JSON.stringify(next))
    return next
  })

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = cart.reduce((sum, item) => sum + Number(item.selling_price || item.price || 0) * item.quantity, 0)

  const value = useMemo(() => ({ products, cart, wishlist, user, setUser, loading, setLoading, addToCart, removeFromCart, toggleWishlist, cartCount, subtotal }), [products, cart, wishlist, user, loading, cartCount, subtotal])
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}
