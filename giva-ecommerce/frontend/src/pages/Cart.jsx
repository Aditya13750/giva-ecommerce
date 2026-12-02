import { Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'

export default function Cart() {
  const { cart, removeFromCart, subtotal } = useShop()
  if (!cart.length) return <section className="empty-page"><h1>Your cart is empty</h1><p>Add jewellery before checkout.</p><Link className="primary" to="/products">Explore jewellery</Link></section>
  return <section className="cart-page"><h1>Shopping Cart</h1><div className="cart-layout"><div className="cart-items">{cart.map(item=><article key={item.id} className="cart-item"><div className="cart-thumb">{item.image_url ? <img src={item.image_url} alt={item.name}/> : '◆'}</div><div><h3>{item.name}</h3><p>Quantity: {item.quantity}</p><b>₹{Number(item.selling_price).toLocaleString('en-IN')}</b></div><button onClick={()=>removeFromCart(item.id)}>Remove</button></article>)}</div><aside className="summary"><h2>Price Details</h2><div><span>Subtotal</span><b>₹{subtotal.toLocaleString('en-IN')}</b></div><div><span>Delivery</span><b>₹0</b></div><div className="total"><span>Final payable</span><b>₹{subtotal.toLocaleString('en-IN')}</b></div><Link className="checkout-btn" to="/checkout">Proceed to Checkout</Link></aside></div></section>
}
