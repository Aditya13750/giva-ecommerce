import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'

export default function Checkout() {
  const { cart, subtotal, user } = useShop()
  const navigate = useNavigate()
  const [method,setMethod]=useState('Razorpay Test')
  const [coupon,setCoupon]=useState('')
  const [address,setAddress]=useState({name:user?.name||'',phone:user?.phone||'',address:'',city:'',state:'',pincode:''})
  if (!cart.length) return <section className="empty-page"><h1>No items to checkout</h1></section>
  const placeOrder=()=>{
    const orders=JSON.parse(localStorage.getItem('giva_orders')||'[]')
    const order={id:`GIVA${Date.now()}`,date:new Date().toISOString(),status:'Confirmed',subtotal,discount:0,deliveryCharge:0,finalAmount:subtotal,items:cart,paymentMethod:method,paymentStatus:method==='Razorpay Test'?'Pending':'Unpaid'}
    localStorage.setItem('giva_orders',JSON.stringify([order,...orders]))
    navigate('/orders')
  }
  return <section className="checkout-page"><h1>Checkout</h1><div className="checkout-layout"><div><h2>Delivery Address</h2><div className="address-form"><input placeholder="Full name" value={address.name} onChange={e=>setAddress({...address,name:e.target.value})}/><input placeholder="Phone" value={address.phone} onChange={e=>setAddress({...address,phone:e.target.value})}/><input placeholder="Address" value={address.address} onChange={e=>setAddress({...address,address:e.target.value})}/><input placeholder="City" value={address.city} onChange={e=>setAddress({...address,city:e.target.value})}/><input placeholder="State" value={address.state} onChange={e=>setAddress({...address,state:e.target.value})}/><input placeholder="Pincode" value={address.pincode} onChange={e=>setAddress({...address,pincode:e.target.value})}/></div><h2>Payment Method</h2><div className="payment-methods">{['Razorpay Test','UPI Test','Card Test','Cash on Delivery'].map(m=><button className={method===m?'active':''} key={m} onClick={()=>setMethod(m)}>{m}</button>)}</div></div><aside className="summary"><h2>Order Summary</h2><label>Coupon code <input value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="GIVA10"/></label><div><span>Subtotal</span><b>₹{subtotal.toLocaleString('en-IN')}</b></div><div><span>Delivery</span><b>₹0</b></div><div className="total"><span>Total</span><b>₹{subtotal.toLocaleString('en-IN')}</b></div><button className="checkout-btn" onClick={placeOrder}>Place Order</button></aside></div></section>
}
