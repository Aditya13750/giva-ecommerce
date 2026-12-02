import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../services/api.js'

const ShopContext = createContext(null)
export const useShop = () => useContext(ShopContext)

const sampleProducts = [
  { id: 'ring-silver', name: 'Silver Classic Solitaire Ring', description: 'A timeless silver solitaire ring with a brilliant zircon centre.', image_url: '/assets/ring.jpg', original_price: 8399, selling_price: 3999, category: 'Rings', inventory: 30, rating: 4.9, rating_count: 377 },
  { id: 'ring-butterfly', name: 'Rose Gold Butterfly Flower Ring', description: 'Rose gold plated ring with floral and butterfly zircon detailing.', image_url: '/assets/ring-butterfly.jpg', original_price: 5999, selling_price: 1399, category: 'Rings', inventory: 25, rating: 4.8, rating_count: 232 },
  { id: 'ring-couple', name: 'Silver Minimal Couple Rings', description: 'A refined matching pair of silver couple bands.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/R02205_1_14931745-02b2-456f-a4f7-8d1f9150360b.jpg?v=1786561442', original_price: 9899, selling_price: 4999, category: 'Rings', inventory: 20, rating: 4.9, rating_count: 202 },
  { id: 'earrings-drizzle', name: 'Silver Zircon Drizzle Drop Earrings', description: 'Sparkling zircon drop earrings for everyday elegance.', image_url: '/assets/earrings.jpg', original_price: 5499, selling_price: 3499, category: 'Earrings', inventory: 32, rating: 4.9, rating_count: 567 },
  { id: 'earrings-pearl', name: 'Silver Pearl Drop Earrings', description: 'Freshwater pearl earrings with sparkling zircon accents.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/ER0376_1_6b653af7-db46-4f1a-ac04-2193aeb4e4c9.jpg?v=1786451400', original_price: 5099, selling_price: 1999, category: 'Earrings', inventory: 28, rating: 4.8, rating_count: 395 },
  { id: 'earrings-butterfly', name: 'Rose Gold Butterfly Sui Dhaga Earrings', description: 'Rose gold butterfly motif earrings with fine dangling chains.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/ER03125_1_29c0fc55-4171-45aa-b977-aefc5994d300.jpg?v=1786593704', original_price: 2199, selling_price: 1299, category: 'Earrings', inventory: 35, rating: 4.7, rating_count: 248 },
  { id: 'bracelet-glitter', name: 'Silver Beautiful Glittering Bracelet', description: 'A sleek adjustable bracelet with a glittering zircon motif.', image_url: '/assets/bracelet.jpg', original_price: 5099, selling_price: 2599, category: 'Bracelets', inventory: 22, rating: 4.8, rating_count: 183 },
  { id: 'bracelet-heartlock', name: 'Silver Heartlock Bracelet', description: 'Elegant heartlock bracelet designed for everyday gifting.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/BR0626_1-min_e64a35c4-168a-4684-9aeb-ecca2bbba09f.jpg?v=1786558714', original_price: 10799, selling_price: 6699, category: 'Bracelets', inventory: 18, rating: 4.8, rating_count: 183 },
  { id: 'bracelet-trooper', name: 'Silver Trooper Bracelet For Him', description: 'A bold silver bracelet created for men.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/BR01867_1_c1a31934-1a42-4055-9b40-a8ea0820b8c1.jpg?v=1788434247', original_price: 8199, selling_price: 5199, category: 'Bracelets', inventory: 16, rating: 4.8, rating_count: 246 },
  { id: 'pendant-angel', name: 'Silver Angel Wings of Protection Necklace', description: 'A heart-shaped zircon pendant protected by silver angel wings.', image_url: '/assets/pendant.jpg', original_price: 5999, selling_price: 3799, category: 'Pendants', inventory: 24, rating: 4.8, rating_count: 742 },
  { id: 'pendant-heart', name: 'Rose Gold Heart Pendant with Link Chain', description: 'A romantic rose gold heart pendant necklace.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/PD01476_1_9aea172c-9155-4d45-8ecd-01ac9cca5002.jpg?v=1789896892', original_price: 6199, selling_price: 1999, category: 'Pendants', inventory: 26, rating: 4.8, rating_count: 454 },
  { id: 'necklace-dreamland', name: 'Rose Gold Dreamland Necklace', description: 'A delicate rose gold necklace inspired by a starlit sky.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/PD03287_5.jpg?v=1776406350', original_price: 8799, selling_price: 3999, category: 'Necklaces', inventory: 21, rating: 4.8, rating_count: 328 },
  { id: 'necklace-star', name: 'Golden Star Constellation Necklace', description: 'Golden constellation necklace for an effortless statement.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/TLPD0562_1.jpg?v=1795694687', original_price: 5499, selling_price: 2999, category: 'Necklaces', inventory: 19, rating: 4.8, rating_count: 960 },
  { id: 'anklet-infinity', name: 'Silver Graceful Infinity Anklet', description: 'An infinity motif anklet with sparkling zircon detailing.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/A0223_2_33a4d93f-ab8c-4879-b6b4-327d020564fb.jpg?v=1786555384', original_price: 6299, selling_price: 3299, category: 'Anklets', inventory: 27, rating: 4.9, rating_count: 398 },
  { id: 'anklet-heart', name: 'Silver Heart Anklet', description: 'A playful silver anklet featuring interlinked heart motifs.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/A0303_2_23887641-d24a-48e6-b3f8-f0269f5384fe.jpg?v=1789897299', original_price: 5499, selling_price: 2499, category: 'Anklets', inventory: 23, rating: 4.8, rating_count: 201 },
  { id: 'toe-rings-lunar', name: 'Oxidised Silver Lunar Petals Toe Rings', description: 'Oxidised silver floral toe rings for a traditional touch.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/TRO295_5.jpg?v=1733490621', original_price: 3399, selling_price: 1999, category: 'Toe Rings', inventory: 30, rating: 4.7, rating_count: 114 },
  { id: 'nose-pin-floret', name: 'Golden Modern Floret Nose Pin', description: 'A delicate gold plated floral nose pin.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/TLNP018_1.jpg?v=1789049415', original_price: 699, selling_price: 299, category: 'Nose Pins', inventory: 40, rating: 4.8, rating_count: 96 },
  { id: 'men-ring-urban', name: 'Silver Urban Band For Him', description: 'A structured silver band for an everyday menswear look.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/R03526_1_018f0d8c-d609-4320-aaf6-7482d9fd0523.jpg?v=1786556047', original_price: 12999, selling_price: 5899, category: "Men's Jewellery", inventory: 14, rating: 4.8, rating_count: 791 },
  { id: 'men-earrings-hoop', name: 'Golden Flux Hoop Earring For Him', description: 'Gold plated geometric hoop earring for men.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/MER0130_1_bb1e1e5f-82c9-4119-9e16-a78f77d653f9.jpg?v=1786512711', original_price: 11199, selling_price: 5099, category: "Men's Jewellery", inventory: 12, rating: 4.7, rating_count: 171 },
  { id: 'kids-bracelet', name: 'Silver Sweet Beads Kids Bracelet', description: 'A playful hypoallergenic bracelet designed for children.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/KBR0112_1_32bcc1d1-38a6-48fb-8ab7-5ddd621f0e48.jpg?v=1786557584', original_price: 3299, selling_price: 899, category: 'Kids Jewellery', inventory: 25, rating: 4.8, rating_count: 112 },
  { id: 'gift-set-valentine', name: 'Rose Gold Princess Set of Three', description: 'A coordinated pendant, ring and earrings gifting set.', image_url: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/PD01991_ER053_R01615_5.jpg?v=1714043075', original_price: 16799, selling_price: 9699, category: 'Gifts', inventory: 15, rating: 4.9, rating_count: 138 }
]

export const localImageFor = product => {
  const name = String(product.name || '').toLowerCase()
  const category = String(product.category || '').toLowerCase()
  if (name.includes('925 sterling silver charm finger ring') || name.includes('silver charm finger ring')) return '/assets/silver-charm-ring.jpeg'
  if (category.includes('ring')) return name.includes('butterfly') ? '/assets/ring-butterfly.jpg' : '/assets/ring.jpg'
  if (category.includes('earring')) return '/assets/earrings.jpg'
  if (category.includes('bracelet')) return '/assets/bracelet.jpg'
  if (category.includes('pendant') || category.includes('necklace')) return '/assets/pendant.jpg'
  return '/assets/ring.jpg'
}

const productNameKey = product => String(product.name || '').trim().toLowerCase()
const publicProductAssets = new Map([
  ['silver-charm-ring.jpeg', '/assets/silver-charm-ring.jpeg'],
  ['product.jpeg', '/assets/silver-charm-ring.jpeg'],
  ['ring-thumb.jpg', '/assets/silver-charm-ring.jpeg'],
  ['ring.jpg', '/assets/ring.jpg'],
  ['ring-butterfly.jpg', '/assets/ring-butterfly.jpg'],
  ['earrings.jpg', '/assets/earrings.jpg'],
  ['bracelet.jpg', '/assets/bracelet.jpg'],
  ['pendant.jpg', '/assets/pendant.jpg']
])

export const resolveProductImageUrl = product => {
  const image = String(product.image_url || '').trim()
  const name = productNameKey(product)
  const isCharmRing = name.includes('925 sterling silver charm finger ring') || name.includes('silver charm finger ring')
  const sampleMatch = sampleProducts.find(sample => productNameKey(sample) === name)

  if (isCharmRing) {
    return '/assets/silver-charm-ring.jpeg'
  }

  if (!image) return sampleMatch?.image_url || ''
  const imageBasename = image.split(/[\\/]/).pop()?.split('?')[0].toLowerCase()
  const bundledAsset = publicProductAssets.get(imageBasename)
  if (bundledAsset && (/assets[\\/]/i.test(image) || /^(?:file:|[a-z]:[\\/]|\\\\)/i.test(image))) return bundledAsset
  if (/^(?:file:|[a-z]:[\\/]|\\\\)/i.test(image)) return sampleMatch?.image_url || ''

  if (/^https?:\/\//i.test(image)) {
    try {
      const url = new URL(image)
      if (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '0.0.0.0') {
        return sampleMatch?.image_url || ''
      }
      const configuredApiUrl = import.meta.env.VITE_API_URL || ''
      let configuredApiHost = ''
      if (configuredApiUrl) {
        try { configuredApiHost = new URL(configuredApiUrl, 'https://app.invalid').hostname.toLowerCase() } catch {}
      }
      if (url.hostname.toLowerCase() === configuredApiHost && url.pathname.toLowerCase().startsWith('/assets/')) {
        return publicProductAssets.get(url.pathname.split('/').pop()?.toLowerCase()) || sampleMatch?.image_url || ''
      }
      if (url.protocol === 'http:') url.protocol = 'https:'
      return url.href
    } catch {
      return sampleMatch?.image_url || ''
    }
  }

  if (image.startsWith('//')) return `https:${image}`
  if (/^assets\\//i.test(image)) return `/${image}`
  if (/^\/assets\//i.test(image)) return publicProductAssets.get(image.split('/').pop()?.toLowerCase()) || image
  return image
}

export function ShopProvider({ children }) {
  const [products, setProducts] = useState(sampleProducts)
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('giva_cart') || '[]'))
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('giva_wishlist') || '[]'))
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('giva_user') || 'null'))
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/products').then(r => {
      if (!r.data?.length) return
      const remote = r.data.map((item, index) => {
        const localMatch = sampleProducts.find(p => p.category === item.category) || sampleProducts[index % sampleProducts.length]
        return {
          ...item,
          image_url: resolveProductImageUrl(item),
          selling_price: item.selling_price || localMatch?.selling_price,
          original_price: item.original_price || localMatch?.original_price,
          rating: localMatch?.rating || 4.5,
          rating_count: localMatch?.rating_count || 100
        }
      })
      const merged = [...remote]
      sampleProducts.forEach(local => {
        if (!merged.some(item => item.name === local.name)) merged.push(local)
      })
      setProducts(merged)
    }).catch(() => {})
  }, [])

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

  const logout = () => {
    localStorage.removeItem('giva_access')
    localStorage.removeItem('giva_refresh')
    localStorage.removeItem('giva_user')
    localStorage.removeItem('giva_orders')
    localStorage.setItem('giva_cart', '[]')
    localStorage.setItem('giva_wishlist', '[]')
    setUser(null)
    setCart([])
    setWishlist([])
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = cart.reduce((sum, item) => sum + Number(item.selling_price || item.price || 0) * item.quantity, 0)

  const value = useMemo(() => ({ products, cart, wishlist, user, setUser, logout, loading, setLoading, addToCart, removeFromCart, toggleWishlist, cartCount, subtotal }), [products, cart, wishlist, user, loading, cartCount, subtotal])
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}
