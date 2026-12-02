import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { resolveProductImageUrl, useShop } from '../context/ShopContext.jsx'
import api from '../services/api.js'

export default function Orders() {
  const { user } = useShop()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setOrders([])
    setError('')
    if (!user) {
      setLoading(false)
      return () => { active = false }
    }
    setLoading(true)
    api.get('/orders').then(response => {
      if (active) setOrders(response.data)
    }).catch(() => {
      if (active) setError('Could not load orders. Please try again.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [user])

  if (!user) return <section className="orders-page"><h1>My Orders</h1><div className="empty-page"><h2>Sign in to view your orders</h2><Link className="primary" to="/login">Login</Link></div></section>
  if (loading) return <section className="orders-page"><h1>My Orders</h1><p>Loading your orders...</p></section>
  if (error) return <section className="orders-page"><h1>My Orders</h1><div className="empty-page"><p>{error}</p><button className="primary" onClick={() => window.location.reload()}>Retry</button></div></section>

  if (!orders.length) return (
    <section className="orders-page"><h1>My Orders</h1><div className="empty-page"><h2>No orders yet</h2><p>Your placed orders will appear here.</p><Link className="primary" to="/products">Shop jewellery</Link></div></section>
  )

  return <section className="orders-page"><h1>My Orders</h1><div className="order-list">{orders.map(order => {
    return <article className="order-card" key={order.id}>
      <div className="order-status">{order.status}</div>
      {(order.items || []).map((item,index) => <div className="order-product" key={`${order.id}-${item.id || index}`}>
        <div className="order-thumb">{resolveProductImageUrl(item) && <img src={resolveProductImageUrl(item)} alt={item.name} onError={event=>event.currentTarget.remove()}/>}</div>
        <div><h2>{item.name}</h2>{item.description && <p>{item.description}</p>}<p>Quantity: {item.quantity || 1}</p><p><del>₹{Number(item.original_price || 0).toLocaleString('en-IN')}</del> <b>₹{Number(item.selling_price || 0).toLocaleString('en-IN')}</b></p></div>
      </div>)}
      <div className="order-meta"><p><b>Order ID:</b> {order.order_number}</p><p><b>Placed:</b> {new Date(order.order_date).toLocaleDateString('en-IN')}</p></div>
      <div className="order-summary"><div><span>Subtotal</span><b>₹{Number(order.subtotal || 0).toLocaleString('en-IN')}</b></div><div><span>Discount</span><b>-₹{Number(order.discount || 0).toLocaleString('en-IN')}</b></div><div><span>Delivery</span><b>₹{Number(order.delivery_charge || 0).toLocaleString('en-IN')}</b></div><div className="total"><span>Final payable</span><b>₹{Number(order.final_amount || 0).toLocaleString('en-IN')}</b></div></div>
      <div className="order-actions"><Link to={`/orders/${order.id}`}>View Details</Link><Link to={`/orders/${order.id}?track=true`}>Track Order</Link></div>
    </article>
  })}</div></section>
}
