import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'
import { ProductGrid } from './Home.jsx'

export default function Products() {
  const { products } = useShop()
  const [params] = useSearchParams()
  const [category, setCategory] = useState(params.get('category') || 'All')
  const [sort, setSort] = useState('Popular')
  const [maxPrice, setMaxPrice] = useState(9000)
  const filtered = useMemo(()=>{
    let data = products.filter(p => category === 'All' || p.category === category)
    data = data.filter(p => Number(p.selling_price) <= maxPrice)
    if(sort==='Price low to high') data=[...data].sort((a,b)=>a.selling_price-b.selling_price)
    if(sort==='Price high to low') data=[...data].sort((a,b)=>b.selling_price-a.selling_price)
    return data
  },[products,category,maxPrice,sort])
  return <section className="section"><div className="section-title"><h1>Jewellery</h1><select value={sort} onChange={e=>setSort(e.target.value)}><option>Popular</option><option>Price low to high</option><option>Price high to low</option></select></div><div className="filters"><div>{['All','Rings','Earrings','Pendants','Bracelets','Necklaces','Gifts','Men\'s Jewellery'].map(c=><button className={category===c?'active':''} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div><label>Max price ₹{maxPrice}<input type="range" min="1000" max="9000" step="500" value={maxPrice} onChange={e=>setMaxPrice(Number(e.target.value))}/></label></div><p className="result-count">{filtered.length} designs</p><ProductGrid products={filtered}/></section>
}
