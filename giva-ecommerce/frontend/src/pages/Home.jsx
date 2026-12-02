import { Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'

const categories = [
  ['Rings','https://cdn.shopify.com/s/files/1/0061/8378/0442/files/1_1c4d8304-3dc7-4825-8235-51bfbeac6fbe.jpg?v=1781264166'],
  ['Earrings','https://cdn.shopify.com/s/files/1/0061/8378/0442/files/4_301e3605-a7b5-4e04-a4df-8f0acbe4eab4.jpg?v=1781264166'],
  ['Necklaces','https://cdn.shopify.com/s/files/1/0061/8378/0442/files/5_28dbdf4c-9bb7-4eaf-a7ab-6c4aaf7a3c43.jpg?v=1781264166'],
  ['Bracelets','https://cdn.shopify.com/s/files/1/0061/8378/0442/files/6_6bd39fd4-e8a4-4ad3-8d3c-18afc8aa3ec3.jpg?v=1781264166'],
  ['Pendants','https://cdn.shopify.com/s/files/1/0061/8378/0442/files/7_ab96b730-21e1-41c5-b1d2-4a17d9c869bb.jpg?v=1781264166'],
  ['Anklets','https://cdn.shopify.com/s/files/1/0061/8378/0442/files/8_e66fcd1c-ef42-47e8-8962-f0bd9f9a8a6f.jpg?v=1781264166'],
  ['Gifts','https://cdn.shopify.com/s/files/1/0061/8378/0442/files/10_ec4e5572-0970-42d9-9f47-d3c0d92dbbc5.jpg?v=1781264166']
]

const hideFailedImage = event => event.currentTarget.classList.add('image-failed')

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
