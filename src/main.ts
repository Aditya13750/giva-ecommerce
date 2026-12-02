import './style.css'
import productImage from './assets/giva-925-ring.jpg'

const app = document.querySelector<HTMLDivElement>('#app')!
type DemoUser = { id: string; name: string; phone: string; email?: string }
type DemoOrderItem = { id: string; name: string; description?: string; image_url?: string; quantity: number; selling_price: number | string; original_price?: number | string }
type DemoOrder = { id: string; order_number: string; order_date: string; status: string; subtotal: number | string; discount: number | string; delivery_charge: number | string; final_amount: number | string; payment_status?: string; payment_method?: string; recipient_name?: string; recipient_phone?: string; shipping_address?: string; items: DemoOrderItem[] }
type DemoOrderDetails = { order: DemoOrder; items: DemoOrderItem[]; events: { id: string; event_name: string; description: string; event_date: string; event_time?: string; status: string }[] }

const configuredApiUrl = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const apiBase = configuredApiUrl
  ? (configuredApiUrl.endsWith('/api') ? configuredApiUrl : `${configuredApiUrl}/api`)
  : import.meta.env.PROD ? 'https://giva-ecommerce.onrender.com/api' : '/api'

const savedUser = localStorage.getItem('giva_user')

const state = {
  screen: 'home',
  cart: 0,
  wishlist: new Set<number>(),
  category: 'All',
  search: '',
  sort: 'Popular',
  metal: 'All',
  maxPrice: 9000,
  menuOpen: false,
  filtersOpen: false,
  searchOpen: false,
  locationOpen: false,
  locationGranted: false,
  locationText: 'Gurugram 122001',
  locationCoordinates: { latitude: 28.4595, longitude: 77.0266 },
  selectedProductId: 1,
  activeCollection: 'Silver',
  paymentMethod: '',
  demoOrderPlaced: false,
  user: savedUser ? JSON.parse(savedUser) as DemoUser : null,
  accessToken: localStorage.getItem('giva_access') || '',
  orders: [] as DemoOrder[],
  ordersLoading: false,
  ordersError: '',
  selectedOrderId: '',
  selectedOrder: null as DemoOrderDetails | null,
  orderDetailLoading: false,
  loginMessage: '',
  toast: '',
}

