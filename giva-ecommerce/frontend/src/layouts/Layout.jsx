import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useShop } from '../context/ShopContext.jsx'

export default function Layout() {
  const { cartCount, user, logout } = useShop()
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const submitSearch = event => {
    event.preventDefault()
    navigate(`/products${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''}`)
  }
  const signOut = () => {
    logout()
    setMenuOpen(false)
    navigate('/')
  }
  return <>
    <div className="promo-bar"><span>Extra 10% off on your first order — use GIVA10</span></div>
    <header className="topbar">
      <div className="nav-wrap">
        <button className={`hamburger ${menuOpen ? 'active' : ''}`} type="button" aria-label="Toggle menu" aria-expanded={menuOpen} aria-controls="site-menu" onClick={() => setMenuOpen(open => !open)}><span/><span/><span/></button>
        <Link className="logo" to="/" aria-label="GIVA home">GIVA<span>GOLD</span></Link>
        <form className="search" onSubmit={submitSearch}><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search for Rings, Earrings, Gifts..." /><button aria-label="Search">⌕</button></form>
        <nav className="account-nav"><Link className={`account-profile ${user ? 'is-signed-in' : ''}`} to={user ? '/profile' : '/login'}>{user ? 'Profile' : 'Login'}</Link><Link to="/wishlist" aria-label="Wishlist">♡</Link><Link to="/cart" aria-label="Cart">Bag <span className="bag-icon">◯</span>{cartCount ? <b>{cartCount}</b> : null}</Link>{user && <button className="account-logout" type="button" onClick={signOut}>Logout</button>}</nav>
      </div>
      <div className={`categories ${menuOpen ? 'menu-open' : ''}`}>
        <Link to="/products" onClick={() => setMenuOpen(false)}>All Jewellery</Link><Link to="/products?category=Rings" onClick={() => setMenuOpen(false)}>Rings</Link><Link to="/products?category=Earrings" onClick={() => setMenuOpen(false)}>Earrings</Link><Link to="/products?category=Necklaces" onClick={() => setMenuOpen(false)}>Necklaces</Link><Link to="/products?category=Bracelets" onClick={() => setMenuOpen(false)}>Bracelets</Link><Link to="/products?category=Pendants" onClick={() => setMenuOpen(false)}>Pendants</Link><Link to="/products?category=Anklets" onClick={() => setMenuOpen(false)}>Anklets</Link><Link to="/products?category=Men's Jewellery" onClick={() => setMenuOpen(false)}>For Him</Link><Link to="/products?category=Kids Jewellery" onClick={() => setMenuOpen(false)}>For Kids</Link><Link to="/products?category=Gifts" onClick={() => setMenuOpen(false)}>Gifts</Link>
      </div>
    </header>
    {menuOpen && <div className="menu-backdrop" onClick={() => setMenuOpen(false)}>
      <nav className="menu-drawer" id="site-menu" aria-label="Site menu" onClick={event => event.stopPropagation()}>
        <div className="menu-drawer-header"><span>GIVA</span><button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}>×</button></div>
        {user ? <>
          <Link to="/orders" onClick={() => setMenuOpen(false)}>My Orders</Link>
          <Link to="/profile" onClick={() => setMenuOpen(false)}>My Profile</Link>
          <Link to="/wishlist" onClick={() => setMenuOpen(false)}>Wishlist</Link>
          <Link to="/cart" onClick={() => setMenuOpen(false)}>Shopping Bag</Link>
        </> : <Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link>}
        <Link to="/products" onClick={() => setMenuOpen(false)}>All Jewellery</Link>
        <Link to="/products?category=Gifts" onClick={() => setMenuOpen(false)}>Gifts</Link>
        {user && <button className="menu-logout" type="button" onClick={signOut}>Logout</button>}
      </nav>
    </div>}
    <main><Outlet /></main>
    <footer><div><b>GIVA Jewellery</b><p>Independent jewellery e-commerce portfolio demo.</p></div><div><b>Customer Care</b><p>Help • Returns • Contact</p></div></footer>
  </>
}
