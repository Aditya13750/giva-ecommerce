import './style.css'
import productImage from './assets/product.jpeg'

const app = document.querySelector<HTMLDivElement>('#app')!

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
  selectedProductId: 1,
  paymentMethod: '',
  demoOrderPlaced: false,
  toast: '',
}

const products = [
  { id: 1, name: '925 Silver Charm Finger Ring', price: 1819, mrp: 5499, rating: '4.2', reviews: '123', image: productImage, exact: true, tag: 'Bestseller' },
  { id: 2, name: 'Silver Evil Eye Bracelet', price: 5599, mrp: 8999, rating: '4.8', reviews: '1.4k', image: '', exact: false, tag: 'New' },
  { id: 3, name: 'Rose Gold Heart Pendant', price: 2499, mrp: 3999, rating: '4.6', reviews: '842', image: '', exact: false, tag: 'Trending' },
  { id: 4, name: 'Silver Zircon Hoop Earrings', price: 3299, mrp: 4999, rating: '4.5', reviews: '620', image: '', exact: false, tag: 'Popular' },
  { id: 5, name: 'Gold Plated Chain Necklace', price: 4299, mrp: 6999, rating: '4.7', reviews: '510', image: '', exact: false, tag: 'New' },
  { id: 6, name: 'Men’s Silver Curb Chain', price: 2999, mrp: 4499, rating: '4.4', reviews: '380', image: '', exact: false, tag: 'Bestseller' },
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

function navigate(screen: string) {
  state.screen = screen
  state.menuOpen = false
  state.locationOpen = false
  state.filtersOpen = false
  window.scrollTo({ top: 0, behavior: 'smooth' })
  render()
}

function header(title = '') {
  if (title) {
    return `<header class="appbar"><button class="plain backbtn" data-nav="back">‹</button><h1>${title}</h1><button class="help-btn">Help</button></header>`
  }
  return `<header class="giva-header"><button class="plain menu" id="open-menu">${icon('menu', 24)}</button><div class="brand">GIVA<span>NOW</span></div><div class="header-actions"><button class="plain" data-nav="wishlist">${icon('heart', 25)}</button><button class="plain cart-head" data-nav="cart">${icon('cart', 23)}${state.cart ? `<b>${state.cart}</b>` : ''}</button></div></header>`
}

function bottomNav(active: string) {
  const items = [['home','home','Home'],['gifts','gift','Gifts'],['offers','offer','Offers'],['stores','stores','Stores'],['profile','user','Profile']]
  return `<nav class="bottom-nav">${items.map(([screen, ic, label]) => `<button class="${active === screen ? 'active' : ''}" data-nav="${screen}">${icon(ic, 21)}<span>${label}</span></button>`).join('')}</nav>`
}

function productCard(p: typeof products[number], compact = false) {
  const wished = state.wishlist.has(p.id)
  const image = p.exact ? `<img src="${p.image}" alt="${p.name}"/>` : `<div class="product-art art-${p.id}" aria-label="${p.name}"><div class="jewel j-${p.id}"></div></div>`
  return `<article class="product-card ${compact ? 'compact' : ''}" data-product="${p.id}"><div class="product-media">${image}<button class="wish ${wished ? 'wished' : ''}" data-wish="${p.id}">${wished ? '♥' : '♡'}</button><span class="rating">★ ${p.rating} <small>| ${p.reviews}</small></span></div><div class="product-info"><h3>${p.name}</h3><div class="price"><strong>₹${p.price.toLocaleString('en-IN')}</strong><del>₹${p.mrp.toLocaleString('en-IN')}</del></div></div></article>`
}

function home() {
  return `${header()}<main class="page home-page"><section class="store-strip" id="open-location"><span>⌖ Nearest store is 0.2 km away</span><button>Navigate ›</button></section><div class="content-pad"><div class="search-row"><button class="search" id="open-search"><span>GIVA</span><em>${state.search || 'Search "Collection"'}</em>${icon('search')}</button><button class="store-btn" data-nav="stores">${icon('stores')}<b>Find<br/>Stores</b></button></div><div class="tabs"><button>Gold</button><button class="active">Silver</button><button>Demifine</button></div><div class="hero-banner"><div><small>Love for Silver</small><b>UPTO</b><strong>50% OFF</strong><span>on silver jewellery</span></div><div class="hero-ring"></div></div><div class="dots"><i></i><i class="active"></i><i></i><i></i></div><div class="category-grid">${[['Pendants','◇'],['Rings','○'],['Earrings','◊'],['Bracelets','⌁'],['Mangalsutra','⋈'],['New Launch','✦'],['Men\'s','◆'],['Gift Cards','▱']].map(([name,symbol]) => `<button data-category="${name}"><span class="category-art">${symbol}</span><b>${name}</b></button>`).join('')}</div><div class="section-head"><h2>Best Sellers</h2><button data-nav="categories">View all</button></div><div class="product-row">${products.slice(0,5).map(p => productCard(p, true)).join('')}</div><div class="section-head"><h2>GIVA Essentials</h2><button data-nav="categories">View all</button></div><div class="product-row">${products.slice(1).map(p => productCard(p, true)).join('')}</div></div></main>${bottomNav('home')}`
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
  const media = p.exact
    ? `<img src="${p.image}" alt="${p.name}"/>`
    : `<div class="product-art detail-art art-${p.id}"><div class="jewel j-${p.id}"></div></div>`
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
  const cartMedia = p.exact ? `<img src="${p.image}" alt="${p.name}"/>` : `<div class="cart-art art-${p.id}"><div class="jewel j-${p.id}"></div></div>`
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
  return `${header('Profile')}<main class="page scroll-page"><div class="profile-head"><div class="avatar">R</div><div><h2>Riya</h2><p>870073364</p></div></div><div class="profile-menu">${[['My Orders','orders'],['My Wishlist','wishlist'],['My Addresses','address'],['My Wallet','wallet'],['Rewards','offers'],['Help & Support','support'],['Settings','settings']].map(([label,screen]) => `<button data-nav="${screen}"><b>${label}</b><span>›</span></button>`).join('')}</div></main>${bottomNav('profile')}`
}

function offers() {
  return `${header()}<main class="page scroll-page"><div class="content-pad"><h1 class="page-title">Offers & Rewards</h1><div class="offers-banner"><small>SIMULATED PROMOTION</small><h2>100% Diwali Discount</h2><p>Applicable demo amount: ₹1,819</p></div><h2 class="subhead">Coupons</h2><div class="coupon-card"><div class="ticket">%</div><div><b>DIWALI100</b><p>Simulated 100% discount</p></div><button>Applied</button></div><h2 class="subhead">Wallet</h2><button class="wallet-card" data-nav="wallet"><div><small>Available balance</small><strong>₹0</strong></div><span>›</span></button></div></main>${bottomNav('offers')}`
}

function wallet() { return `${header('GIVA Wallet')}<main class="page scroll-page"><div class="content-pad"><div class="wallet-hero"><small>Wallet balance</small><h1>₹0</h1><p>Cashback history</p></div><h2>Transactions</h2><div class="empty-small">No wallet transactions</div></div></main>` }

function stores() { return `${header()}<main class="page scroll-page"><div class="content-pad"><h1 class="page-title">Store Locator</h1><div class="map"><div class="map-pin">⌖</div></div><h2>Nearby GIVA Stores</h2><div class="store-card"><b>GIVA Store</b><p>Store listings require genuine local store data.</p></div></div></main>${bottomNav('stores')}` }

function gifts() { return `${header()}<main class="page scroll-page"><div class="content-pad"><h1 class="page-title">Gifts</h1><div class="gift-grid"><button><span>For Her</span></button><button><span>For Him</span></button></div><h2>Personalised Jewellery</h2><div class="product-row">${products.slice(1,5).map(p => productCard(p, true)).join('')}</div></div></main>${bottomNav('gifts')}` }

function orderHistory() {
  if (!state.demoOrderPlaced) {
    return `${header('My Orders')}<main class="page scroll-page"><div class="content-pad"><div class="empty"><b>▣</b><h2>No orders yet</h2><p>Your placed orders will appear here.</p><button data-nav="categories">Explore Jewellery</button></div></div></main>`
  }
  return `${header('My Orders')}<main class="page scroll-page"><div class="content-pad"><div class="order-card"><div class="order-status">Return Cancelled</div><div class="order-product"><img src="${productImage}" alt="GIVA ring"/><div><h3>GIVA 925 Sterling Silver Charm Ring</h3><p>Order ID: OD339068515100710100</p><p>5 November 2026</p></div></div><div class="order-prices"><div><small>Product price</small><b>₹1,819</b></div><div><small>Final payable</small><b>₹0</b></div></div><div class="order-actions"><button data-nav="order-details">View Order Details</button><button data-nav="tracking">Track Order</button></div></div></div></main>`
}

function orderDetails() {
  return `${header('Order Details')}<main class="page scroll-page"><div class="content-pad"><div class="order-detail-product"><img src="${productImage}" alt="GIVA ring"/><div><h2>GIVA 925 Sterling Silver Charm Ring</h2><p>Colour: Silver • Adjustable • Rhodium</p></div></div><button class="order-number" id="copy-order"><span>Order #OD339068515100710100</span><b>▢ Copy</b></button><section class="return-card"><div class="collapse-head"><h2>Return Cancelled</h2><span>⌃</span></div><p>Your item has been delivered</p><div class="refund"><b>Refund Request</b><strong>Cancelled</strong></div><div class="policy">ⓘ <span>Return policy ended on Nov 14</span></div><button data-nav="tracking">See all updates</button></section><section class="promise"><h2>Return window</h2><div>⟳ &nbsp; <b>Ended on November 14</b></div></section><section class="recent"><h2>Recent Issues</h2><div><span>You had a Query with us</span><b>Resolved • Nov 09</b></div></section><section class="price-box"><h2>Price Details</h2><div><span>Product price</span><b>₹1,819</b></div><div class="green"><span>Diwali discount (simulated)</span><b>-₹1,819</b></div><div><span>Delivery</span><b>₹0</b></div><div class="total"><span>Final payable</span><b>₹0</b></div><small>No payment required. Payment method: N/A.</small></section></div></main>`
}

function tracking() {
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
  return `<main class="auth"><div class="auth-logo">GIVA<span>NOW</span></div><section><h1>Welcome to GIVA</h1><p>Login or create an account</p><label>Phone number</label><div class="phone-input"><span>+91</span><input inputmode="tel" placeholder="Enter 10-digit number"/></div><button class="auth-btn" data-nav="otp">Continue</button><div class="or"><i></i><span>or</span><i></i></div><button class="email-btn" data-nav="otp">Continue with Email</button></section></main>`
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
  app.innerHTML = `<div class="app-shell">${views[state.screen] ? views[state.screen]() : simple(state.screen)}</div>${state.menuOpen ? `<div class="drawer-backdrop" id="close-menu"><aside class="side-menu"><div class="drawer-head"><div class="brand">GIVA<span>NOW</span></div><button id="close-menu-button">×</button></div><button data-nav="profile">My Profile</button><button data-nav="orders">My Orders</button><button data-nav="wishlist">Wishlist</button><button data-nav="categories">Jewellery Categories</button><button data-nav="offers">Offers & Rewards</button><button data-nav="stores">Find Stores</button></aside></div>` : ''}${state.locationOpen ? `<div class="drawer-backdrop location-backdrop"><section class="location-modal"><h2>Allow GIVA to access this device’s location?</h2><div class="location-options"><button id="location-precise"><b>Precise</b></button><button id="location-approximate"><b>Approximate</b></button></div><button id="location-deny" class="location-deny">Don’t allow</button></section></div>` : ''}${state.toast ? `<div class="toast">${state.toast}</div>` : ''}`
}

app.addEventListener('click', event => {
  const target = event.target as HTMLElement
  const nav = target.closest('[data-nav]') as HTMLElement | null
  if (nav) {
    const destination = nav.dataset.nav!
    if (destination === 'back') navigate(window.history.length > 1 ? 'home' : 'home')
    else navigate(destination)
  }

  if (target.closest('#open-menu')) { state.menuOpen = true; render(); return }
  if (target.closest('#open-search')) { navigate('categories'); return }
  if (target.closest('#close-menu') || target.closest('#close-menu-button')) { state.menuOpen = false; render(); return }
  if (target.closest('#open-location')) { state.locationOpen = true; render(); return }
  if (target.closest('#location-precise')) {
    state.locationGranted = true; state.locationOpen = false
    if (navigator.geolocation) navigator.geolocation.getCurrentPosition(() => { state.locationText = 'Gurugram 122001'; toast('Precise location enabled') }, () => { state.locationText = 'Gurugram 122001'; toast('Using saved location') })
    else state.locationText = 'Gurugram 122001'
    render(); return
  }
  if (target.closest('#location-approximate')) { state.locationGranted = true; state.locationOpen = false; state.locationText = 'Gurugram, Haryana'; toast('Approximate location enabled'); render(); return }
  if (target.closest('#location-deny')) { state.locationGranted = false; state.locationOpen = false; toast('Location not allowed'); render(); return }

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