const products = [
  { id: 1, name: '925 Silver Charm Finger Ring', price: 1819, mrp: 5499, rating: '4.2', reviews: '123', image: productImage, collections: ['Silver','Demifine'], tag: 'Bestseller' },
  { id: 2, name: 'Silver Evil Eye Bracelet', price: 5599, mrp: 8999, rating: '4.8', reviews: '1.4k', image: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/BR0713_1_6788a31f-58df-44de-9b4b-cbdaee88f214.jpg?v=1786452180', collections: ['Silver','Demifine'], tag: 'New' },
  { id: 3, name: 'Rose Gold Heart Pendant', price: 2499, mrp: 3999, rating: '4.6', reviews: '842', image: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/PD01476_1_9aea172c-9155-4d45-8ecd-01ac9cca5002.jpg?v=1789896892', collections: ['Gold','Demifine'], tag: 'Trending' },
  { id: 4, name: 'Silver Zircon Hoop Earrings', price: 3299, mrp: 4999, rating: '4.5', reviews: '620', image: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/ER0289_1_52e22345-46e3-44c6-a530-01330de517db.jpg?v=1786451788', collections: ['Silver','Demifine'], tag: 'Popular' },
  { id: 5, name: 'Gold Plated Chain Necklace', price: 4299, mrp: 6999, rating: '4.7', reviews: '510', image: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/CH0204_1_9de2c4c8-7db2-479d-80b0-d52a8f09ac4c.jpg?v=1786592764', collections: ['Gold'], tag: 'New' },
  { id: 6, name: 'Men’s Silver Curb Chain', price: 2999, mrp: 4499, rating: '4.4', reviews: '380', image: 'https://cdn.shopify.com/s/files/1/0061/8378/0442/files/CH0230_1_6e7f3935-c72d-43b0-abd0-f686f28bf597.jpg?v=1786452075', collections: ['Silver'], tag: 'Bestseller' },
]

function icon(name: string, size = 22) {
  const icons: Record<string, string> = {
    search: '⌕', heart: '♡', cart: '🛒', user: '♙', menu: '☰', home: '⌂', gift: '◇', offer: '♢', stores: '⌖', back: '‹', copy: '▢', arrow: '›', pin: '⌖', bag: '▣', truck: '▰', bell: '♢'
  }
  return `<span class="icon" style="font-size:${size}px">${icons[name] || '•'}</span>`
}

function toast(message: string) {
  state.toast = message
  render()
  setTimeout(() => { state.toast = ''; render() }, 1800)
}

function escapeHtml(value: unknown) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!)
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  if (state.accessToken) headers.set('Authorization', `Bearer ${state.accessToken}`)
  const response = await fetch(`${apiBase}${path}`, { ...init, headers })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`)
  return data as T
}

async function loadOrders() {
  if (!state.user || !state.accessToken) return
  state.ordersLoading = true
  state.ordersError = ''
  render()
  try {
    state.orders = await apiRequest<DemoOrder[]>('/orders')
  } catch (error) {
    state.ordersError = error instanceof Error ? error.message : 'Could not load orders'
  } finally {
    state.ordersLoading = false
    if (state.screen === 'orders') render()
  }
}

async function loadOrderDetails(orderId: string) {
  if (!state.user || !state.accessToken || !orderId) return
  state.orderDetailLoading = true
  state.selectedOrder = null
  render()
  try {
    state.selectedOrder = await apiRequest<DemoOrderDetails>(`/orders/${encodeURIComponent(orderId)}`)
  } catch (error) {
    state.ordersError = error instanceof Error ? error.message : 'Could not load order details'
  } finally {
    state.orderDetailLoading = false
    if (state.screen === 'order-details' || state.screen === 'tracking') render()
  }
}

function navigate(screen: string) {
  state.screen = screen
  state.menuOpen = false
  state.locationOpen = false
  state.filtersOpen = false
  window.scrollTo({ top: 0, behavior: 'smooth' })
  render()
  if (screen === 'orders') void loadOrders()
  if ((screen === 'order-details' || screen === 'tracking') && state.selectedOrderId) void loadOrderDetails(state.selectedOrderId)
}

function header(title = '') {
  if (title) {
    return `<header class="appbar"><button class="plain backbtn" data-nav="back">‹</button><h1>${title}</h1><button class="help-btn">Help</button></header>`
  }
  return `<header class="giva-header"><button class="plain menu" id="open-menu">${icon('menu', 24)}</button><div class="brand">GIVA<span>NOW</span></div><div class="header-actions"><button class="plain" data-nav="profile" aria-label="Profile">${icon('user', 23)}</button><button class="plain" data-nav="wishlist">${icon('heart', 25)}</button><button class="plain cart-head" data-nav="cart">${icon('cart', 23)}${state.cart ? `<b>${state.cart}</b>` : ''}</button></div></header>`
}

function bottomNav(active: string) {
  const items = [['home','home','Home'],['gifts','gift','Gifts'],['offers','offer','Offers'],['stores','stores','Stores'],['profile','user','Profile']]
  return `<nav class="bottom-nav">${items.map(([screen, ic, label]) => `<button class="${active === screen ? 'active' : ''}" data-nav="${screen}">${icon(ic, 21)}<span>${label}</span></button>`).join('')}</nav>`
}

function productCard(p: typeof products[number], compact = false) {
  const wished = state.wishlist.has(p.id)
  const image = `<img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.remove()"/>`
  return `<article class="product-card ${compact ? 'compact' : ''}" data-product="${p.id}"><div class="product-media">${image}<button class="wish ${wished ? 'wished' : ''}" data-wish="${p.id}">${wished ? '♥' : '♡'}</button><span class="rating">★ ${p.rating} <small>| ${p.reviews}</small></span></div><div class="product-info"><h3>${p.name}</h3><div class="price"><strong>₹${p.price.toLocaleString('en-IN')}</strong><del>₹${p.mrp.toLocaleString('en-IN')}</del></div></div></article>`
}

function home() {
  const collectionProducts = products.filter(product => product.collections.includes(state.activeCollection))
  const collectionCopy = state.activeCollection === 'Gold' ? 'Golden signatures' : state.activeCollection === 'Demifine' ? 'Everyday fine details' : 'Love for Silver'
  return `${header()}<main class="page home-page"><section class="store-strip" id="open-location"><span>⌖ Nearest store is 0.2 km away</span><button>Navigate ›</button></section><div class="content-pad"><div class="search-row"><button class="search" id="open-search"><span>GIVA</span><em>${state.search || 'Search "Collection"'}</em>${icon('search')}</button><button class="store-btn" data-nav="stores">${icon('stores')}<b>Find<br/>Stores</b></button></div><div class="tabs">${['Gold','Silver','Demifine'].map(collection=>`<button class="${state.activeCollection===collection?'active':''}" data-collection="${collection}">${collection}</button>`).join('')}</div><div class="hero-banner"><div><small>${collectionCopy}</small><b>UPTO</b><strong>50% OFF</strong><span>on ${state.activeCollection.toLowerCase()} jewellery</span></div><div class="hero-ring"></div></div><div class="dots"><i></i><i class="active"></i><i></i><i></i></div><div class="category-grid">${[['Pendants','◇'],['Rings','○'],['Earrings','◊'],['Bracelets','⌁'],['Mangalsutra','⋈'],['New Launch','✦'],['Men\'s','◆'],['Gift Cards','▱']].map(([name,symbol]) => `<button data-category="${name}"><span class="category-art">${symbol}</span><b>${name}</b></button>`).join('')}</div><div class="section-head"><h2>${state.activeCollection} Best Sellers</h2><button data-nav="categories">View all</button></div><div class="product-row">${collectionProducts.map(p => productCard(p, true)).join('')}</div><div class="section-head"><h2>GIVA Essentials</h2><button data-nav="categories">View all</button></div><div class="product-row">${collectionProducts.slice(1).map(p => productCard(p, true)).join('')}</div></div></main>${bottomNav('home')}`
}

function categories() {
  let filtered = products.filter(p => state.category === 'All' || state.category === 'Rings' && p.id === 1 || p.name.toLowerCase().includes(state.category.toLowerCase()) || p.tag.toLowerCase().includes(state.category.toLowerCase()))
  if (state.search) filtered = filtered.filter(p => p.name.toLowerCase().includes(state.search.toLowerCase()))
  filtered = filtered.filter(p => p.price <= state.maxPrice)
  if (state.sort === 'Price low to high') filtered = [...filtered].sort((a, b) => a.price - b.price)
  if (state.sort === 'Price high to low') filtered = [...filtered].sort((a, b) => b.price - a.price)

  const cats = ['All','Rings','Earrings','Pendants','Bracelets','Necklaces','Men\'s Jewellery','Gifts']
  return `${header()}<main class="page"><div class="content-pad"><div class="search-row"><div class="search"><span>GIVA</span><input id="search-input" value="${state.search}" placeholder="Search jewellery"/><b>${icon('search')}</b></div><button class="filter-button" id="open-filters">☷ Filters</button></div><h1 class="page-title">Explore Jewellery</h1><div class="filter-chips">${cats.map(c => `<button class="${state.category === c ? 'active' : ''}" data-category="${c}">${c}</button>`).join('')}</div><div class="list-toolbar"><span>${filtered.length} designs</span><select id="sort"><option ${state.sort === 'Popular' ? 'selected' : ''}>Popular</option><option ${state.sort === 'Price low to high' ? 'selected' : ''}>Price low to high</option><option ${state.sort === 'Price high to low' ? 'selected' : ''}>Price high to low</option><option ${state.sort === 'New arrivals' ? 'selected' : ''}>New arrivals</option></select></div><div class="product-grid">${filtered.map(p => productCard(p)).join('')}</div></div></main>${state.filtersOpen ? `<div class="drawer-backdrop" id="close-filters"><aside class="filter-drawer" id="filter-panel"><div class="drawer-head"><h2>Filters</h2><button id="close-filter-button">×</button></div><label>Maximum price: ₹${state.maxPrice.toLocaleString('en-IN')}</label><input id="price-filter" type="range" min="2000" max="9000" step="500" value="${state.maxPrice}"/><label>Metal</label><div class="filter-options">${['All','Silver','Gold','Rhodium'].map(m => `<button class="${state.metal === m ? 'active' : ''}" data-metal="${m}">${m}</button>`).join('')}</div><button class="apply-filter" id="apply-filters">Apply Filters</button></aside></div>` : ''}${bottomNav('home')}`
}

function product() {
  const p = products.find(item => item.id === state.selectedProductId) || products[0]
  const discount = Math.round((1 - p.price / p.mrp) * 100)
  const media = `<img src="${p.image}" alt="${p.name}" onerror="this.remove()"/>`
  const title = p.id === 1 ? '925 Sterling Silver Charm fingerRing, Adjustable Rings For Women.' : p.name
  const options = p.id === 1
    ? '<button class="size-chip">Adjustable</button><div class="metal"><b>Selected Plating:</b> Rhodium</div>'
    : '<div class="size-row"><b>Available variants</b><button>Size Guide</button></div><button class="size-chip">Standard</button><div class="metal"><b>Selected Finish:</b> Premium</div>'
  return `${header()}<main class="page product-page"><button class="floating-back plain" data-nav="back">‹</button><div class="detail-media">${media}<span class="rating-detail">★ ${p.rating} <small>| ${p.reviews}</small></span></div><section class="detail-body">${options}<div class="brand-line"><b>GIVA</b><span>Visit store</span></div><h1>${title}</h1><div class="detail-price"><span>${discount}% OFF</span><del>₹${p.mrp.toLocaleString('en-IN')}</del><strong>₹${p.price.toLocaleString('en-IN')}</strong></div><div class="coupon"><b>WOW! DEAL</b><div><strong>Buy at ₹${p.price.toLocaleString('en-IN')}</strong><small>Secure shopping</small></div><span>⌃</span></div><div class="detail-actions"><button class="outline" id="add-cart">${icon('cart')}<span>Add to Cart</span></button><button class="buy" id="buy-now">Buy at ₹${p.price.toLocaleString('en-IN')}</button></div></section></main>`
}

function cart() {
  if (!state.cart) {
    return `${header('Shopping Cart')}<main class="page scroll-page"><div class="content-pad"><div class="empty"><b>🛒</b><h2>Your cart is empty</h2><p>Add jewellery before placing an order.</p><button data-nav="categories">Explore Jewellery</button></div></div></main>`
  }
  const p = products.find(item => item.id === state.selectedProductId) || products[0]
  const cartMedia = `<img src="${p.image}" alt="${p.name}" onerror="this.remove()"/>`
  return `${header('Shopping Cart')}<main class="page scroll-page"><div class="content-pad"><div class="cart-card">${cartMedia}<div><h3>${p.name}</h3><p>${p.id === 1 ? 'Adjustable • Silver • Rhodium' : 'Standard • Premium finish'}</p><div class="qty"><button id="qty-minus">−</button><span>${state.cart}</span><button id="qty-plus">+</button></div><strong>₹${p.price.toLocaleString('en-IN')}</strong></div></div><button class="coupon-row"><span>◎</span><b>Apply Coupon</b><em>View offers ›</em></button><section class="price-box"><h2>Price Details</h2><div><span>Product price</span><b>₹${p.price.toLocaleString('en-IN')}</b></div><div class="green"><span>Diwali discount (simulated)</span><b>-₹${p.price.toLocaleString('en-IN')}</b></div><div><span>Delivery</span><b>₹0</b></div><div class="total"><span>Total payable</span><b>₹0</b></div></section><button class="checkout" data-nav="checkout">Continue to Checkout</button></div></main>`
}

function checkout() {
  if (!state.cart) { navigate('cart'); return '' }
  return `${header('Checkout')}<main class="page scroll-page"><div class="content-pad"><section class="checkout-section"><h2>Delivery Address</h2><div class="address-card"><b>Riya</b><p>${state.locationText}</p><p>R-5 Block E, Neelam Mata Road, Mayur Vihar</p><button id="use-location">Update</button></div></section><section class="checkout-section"><h2>Gift Message</h2><textarea placeholder="Add a gift message (optional)"></textarea></section><section class="checkout-section"><h2>Payment</h2><div class="payment-options"><button class="${state.paymentMethod === 'UPI' ? 'active' : ''}" data-payment="UPI"><b>UPI</b><span>GPay / PhonePe / Paytm</span></button><button class="${state.paymentMethod === 'Card' ? 'active' : ''}" data-payment="Card"><b>Credit / Debit Card</b><span>Test mode</span></button><button class="${state.paymentMethod === 'COD' ? 'active' : ''}" data-payment="COD"><b>Cash on Delivery</b><span>Available for demo</span></button></div></section><section class="checkout-section"><h2>Order Summary</h2><div class="summary-row"><span>Product price</span><b>₹1,819</b></div><div class="summary-row green"><span>Simulated Diwali discount</span><b>-₹1,819</b></div><div class="summary-row"><span>Delivery</span><b>₹0</b></div><div class="summary-row total"><span>Final payable</span><b>₹0</b></div><p class="demo-note">No real payment is taken in this simulated offer.</p></section><button class="checkout" id="place-order" ${state.paymentMethod ? '' : 'disabled'}>${state.paymentMethod ? 'Place Demo Order' : 'Select a payment method'}</button></div></main>`
}

function wishlist() {
  const saved = products.filter(p => state.wishlist.has(p.id))
  return `${header('Wishlist')}<main class="page scroll-page"><div class="content-pad"><h1 class="page-title">Saved Products</h1>${saved.length ? `<div class="product-grid">${saved.map(p => productCard(p)).join('')}</div>` : `<div class="empty"><b>♡</b><h2>Your wishlist is empty</h2><p>Save jewellery you love.</p><button data-nav="categories">Explore Jewellery</button></div>`}</div></main>${bottomNav('profile')}`
}

function profile() {
  if (!state.user) return `${header('Profile')}<main class="page scroll-page"><div class="content-pad"><div class="empty"><b>♙</b><h2>Sign in to your account</h2><p>Sign in to see your saved orders and account details.</p><button data-nav="login">Login</button></div></div></main>${bottomNav('profile')}`
  return `${header('Profile')}<main class="page scroll-page"><div class="profile-head"><div class="avatar">${escapeHtml(state.user.name?.[0] || 'R')}</div><div><h2>${escapeHtml(state.user.name)}</h2><p>${escapeHtml(state.user.phone)}</p></div></div><div class="profile-menu"><button data-nav="orders"><b>My Orders</b><span>›</span></button>${[['My Wishlist','wishlist'],['My Addresses','address'],['My Wallet','wallet'],['Rewards','offers'],['Help & Support','support'],['Settings','settings']].map(([label,screen]) => `<button data-nav="${screen}"><b>${label}</b><span>›</span></button>`).join('')}<button id="logout"><b>Logout</b><span>›</span></button></div></main>${bottomNav('profile')}`
}

function offers() {
  return `${header()}<main class="page scroll-page"><div class="content-pad"><h1 class="page-title">Offers & Rewards</h1><div class="offers-banner"><small>SIMULATED PROMOTION</small><h2>100% Diwali Discount</h2><p>Applicable demo amount: ₹1,819</p></div><h2 class="subhead">Coupons</h2><div class="coupon-card"><div class="ticket">%</div><div><b>DIWALI100</b><p>Simulated 100% discount</p></div><button>Applied</button></div><h2 class="subhead">Wallet</h2><button class="wallet-card" data-nav="wallet"><div><small>Available balance</small><strong>₹0</strong></div><span>›</span></button></div></main>${bottomNav('offers')}`
}

function wallet() { return `${header('GIVA Wallet')}<main class="page scroll-page"><div class="content-pad"><div class="wallet-hero"><small>Wallet balance</small><h1>₹0</h1><p>Cashback history</p></div><h2>Transactions</h2><div class="empty-small">No wallet transactions</div></div></main>` }

function stores() {
  const { latitude, longitude } = state.locationCoordinates
  const span = 0.035
  const bounds = `${longitude-span},${latitude-span},${longitude+span},${latitude+span}`
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bounds}&layer=mapnik&marker=${latitude},${longitude}`
  const searchUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(`GIVA store near ${state.locationText}`)}`
  return `${header()}<main class="page scroll-page"><div class="store-locator-page"><div class="store-locator-heading"><div><p class="store-eyebrow">GIVA STORES</p><h1 class="page-title">Store Locator</h1></div><button class="store-location-button" id="use-store-location">${icon('pin',18)}<span>Use my location</span></button></div><section class="store-map-section"><div class="store-map-heading"><div><b>Map area</b><span>${escapeHtml(state.locationText)}</span></div><a href="${searchUrl}" target="_blank" rel="noreferrer">Open map ↗</a></div><iframe class="store-map-frame" title="Map around ${escapeHtml(state.locationText)}" src="${mapUrl}" loading="lazy" referrerpolicy="no-referrer" allowfullscreen></iframe><p class="map-attribution">Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors</p></section><section class="store-results"><div class="store-results-heading"><div><p class="store-eyebrow">NEAR YOU</p><h2>Nearby GIVA Stores</h2></div><a href="${searchUrl}" target="_blank" rel="noreferrer">Search map ↗</a></div><div class="stores-empty"><span>${icon('stores',24)}</span><div><h3>Store listings aren’t available here yet</h3><p>Use the map search to check for GIVA locations near ${escapeHtml(state.locationText)}.</p></div></div></section></div></main>${bottomNav('stores')}`
}

function gifts() { return `${header()}<main class="page scroll-page"><div class="content-pad"><h1 class="page-title">Gifts</h1><div class="gift-grid"><button><span>For Her</span></button><button><span>For Him</span></button></div><h2>Personalised Jewellery</h2><div class="product-row">${products.slice(1,5).map(p => productCard(p, true)).join('')}</div></div></main>${bottomNav('gifts')}` }

function orderHistory() {
  if (!state.user) return `${header('My Orders')}<main class="page scroll-page"><div class="content-pad"><div class="empty"><b>▣</b><h2>Sign in to view your orders</h2><button data-nav="login">Login</button></div></div></main>`
  if (state.ordersLoading) return `${header('My Orders')}<main class="page scroll-page"><div class="content-pad"><div class="empty-small">Loading your orders…</div></div></main>`
  if (state.ordersError) return `${header('My Orders')}<main class="page scroll-page"><div class="content-pad"><div class="empty"><h2>Orders unavailable</h2><p>${escapeHtml(state.ordersError)}</p><button data-nav="orders">Retry</button></div></div></main>`
  if (!state.orders.length) return `${header('My Orders')}<main class="page scroll-page"><div class="content-pad"><div class="empty"><b>▣</b><h2>No orders yet</h2><p>Your placed orders will appear here.</p><button data-nav="categories">Explore Jewellery</button></div></div></main>`
  return `${header('My Orders')}<main class="page scroll-page"><div class="content-pad">${state.orders.map(order => {
    const item = order.items?.[0]
    const image = item && /charm finger ring|925 sterling silver/i.test(item.name) ? productImage : item?.image_url?.startsWith('https://') ? item.image_url : ''
    return `<article class="order-card"><div class="order-status">${escapeHtml(order.status)}</div><div class="order-product">${image ? `<img src="${image}" alt="${escapeHtml(item?.name)}"/>` : ''}<div><h3>${escapeHtml(item?.name || 'GIVA Jewellery')}</h3><p>Order ID: ${escapeHtml(order.order_number)}</p><p>${new Date(order.order_date).toLocaleDateString('en-IN')}</p><p>${escapeHtml(order.recipient_name || '')} ${escapeHtml(order.recipient_phone || '')}</p></div></div><div class="order-prices"><div><small>Subtotal</small><b>₹${Number(order.subtotal || 0).toLocaleString('en-IN')}</b></div><div><small>Final payable</small><b>₹${Number(order.final_amount || 0).toLocaleString('en-IN')}</b></div></div><div class="order-actions"><button data-nav="order-details" data-order-id="${escapeHtml(order.id)}">View Order Details</button><button data-nav="tracking" data-order-id="${escapeHtml(order.id)}">Track Order</button></div></article>`
  }).join('')}</div></main>`
}

function orderDetails() {
  if (!state.user) return `${header('Order Details')}<main class="page scroll-page"><div class="content-pad"><div class="empty"><h2>Sign in to view this order</h2><button data-nav="login">Login</button></div></div></main>`
  if (state.orderDetailLoading) return `${header('Order Details')}<main class="page scroll-page"><div class="content-pad"><div class="empty-small">Loading order details…</div></div></main>`
  const details = state.selectedOrder
  if (!details) return `${header('Order Details')}<main class="page scroll-page"><div class="content-pad"><div class="empty"><h2>Order unavailable</h2><p>${escapeHtml(state.ordersError || 'Select an order from your history.')}</p><button data-nav="orders">Back to orders</button></div></div></main>`
  const { order, items } = details
  const item = items[0]
  const recipientName = order.recipient_name || state.user.name
  const recipientPhone = order.recipient_phone || state.user.phone
  return `${header('Order Details')}<main class="page scroll-page"><div class="content-pad"><div class="order-detail-product">${item ? `<img src="${/charm finger ring|925 sterling silver/i.test(item.name) ? productImage : escapeHtml(item.image_url || '')}" alt="${escapeHtml(item.name)}"/>` : ''}<div><h2>${escapeHtml(item?.name || 'GIVA Jewellery')}</h2><p>Colour: Silver • Adjustable • Rhodium</p><p>Recipient: ${escapeHtml(recipientName)} • ${escapeHtml(recipientPhone)}</p></div></div><button class="order-number" id="copy-order"><span>Order #${escapeHtml(order.order_number)}</span><b>▢ Copy</b></button><section class="return-card"><div class="collapse-head"><h2>${escapeHtml(order.status)}</h2><span>⌃</span></div><p>Your item has been delivered</p><div class="refund"><b>Refund Request</b><strong>Cancelled</strong></div><div class="policy">ⓘ <span>Return policy ended on Nov 14</span></div><button data-nav="tracking" data-order-id="${escapeHtml(order.id)}">See all updates</button></section><section class="promise"><h2>Return window</h2><div>⟳ &nbsp; <b>Ended on November 14</b></div></section><section class="recent"><h2>Recent Issues</h2><div><span>You had a Query with us</span><b>Resolved • Nov 09</b></div></section><section class="price-box"><h2>Price Details</h2><div><span>Original product price</span><b>₹${Number(item?.original_price || 0).toLocaleString('en-IN')}</b></div><div><span>Product price</span><b>₹${Number(order.subtotal || 0).toLocaleString('en-IN')}</b></div><div class="green"><span>Discount</span><b>-₹${Number(order.discount || 0).toLocaleString('en-IN')}</b></div><div><span>Delivery</span><b>₹${Number(order.delivery_charge || 0).toLocaleString('en-IN')}</b></div><div class="total"><span>Final payable</span><b>₹${Number(order.final_amount || 0).toLocaleString('en-IN')}</b></div><small>${escapeHtml(order.payment_status || order.payment_method || 'No payment required')}</small></section><button class="plain order-number" data-nav="orders">Back to My Orders</button></div></main>`
}

function tracking() {
  if (!state.user) return `${header('Track Order')}<main class="page scroll-page"><div class="content-pad"><div class="empty"><h2>Sign in to track this order</h2><button data-nav="login">Login</button></div></div></main>`
  if (state.orderDetailLoading) return `${header('Track Order')}<main class="page scroll-page"><div class="empty-small">Loading tracking updates…</div></main>`
  if (state.selectedOrder?.events.length) {
    const order = state.selectedOrder.order
    const sequence = ['Order Confirmed', 'Seller Processed', 'Picked Up', 'Shipped', 'Hub Received', 'Delivery Attempted', 'Out For Delivery', 'Delivered', 'Return Cancelled']
    const orderedEvents = [...state.selectedOrder.events].sort((first, second) => sequence.indexOf(first.event_name) - sequence.indexOf(second.event_name))
    return `${header('Track Order')}<main class="page scroll-page"><div class="tracking-head"><span>Order: ${escapeHtml(order.order_number)}</span><b>${escapeHtml(order.status)}</b></div><div class="timeline">${orderedEvents.map(event => `<div class="timeline-row"><div class="timeline-line"><i class="${escapeHtml(event.status || 'completed')}"></i></div><article><div class="event-title"><h2>${escapeHtml(event.event_name)}</h2><time>${escapeHtml(event.event_date)}</time></div><p>${escapeHtml(event.description)}</p>${event.event_time ? `<time class="event-time">${escapeHtml(event.event_time)}</time>` : ''}</article></div>`).join('')}</div></main>`
  }
  const events = [
    ['Order Confirmed','Thu, 5 Nov ’26','3:34 AM','Your Order has been placed.','Seller has processed your order. 4:21 PM|Your item has been picked up by delivery partner. 4:21 PM','green'],
    ['Shipped','Thu, 5 Nov ’26','4:38 PM','Your item has been shipped.','Ekart Logistics - FMPP4444789931|Your item has been received in the hub nearest to you.','green'],
    ['Delivery Attempted','Fri, 6 Nov ’26','7:13 PM','Delivery agent was unable to deliver your order.','Please check again after some time for further updates.','orange'],
    ['Out For Delivery','Sat, 7 Nov ’26','10:13 AM','Your item is out for delivery.','','green'],
    ['Delivered','Sat, 7 Nov ’26','5:40 PM','Your item has been delivered.','','green'],
    ['Return Cancelled','Mon, 9 Nov ’26','12:58 PM','Cancelled on Nov 09.','Refund Request: Cancelled|Return window ended on November 14','red'],
  ] as const
  return `${header('Track Order')}<main class="page scroll-page"><div class="tracking-head"><span>Courier: Ekart Logistics</span><b>FMPP4444789931</b></div><div class="timeline">${events.map(e => `<div class="timeline-row"><div class="timeline-line"><i class="${e[5]}"></i></div><article><div class="event-title"><h2>${e[0]}</h2><time>${e[1]}</time></div><p>${e[3]}</p>${e[4].split('|').filter(Boolean).map(d => `<small>${d}</small>`).join('')}<time class="event-time">${e[2]}</time></article></div>`).join('')}</div></main>`
}

function login() {
  return `<main class="auth"><div class="auth-logo">GIVA<span>NOW</span></div><section><h1>Welcome to GIVA</h1><p>Login with your phone and password</p><form id="login-form"><label for="login-phone">Phone number</label><div class="phone-input"><span>+91</span><input id="login-phone" name="phone" inputmode="numeric" maxlength="10" placeholder="Enter 10-digit number" required/></div><label for="login-password">Password</label><input id="login-password" class="login-password" name="password" type="password" placeholder="Password" required/><button class="auth-btn" type="submit">Login</button></form><button class="email-btn demo-login" id="demo-login" type="button">Use demo login</button><p class="auth-message" role="status">${escapeHtml(state.loginMessage)}</p></section></main>`
}

async function submitLogin(phone: string, password: string) {
  if (!/^\d{10}$/.test(phone)) { state.loginMessage = 'Enter a valid 10-digit phone number'; render(); return }
  state.loginMessage = 'Signing in…'
  render()
  try {
    const result = await apiRequest<{ accessToken: string; refreshToken: string; user: DemoUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, password })
    })
    state.user = result.user
    state.accessToken = result.accessToken
    localStorage.setItem('giva_user', JSON.stringify(result.user))
    localStorage.setItem('giva_access', result.accessToken)
    localStorage.setItem('giva_refresh', result.refreshToken)
    state.loginMessage = ''
    navigate('orders')
  } catch (error) {
    state.loginMessage = error instanceof Error ? error.message : 'Login unavailable'
    render()
  }
}

