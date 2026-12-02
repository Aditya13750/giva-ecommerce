import { useParams, Link } from 'react-router-dom'
import { resolveProductImageUrl, useShop } from '../context/ShopContext.jsx'

export default function ProductDetails() {
  const { id } = useParams()
  const { products, addToCart, toggleWishlist } = useShop()
  const p = products.find(item => item.id === id) || products[0]
  const discount = p.original_price ? Math.round((1 - p.selling_price/p.original_price)*100) : 0
  const imageUrl = resolveProductImageUrl(p)
  return <section className="details-page"><div className="details-image">{imageUrl ? <img src={imageUrl} alt={p.name} onError={event=>event.currentTarget.remove()}/> : <div className="jewel-symbol large">◆</div>}</div><div className="details-info"><p className="brand-name">GIVA-inspired</p><h1>{p.name}</h1><p>{p.description}</p><div className="detail-price"><b>{discount}% OFF</b><del>₹{Number(p.original_price).toLocaleString('en-IN')}</del><strong>₹{Number(p.selling_price).toLocaleString('en-IN')}</strong></div><div className="size-options"><b>Select Option</b><button>Standard</button></div><button className="primary" onClick={()=>addToCart(p)}>Add to Cart</button><Link className="secondary" to="/cart">Buy Now</Link><button className="wishlist-btn" onClick={()=>toggleWishlist(p)}>♡ Add to Wishlist</button></div></section>
}
