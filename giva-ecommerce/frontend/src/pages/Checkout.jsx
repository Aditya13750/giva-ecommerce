import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'
import api from '../services/api.js'

export default function Checkout() {
  const { cart, subtotal, user, removeFromCart } = useShop()
  const navigate = useNavigate()
  const [method,setMethod]=useState('Razorpay Test')
  const [coupon,setCoupon]=useState('')
  const [address,setAddress]=useState({name:user?.name||'',phone:user?.phone||'',address:'',city:'',state:'',pincode:''})
  const [busy,setBusy]=useState(false)
  const [message,setMessage]=useState('')
  if (!user) return <section className="empty-page"><h1>Login to place your order</h1><Link className="primary" to="/login">Login</Link></section>
  if (!cart.length) return <section className="empty-page"><h1>No items to checkout</h1></section>
  const placeOrder=async()=>{
    if (!address.name.trim() || !/^\d{10}$/.test(address.phone) || !address.address.trim()) {
      setMessage('Enter the recipient name, 10-digit contact number, and delivery address.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      await api.post('/orders', {
        items: cart.map(item => ({ productId: item.id, quantity: item.quantity })),
        recipientName: address.name.trim(),
        recipientPhone: address.phone,
        shippingAddress: address,
        paymentMethod: method,
        couponCode: coupon.trim() || undefined
      })
      for (const item of cart) removeFromCart(item.id)
      navigate('/orders')
    } catch (error) {
      setMessage(error.response?.data?.error || 'Could not place order. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  return <section className="checkout-page"><h1>Checkout</h1><div className="checkout-layout"><div><h2>Delivery Address</h2><div className="address-form"><input placeholder="Full name" value={address.name} onChange={e=>setAddress({...address,name:e.target.value})}/><input placeholder="Recipient phone" inputMode="numeric" maxLength="10" value={address.phone} onChange={e=>setAddress({...address,phone:e.target.value.replace(/\D/g,'')})}/><input placeholder="Address" value={address.address} onChange={e=>setAddress({...address,address:e.target.value})}/><input placeholder="City" value={address.city} onChange={e=>setAddress({...address,city:e.target.value})}/><input placeholder="State" value={address.state} onChange={e=>setAddress({...address,state:e.target.value})}/><input placeholder="Pincode" value={address.pincode} onChange={e=>setAddress({...address,pincode:e.target.value})}/></div><h2>Payment Method</h2><div className="payment-methods">{['Razorpay Test','UPI Test','Card Test','Cash on Delivery'].map(m=><button type="button" className={method===m?'active':''} key={m} onClick={()=>setMethod(m)}>{m}</button>)}</div></div><aside className="summary"><h2>Order Summary</h2><label>Coupon code <input value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="GIVA10"/></label><div><span>Subtotal</span><b>₹{subtotal.toLocaleString('en-IN')}</b></div><div><span>Delivery</span><b>₹0</b></div><div className="total"><span>Total</span><b>₹{subtotal.toLocaleString('en-IN')}</b></div>{message && <p className="auth-message" role="alert">{message}</p>}<button className="checkout-btn" onClick={placeOrder} disabled={busy}>{busy?'Placing order...':'Place Order'}</button></aside></div></section>
}