function logout() {
  localStorage.removeItem('giva_user')
  localStorage.removeItem('giva_access')
  localStorage.removeItem('giva_refresh')
  localStorage.removeItem('giva_orders')
  state.user = null
  state.accessToken = ''
  state.orders = []
  state.selectedOrder = null
  state.selectedOrderId = ''
  state.demoOrderPlaced = false
  navigate('home')
}

function otp() { return `${header('Verify OTP')}<main class="auth"><section><h1>Enter OTP</h1><p>We sent a 6-digit code</p><div class="otp-input"><input maxlength="1"><input maxlength="1"><input maxlength="1"><input maxlength="1"><input maxlength="1"><input maxlength="1"></div><button class="auth-btn" data-nav="home">Verify & Continue</button></section></main>` }

function simple(screen: string) {
  const titles: Record<string,string> = {address:'My Addresses',support:'Help & Support',settings:'Settings','order-confirmed':'Order Confirmed'}
  if (screen === 'order-confirmed') return `${header('Order Confirmed')}<main class="page auth confirmed"><div class="confirm-icon">✓</div><h1>Demo order placed</h1><p>${state.paymentMethod ? `${state.paymentMethod} payment selected` : 'No payment required'}</p><p>Your item has been confirmed.</p><button class="auth-btn" data-nav="orders">View Order</button></main>`
  return `${header(titles[screen] || 'GIVA')}<main class="page scroll-page"><div class="content-pad"><div class="empty-small">${titles[screen] || screen}</div></div></main>`
}

