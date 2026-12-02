import { Outlet, Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'

export default function Layout() {
  const { cartCount, user } = useShop()
  return <><header className="topbar"><div className="nav-wrap"><button className="hamburger">☰</button><Link className="logo" to="/">GIVA<span>NOW</span></Link><form className="search"><input placeholder="Search jewellery" /><button>⌕</button></form><nav className="account-nav"><Link to={user ? '/profile' : '/login'}>{user ? 'Profile' : 'Login'}</Link><Link to="/wishlist">♡</Link><Link to="/cart">🛒{cartCount ? <b>{cartCount}</b> : null}</Link></nav></div><div className="categories"><Link to="/products">All Jewellery</Link><Link to="/products?category=Silver Jewellery">Silver Jewellery</Link><Link to="/products?category=Gold Jewellery">Gold Jewellery</Link><Link to="/products?category=Rings">Rings</Link><Link to="/products?category=Earrings">Earrings</Link><Link to="/products?category=Pendants">Pendants</Link><Link to="/products?category=Bracelets">Bracelets</Link><Link to="/products?category=Gifts">Gifts</Link></div></header><main><Outlet /></main><footer><div><b>GIVA-inspired portfolio demo</b><p>Independent jewellery e-commerce application. Not affiliated with or endorsed by GIVA.</p></div><div><b>Customer Care</b><p>Help • Returns • Contact</p></div></footer></>
}
