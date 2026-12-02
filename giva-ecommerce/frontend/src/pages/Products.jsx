import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'
import { ProductGrid } from './Home.jsx'

export default function Products() {
  const { products } = useShop()
  const [params] = useSearchParams()
  const [category, setCategory] = useState(params.get('category') || 'All')
  const [sort, setSort] = useState('Popular')
  const [maxPrice, setMaxPrice] = useState(15000)
  const search = params.get('search') || ''

  useEffect(() => setCategory(params.get('category') || 'All'), [params])

  const filtered = useMemo(()=>{
    let data = products.filter(p => category === 'All' || p.category === category)
    if (search) {
      const needle = search.toLowerCase()
      data = data.filter(p => `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(needle))
    }
    data = data.filter(p => Number(p.selling_price) <= maxPrice)
    if(sort==='Price low to high') data=[...data].sort((a,b)=>a.selling_price-b.selling_price)
    if(sort==='Price high to low') data=[...data].sort((a,b)=>b.selling_price-a.selling_price)
    return data
  },[products,category,maxPrice,sort,search])
  return <section className="section"><div className="section-title"><div><small>{search ? `RESULTS FOR “${search}”` : 'EXPLORE JEWELLERY'}</small><h1>{category === 'All' ? 'Jewellery' : category}</h1></div><select value={sort} onChange={e=>setSort(e.target.value)}><option>Popular</option><option>Price low to high</option><option>Price high to low</option></select></div><div className="filters"><div>{['All','Rings','Earrings','Pendants','Bracelets','Necklaces','Anklets','Toe Rings','Nose Pins','Gifts',"Men's Jewellery",'Kids Jewellery'].map(c=><button className={category===c?'active':''} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div><label>Max price ₹{maxPrice}<input type="range" min="500" max="15000" step="500" value={maxPrice} onChange={e=>setMaxPrice(Number(e.target.value))}/></label></div><p className="result-count">{filtered.length} designs</p><ProductGrid products={filtered}/></section>
}