function payment() {
  return `${header('Payment')}<main class="page scroll-page"><div class="content-pad"><div class="payment-total"><small>Amount payable</small><h1>₹0</h1><p>Simulated Diwali offer • No real payment</p></div><h2>Choose test payment mode</h2><div class="payment-options"><button class="${state.paymentMethod === 'UPI' ? 'active' : ''}" data-payment="UPI"><b>UPI</b><span>Test UPI</span></button><button class="${state.paymentMethod === 'Card' ? 'active' : ''}" data-payment="Card"><b>Card</b><span>Test Card</span></button><button class="${state.paymentMethod === 'COD' ? 'active' : ''}" data-payment="COD"><b>Cash on Delivery</b><span>Demo</span></button></div><button class="checkout" id="place-order" ${state.paymentMethod ? '' : 'disabled'}>Confirm ${state.paymentMethod || 'Payment'}</button></div></main>`
}

function render() {
  const views: Record<string, () => string> = {
    home, categories, product, cart, checkout, wishlist, profile, offers, wallet, stores, gifts, orders: orderHistory,
    'order-details': orderDetails, tracking, login, otp, payment,
  }
  app.innerHTML = `<div class="app-shell">${views[state.screen] ? views[state.screen]() : simple(state.screen)}</div>${state.menuOpen ? `<div class="drawer-backdrop" id="close-menu"><aside class="side-menu"><div class="drawer-head"><div class="brand">GIVA<span>NOW</span></div><button id="close-menu-button">×</button></div>${state.user ? '<button data-nav="profile">My Profile</button><button data-nav="orders">My Orders</button><button id="logout">Logout</button>' : '<button data-nav="login">Login</button><button data-nav="orders">My Orders</button>'}<button data-nav="wishlist">Wishlist</button><button data-nav="categories">Jewellery Categories</button><button data-nav="offers">Offers & Rewards</button><button data-nav="stores">Find Stores</button></aside></div>` : ''}${state.locationOpen ? `<div class="drawer-backdrop location-backdrop"><section class="location-modal"><h2>Allow GIVA to access this device’s location?</h2><div class="location-options"><button id="location-precise"><b>Precise</b></button><button id="location-approximate"><b>Approximate</b></button></div><button id="location-deny" class="location-deny">Don’t allow</button></section></div>` : ''}${state.toast ? `<div class="toast">${state.toast}</div>` : ''}`
}

