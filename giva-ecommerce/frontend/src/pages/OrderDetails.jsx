import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { resolveProductImageUrl, useShop } from '../context/ShopContext.jsx'
import api from '../services/api.js'

export default function OrderDetails() {
  const location = useLocation()
  const tracking = new URLSearchParams(location.search).get('track')
  const { id } = useParams()
    const { user } = useShop()
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    useEffect(() => {
      let active = true
      setData(null)
      setError(false)
      if (!user) {
        setLoading(false)
        return () => { active = false }
      }
      setLoading(true)
      api.get(`/orders/${id}`).then(response => {
        if (active) setData(response.data)
      }).catch(() => {
        if (active) setError(true)
      }).finally(() => {
        if (active) setLoading(false)
      })
      return () => { active = false }
    }, [id, user])

    if (!user) return <section className="empty-page"><h1>Sign in to view this order</h1><Link className="primary" to="/login">Login</Link></section>
    if (loading) return <section className="orders-page"><h1>{tracking ? 'Track Order' : 'Order Details'}</h1><p>Loading order details...</p></section>
    if (error || !data) return <section className="empty-page"><h1>Order not found</h1><p>This order is unavailable for the signed-in account.</p><Link className="primary" to="/orders">Back to orders</Link></section>

    const { order, items, events } = data
    const address = [order.shipping_address, order.shipping_city, order.shipping_state, order.shipping_pincode].filter(Boolean).join(', ')
    const eventSequence = ['Order Confirmed', 'Seller Processed', 'Picked Up', 'Shipped', 'Hub Received', 'Delivery Attempted', 'Out For Delivery', 'Delivered', 'Return Cancelled']
    const orderedEvents = [...events].sort((a, b) => eventSequence.indexOf(a.event_name) - eventSequence.indexOf(b.event_name))

    return <section className="order-details-page">
      <h1>{tracking ? 'Track Order' : 'Order Details'}</h1>
      <div className="reference-order-summary">
        {items.map(item => <div className="order-detail-product" key={item.id}>
          <div className="order-detail-thumb">{resolveProductImageUrl(item) && <img src={resolveProductImageUrl(item)} alt={item.name} onError={event=>event.currentTarget.remove()}/>}</div>
          <div><h2>{item.name}</h2><p>{item.description}</p><p>Quantity: {item.quantity}</p><p><del>₹{Number(item.original_price || 0).toLocaleString('en-IN')}</del> <b>₹{Number(item.selling_price || 0).toLocaleString('en-IN')}</b></p></div>
        </div>)}
        <p>Order ID: {order.order_number}</p>
        <p>Placed: {new Date(order.order_date).toLocaleDateString('en-IN')}</p>
        <p><b>Recipient:</b> {order.recipient_name || user.name}</p>
        <p><b>Contact:</b> {order.recipient_phone || user.phone}</p>
        {address && <p><b>Delivery address:</b> {address}</p>}
        <p><b>Status:</b> {order.status}</p>
      </div>
      <div className="timeline">{orderedEvents.map(event => <article className="timeline-event" key={event.id}>
        <i className={event.status || 'completed'}/><div>
          <div className="event-head"><h2>{event.event_name}</h2><span>{event.event_date}</span></div>
          <p>{event.description}</p>
          {event.event_time && <time>{event.event_time}</time>}
        </div>
      </article>)}</div>
      <aside className="summary reference-price">
        <h2>Price Details</h2>
        <div><span>Subtotal</span><b>₹{Number(order.subtotal || 0).toLocaleString('en-IN')}</b></div>
        <div><span>Discount</span><b>-₹{Number(order.discount || 0).toLocaleString('en-IN')}</b></div>
        <div><span>Delivery</span><b>₹{Number(order.delivery_charge || 0).toLocaleString('en-IN')}</b></div>
        <div className="total"><span>Final payable</span><b>₹{Number(order.final_amount || 0).toLocaleString('en-IN')}</b></div>
        <p>Payment: {order.payment_status || order.payment_method}</p>
      </aside>
    </section>
}
