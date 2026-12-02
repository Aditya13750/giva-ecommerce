import { useLocation } from 'react-router-dom'

const events = [
  ['Order Confirmed', 'Thursday, 5 November 2026', '3:34 AM', 'Your order has been placed.', 'confirmed'],
  ['Seller Processed', 'Thursday, 5 November 2026', '4:21 PM', 'Seller has processed your order.', 'completed'],
  ['Picked Up', 'Thursday, 5 November 2026', '4:21 PM', 'Your item has been picked up by delivery partner.', 'completed'],
  ['Shipped', 'Thursday, 5 November 2026', '4:38 PM', 'Ekart Logistics - FMPP4444789931', 'completed'],
  ['Hub Received', 'Thursday, 5 November 2026', '', 'Your item has been received in the hub nearest to you.', 'completed'],
  ['Delivery Attempted', 'Friday, 6 November 2026', '7:13 PM', 'Delivery agent was unable to deliver your order. Please check again after some time for further updates.', 'attempted'],
  ['Out For Delivery', 'Saturday, 7 November 2026', '10:13 AM', 'Your item is out for delivery.', 'completed'],
  ['Delivered', 'Saturday, 7 November 2026', '5:40 PM', 'Your item has been delivered.', 'completed'],
  ['Return Cancelled', 'Monday, 9 November 2026', '12:58 PM', 'Cancelled on Nov 09. Refund Request: Cancelled. Return window ended 14 November 2026.', 'cancelled'],
]

export default function OrderDetails() {
  const location = useLocation()
  const tracking = new URLSearchParams(location.search).get('track')
  return (
    <section className="order-details-page">
      <h1>{tracking ? 'Track Order' : 'Order Details'}</h1>
      <div className="reference-order-summary">
        <div className="order-detail-thumb"><img src="/assets/ring-thumb.jpg" alt="GIVA 925 Sterling Silver Charm Finger Ring" /></div>
        <h2>GIVA 925 Sterling Silver Charm Finger Ring</h2>
        <p>925 Sterling Silver Charm fingerRing, Adjustable Rings For Women & Girls Sterling Silver Cubic Zirconia Rhodium Plated Ring.</p>
        <p>Order ID: OD339068515100710100 • Quantity: 1</p>
        <p><b>Riya</b> — 8700073364</p>
        <p>R-5 Block E, Neelam Mata Road, Mayur Vihar</p>
      </div>
      <div className="timeline">{events.map(([title, date, time, description, status]) => (
        <article className="timeline-event" key={title}><i className={status}/><div>
          <div className="event-head"><h2>{title}</h2><span>{date}</span></div>
          <p>{description}</p>
          {time && <time>{time}</time>}
        </div></article>
      ))}</div>
      <aside className="summary reference-price"><h2>Price Details</h2><div><span>Product price</span><b>₹1,819</b></div><div><span>Original price</span><b>₹5,499</b></div><div className="green"><span>Diwali discount (100%)</span><b>-₹1,819</b></div><div><span>Delivery</span><b>₹0</b></div><div className="total"><span>Final payable</span><b>₹0</b></div><p>Simulated 100% Diwali promotion — no payment required.</p></aside>
    </section>
  )
}
