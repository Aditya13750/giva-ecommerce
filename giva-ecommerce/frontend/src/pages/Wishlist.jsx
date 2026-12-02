import { useShop } from '../context/ShopContext.jsx'
import { ProductGrid } from './Home.jsx'
export default function Wishlist(){const {wishlist}=useShop();return <section className="section"><h1>My Wishlist</h1>{wishlist.length?<ProductGrid products={wishlist}/>:<div className="empty-page"><h2>Your wishlist is empty</h2><p>Save jewellery you love.</p></div>}</section>}
