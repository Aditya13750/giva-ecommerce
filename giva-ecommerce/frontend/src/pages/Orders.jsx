import { Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'

const reference = {
  id: 'reference', idDisplay: 'OD339068515100710100', date: '5 November 2026',
  status: 'Return Cancelled', name: 'GIVA 925 Sterling Silver Charm Finger Ring',
  description: '925 Sterling Silver Charm fingerRing, Adjustable Rings For Women & Girls Sterling Silver Cubic Zirconia Rhodium Plated Ring.',
  quantity: 1, mrp: 5499, price: 1819, discount: 1819, delivery: 0, finalAmount: 0,
  image_url: '/assets/ring-thumb.jpg', address: 'R-5 Block E, Neelam Mata Road, Mayur Vihar',
  phone: '8700073364', recipient: 'Riya'
}

export default function Orders() {
  const { user } = useShop()
  const local = JSON.parse(localStorage.getItem('giva_orders') || '[]')
  const canReference = user?.phone === '9560489607'
  const orders = [...(canReference ? [reference] : []), ...local]

  if (!orders.length) return (
    <section className="orders-page"><h1>My Orders</h1><div className="empty-page"><h2>No orders yet</h2><p>Your placed orders will appear here.</p><Link className="primary" to="/products">Shop jewellery</Link></div></section>
  )

  return <section className="orders-page"><h1>My Orders</h1><div className="order-list">{orders.map(order => {
    const items = order.items?.length ? order.items : [{ name: order.name, description: order.description, quantity: order.quantity || 1, image_url: order.image_url, selling_price: order.price || order.finalAmount }]
    return <article className="order-card" key={order.id}>
      <div className="order-status">{order.status}</div>
      {items.map((item,index) => <div className="order-product" key={`${order.id}-${item.id || index}`}>
        <div className="order-thumb"><img src={item.image_url || '/assets/ring-thumb.jpg'} alt={item.name}/></div>
        <div><h2>{item.name}</h2>{item.description && <p>{item.description}</p>}<p>Quantity: {item.quantity || 1}</p></div>
      </div>)}
      <div className="order-meta"><p><b>Order ID:</b> {order.idDisplay || order.id}</p>{order.recipient && <p><b>{order.recipient}</b> — {order.phone}</p>}{order.address && <p>{order.address}</p>}</div>
      <div className="order-summary"><div><span>Subtotal</span><b>₹{Number(order.subtotal || order.mrp || 0).toLocaleString('en-IN')}</b></div><div><span>Discount</span><b>-₹{Number(order.discount || 0).toLocaleString('en-IN')}</b></div><div><span>Delivery</span><b>₹{Number(order.deliveryCharge || order.delivery || 0).toLocaleString('en-IN')}</b></div><div className="total"><span>Final payable</span><b>₹{Number(order.finalAmount || order.price || 0).toLocaleString('en-IN')}</b></div></div>
      <div className="order-actions"><Link to={`/orders/${order.id}`}>View Details</Link><Link to={`/orders/${order.id}?track=true`}>Track Order</Link></div>
    </article>
  })}</div></section>
}
