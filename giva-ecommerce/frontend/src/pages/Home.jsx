import { Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'

const categories = [
  ['Rings','/assets/ring.jpg'],
  ['Earrings','/assets/earrings.jpg'],
  ['Necklaces','/assets/pendant.jpg'],
  ['Bracelets','/assets/bracelet.jpg'],
  ['Pendants','/assets/pendant.jpg'],
  ['Anklets','/assets/bracelet.jpg'],
  ['Gifts','/assets/ring-butterfly.jpg']
]

const hideFailedImage = event => {
  event.currentTarget.onerror = null
  event.currentTarget.src = '/assets/ring.jpg'
}

export default function Home() {
  const { products } = useShop()
  return <>
    <section className="hero"><div className="hero-copy"><p>THE FINEST JEWELLERY, JUST FOR YOU</p><h1>Little things.<br/>Big feelings.</h1><h2>Make every moment memorable</h2><Link to="/products">SHOP NOW</Link></div></section>
    <section className="section category-section"><div className="section-title"><div><small>FIND YOUR PERFECT PIECE</small><h2>Shop by Category</h2></div><Link to="/products">View all</Link></div><div className="category-grid">{categories.map(([name,image])=><Link className="category-card" key={name} to={`/products?category=${encodeURIComponent(name)}`}><div className="category-image"><img src={image} alt={name} loading="lazy" onError={hideFailedImage}/></div><b>{name}</b></Link>)}</div></section>
    <section className="section promo-section"><div><small>GIVA GIFTING</small><h2>For every kind of love</h2><p>Thoughtfully crafted jewellery for the people who mean everything.</p><Link to="/products?category=Gifts">EXPLORE GIFTS</Link></div></section>
    <section className="section"><div className="section-title"><div><small>LOVED BY YOU</small><h2>Best Sellers</h2></div><Link to="/products">View all</Link></div><ProductGrid products={products.slice(0,12)} /></section>
  </>
}

export function ProductGrid({ products }) {
  const { toggleWishlist, wishlist } = useShop()
  return <div className="product-grid">{products.map(p=><article className="product-card" key={p.id}><Link to={`/product/${p.id}`}><div className="product-image">{p.image_url ? <img src={p.image_url} alt={p.name} loading="lazy" onError={hideFailedImage}/> : <div className="jewel-symbol">◆</div>}</div><h3>{p.name}</h3><p className="price"><b>₹{Number(p.selling_price).toLocaleString('en-IN')}</b><del>₹{Number(p.original_price).toLocaleString('en-IN')}</del></p><small>★ {p.rating || '4.5'} | {p.rating_count || '100'} ratings</small></Link><button className="wish" aria-label="Add to wishlist" onClick={()=>toggleWishlist(p)}>{wishlist.some(x=>x.id===p.id)?'♥':'♡'}</button></article>)}</div>
}
