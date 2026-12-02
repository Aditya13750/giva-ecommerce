import { Link, useNavigate } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'

export default function Profile(){
 const {user,setUser}=useShop()
 const navigate=useNavigate()
 const logout=()=>{localStorage.removeItem('giva_access');localStorage.removeItem('giva_refresh');localStorage.removeItem('giva_user');localStorage.removeItem('giva_orders');setUser(null);navigate('/')}
 if(!user) return <section className="empty-page"><h1>Login to view profile</h1><Link className="primary" to="/login">Login</Link></section>
 return <section className="profile-page"><h1>My Account</h1><div className="profile-head"><b>{user.name?.[0]||'R'}</b><div><h2>{user.name}</h2><p>{user.phone}</p></div></div><div className="profile-menu"><Link to="/orders">My Orders <span>›</span></Link><Link to="/wishlist">My Wishlist <span>›</span></Link><Link to="/cart">My Cart <span>›</span></Link><Link to="/profile">My Addresses <span>›</span></Link><Link to="/profile">Help & Support <span>›</span></Link><button onClick={logout}>Logout</button></div></section>
}