app.addEventListener('click', event => {
  const target = event.target as HTMLElement
  const orderControl = target.closest('[data-order-id]') as HTMLElement | null
  if (orderControl) state.selectedOrderId = orderControl.dataset.orderId || ''
  const nav = target.closest('[data-nav]') as HTMLElement | null
  if (nav) {
    const destination = nav.dataset.nav!
    if (destination === 'back') navigate(window.history.length > 1 ? 'home' : 'home')
    else navigate(destination)
  }

  if (target.closest('#open-menu')) { state.menuOpen = true; render(); return }
  if (target.closest('#logout')) { logout(); return }
  if (target.closest('#demo-login')) { void submitLogin('9560489607', 'Reference@123'); return }
  if (target.closest('#open-search')) { navigate('categories'); return }
  if (target.closest('#close-menu') || target.closest('#close-menu-button')) { state.menuOpen = false; render(); return }
  const collection = target.closest('[data-collection]') as HTMLElement | null
  if (collection) { state.activeCollection = collection.dataset.collection || 'Silver'; render(); return }
  if (target.closest('#open-location')) { state.locationOpen = true; render(); return }
  if (target.closest('#location-precise')) {
    state.locationGranted = true; state.locationOpen = false
    if (navigator.geolocation) navigator.geolocation.getCurrentPosition(position => { state.locationCoordinates = { latitude: position.coords.latitude, longitude: position.coords.longitude }; state.locationText = 'Your current location'; toast('Precise location enabled'); render() }, () => { state.locationText = 'Gurugram 122001'; toast('Using saved location'); render() })
    else state.locationText = 'Gurugram 122001'
    render(); return
  }
  if (target.closest('#location-approximate')) { state.locationGranted = true; state.locationOpen = false; state.locationText = 'Gurugram, Haryana'; state.locationCoordinates = { latitude: 28.4595, longitude: 77.0266 }; toast('Approximate location enabled'); render(); return }
  if (target.closest('#location-deny')) { state.locationGranted = false; state.locationOpen = false; toast('Location not allowed'); render(); return }
  if (target.closest('#use-store-location')) { state.locationOpen = true; render(); return }

  const wish = target.closest('[data-wish]') as HTMLElement | null
  if (wish) { const id = Number(wish.dataset.wish); state.wishlist.has(id) ? state.wishlist.delete(id) : state.wishlist.add(id); toast(state.wishlist.has(id) ? 'Added to wishlist' : 'Removed from wishlist') }
  const category = target.closest('[data-category]') as HTMLElement | null
  if (category) { state.category = category.dataset.category || 'All'; navigate('categories') }
  const productEl = target.closest('[data-product]') as HTMLElement | null
  if (productEl && !target.closest('[data-wish]')) {
    state.selectedProductId = Number(productEl.dataset.product)
    navigate('product')
  }
  if (target.closest('#add-cart')) { state.cart = 1; const p = products.find(item => item.id === state.selectedProductId) || products[0]; toast(`${p.name} added to cart`) }
  if (target.closest('#buy-now')) { state.cart = 1; navigate('cart') }
  if (target.closest('#copy-order')) { navigator.clipboard?.writeText('OD339068515100710100'); toast('Order ID copied') }

  if (target.closest('#open-filters')) { state.filtersOpen = true; render(); return }
  if (target.closest('#close-filter-button') || target.closest('#close-filters')) { state.filtersOpen = false; render(); return }
  if (target.closest('#apply-filters')) {
    const priceInput = document.getElementById('price-filter') as HTMLInputElement | null
    if (priceInput) state.maxPrice = Number(priceInput.value)
    const metalButton = document.querySelector('.filter-options button.active') as HTMLElement | null
    state.metal = metalButton?.dataset.metal || 'All'
    state.filtersOpen = false
    render(); return
  }

  if (target.closest('#qty-plus')) { state.cart++; render(); return }
  if (target.closest('#qty-minus')) { if (state.cart > 1) state.cart--; else state.cart = 0; render(); return }

  const paymentMethod = target.closest('[data-payment]') as HTMLElement | null
  if (paymentMethod) { state.paymentMethod = paymentMethod.dataset.payment as string; render(); return }
  if (target.closest('#place-order') && state.paymentMethod) {
    state.demoOrderPlaced = true
    state.cart = 0
    navigate('order-confirmed')
  }
})

app.addEventListener('submit', event => {
  const form = event.target as HTMLFormElement
  if (form.id !== 'login-form') return
  event.preventDefault()
  const values = new FormData(form)
  void submitLogin(String(values.get('phone') || '').replace(/\D/g, ''), String(values.get('password') || ''))
})

app.addEventListener('input', event => {
  const target = event.target as HTMLInputElement
  if (target.id === 'search-input') { state.search = target.value; render(); const input = document.getElementById('search-input') as HTMLInputElement | null; input?.focus(); input?.setSelectionRange(input.value.length, input.value.length) }
  if (target.id === 'price-filter') {
    const label = document.querySelector('[data-price-label]')
    if (label) label.textContent = `Maximum price: ₹${Number(target.value).toLocaleString('en-IN')}`
  }
})

app.addEventListener('change', event => {
  const target = event.target as HTMLSelectElement
  if (target.id === 'sort') { state.sort = target.value; render() }
})

render()
