import { Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'

export default function Home() {
  const { products } = useShop()
  return <><section className="hero"><div><small>GIVA INSPIRED</small><h1>Love for Silver</h1><h2>Up to 50% off</h2><Link to="/products">Shop now</Link></div></section><section className="section"><div className="section-title"><h2>Shop by Category</h2><Link to="/products">View all</Link></div><div className="category-grid">{['Rings','Earrings','Pendants','Bracelets','Necklaces','Men\'s Jewellery','Gifts'].map((name,i)=><Link className="category-card" key={name} to={`/products?category=${encodeURIComponent(name)}`}><span>{['○','◊','◇','⌁','◎','◆','▱'][i]}</span><b>{name}</b></Link>)}</div></section><section className="section"><div className="section-title"><h2>Best Sellers</h2><Link to="/products">View all</Link></div><ProductGrid products={products} /></section></>
}

export function ProductGrid({ products }) {
  const { toggleWishlist, wishlist } = useShop()
  return <div className="product-grid">{products.map(p=><article className="product-card" key={p.id}><Link to={`/product/${p.id}`}><div className={`product-image ${p.category?.toLowerCase() || ''}`}>{p.image_url ? <img src={p.image_url} alt={p.name}/> : <div className="jewel-symbol">◆</div>}</div><h3>{p.name}</h3><p className="price"><b>₹{Number(p.selling_price).toLocaleString('en-IN')}</b><del>₹{Number(p.original_price).toLocaleString('en-IN')}</del></p><small>★ {p.rating || '4.5'} | {p.rating_count || '100'} ratings</small></Link><button className="wish" onClick={()=>toggleWishlist(p)}>{wishlist.some(x=>x.id===p.id)?'♥':'♡'}</button></article>)}</div>
}
