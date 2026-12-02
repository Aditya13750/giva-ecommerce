import { Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'

const reference = {
  id: 'reference',
  idDisplay: 'OD339068515100710100',
  date: '5 November 2026',
  status: 'Return Cancelled',
  name: 'GIVA 925 Sterling Silver Charm Finger Ring',
  description: '925 Sterling Silver Charm fingerRing, Adjustable Rings For Women & Girls Sterling Silver Cubic Zirconia Rhodium Plated Ring.',
  quantity: 1,
  mrp: 5499,
  price: 1819,
  discount: 1819,
  delivery: 0,
  finalAmount: 0,
  image_url: '/assets/product.jpeg',
  address: 'R-5 Block E, Neelam Mata Road, Mayur Vihar',
  phone: '8700073364',
  recipient: 'Riya',
}

export default function Orders() {
  const { user } = useShop()
  const local = JSON.parse(localStorage.getItem('giva_orders') || '[]')
  const canReference = user?.phone === '9560489607'
  const orders = [...(canReference ? [reference] : []), ...local]

  if (!orders.length) return (
    <section className="orders-page"><h1>My Orders</h1><div className="empty-page"><h2>No orders yet</h2><p>Your placed orders will appear here.</p><Link className="primary" to="/products">Shop jewellery</Link></div></section>
  )

  return <section className="orders-page"><h1>My Orders</h1><div className="order-list">{orders.map(order => (
    <article className="order-card" key={order.id}>
      <div className="order-status">{order.status}</div>
      <div className="order-product">
        <div className="order-thumb">{order.image_url ? <img src={order.image_url} alt={order.name}/> : <b>◆</b>}</div>
        <div>
          <h2>{order.name}</h2>
          {order.description && <p>{order.description}</p>}
          <p>Order ID: {order.idDisplay || order.id}</p>
          <p>Order confirmed: Thu, 5 Nov 2026</p>
          <p>Quantity: {order.quantity || 1}</p>
          {order.recipient && <p><b>{order.recipient}</b> — {order.phone}</p>}
          {order.address && <p>{order.address}</p>}
        </div>
      </div>
      <div className="order-summary">
        <div><small>Original price</small><b>₹{(order.mrp || 5499).toLocaleString('en-IN')}</b></div>
        <div><small>Product price</small><b>₹{order.price.toLocaleString('en-IN')}</b></div>
        <div><small>Diwali discount (100%)</small><b>-₹{(order.discount || 1819).toLocaleString('en-IN')}</b></div>
        <div><small>Delivery</small><b>₹0</b></div>
        <div><small>Final payable</small><b>₹0</b></div>
      </div>
      <div className="order-actions"><Link to={`/orders/${order.id}`}>View Details</Link><Link to={`/orders/${order.id}?track=true`}>Track Order</Link></div>
    </article>
  ))}</div></section>
}
