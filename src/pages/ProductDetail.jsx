import {useEffect,useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {doc,onSnapshot} from 'firebase/firestore';
import {db} from '../firebase-config';
import {useCart,calculateTieredPrice} from '../context/CartContext';
import {useWishlist} from '../context/WishlistContext';
import {optimizeImageUrl,handleImageError} from '../utils/imageOptimizer';
import SEO from '../components/SEO';
import ProductCard from '../components/ProductCard';
import useProducts from '../hooks/useProducts';
import {normalizeCatalogue} from '../utils/normalizeCatalogue';
import {Heart,Minus,Plus,ArrowLeft,Share2} from 'lucide-react';
const money=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'});
export default function ProductDetail(){
 const {id}=useParams();
 return <ProductPage key={id} id={id}/>;
}
function ProductPage({id}){
 const {products}=useProducts();
 const [record,setRecord]=useState({status:'loading',product:null});
 const [quantity,setQuantity]=useState(1);
 const [imageIndex,setImageIndex]=useState(0);
 const [shareMessage,setShareMessage]=useState('');
 const {cart,addToCart}=useCart();
 const {toggleWishlist,isInWishlist}=useWishlist();
 useEffect(()=>{
   if(!id||id.includes('/'))return;
   return onSnapshot(doc(db,'products',id),snapshot=>{
     const product=snapshot.exists()?normalizeCatalogue([{...snapshot.data(),id:snapshot.id}])[0]||null:null;
     setRecord({status:'ready',product:product?.isActive===false?null:product});
   },()=>setRecord({status:'error',product:null}));
 },[id]);
 const product=record.product;
 useEffect(()=>{
   if(!product)return;
   try{const stored=JSON.parse(localStorage.getItem('lumi-recently-viewed')||'[]'); const ids=Array.isArray(stored)?stored:[];localStorage.setItem('lumi-recently-viewed',JSON.stringify([product.id,...ids.filter(x=>x!==product.id)].slice(0,12)));}catch{/* storage may be unavailable */}
 },[product]);
 if(!product)return <section className="container section"><SEO title="Product details" canonicalPath={'/products/'+encodeURIComponent(id||'')} noindex/><Link to="/categories">Back to shop</Link><h1>{!id||id.includes('/')?'Product not found':record.status==='loading'?'Loading product…':record.status==='error'?'Product unavailable':'Product not found'}</h1><p>{id&&!id.includes('/')&&record.status==='loading'?'Fetching current catalogue information.':'Please return to the catalogue or try again.'}</p></section>;
 const images=[...new Set([...(Array.isArray(product.images)?product.images:[]),product.image].filter(x=>typeof x==='string'&&x.trim()))];
 const price=Number(product.price), validPrice=Number.isFinite(price)&&price>0;
 const inCart=Number(cart.find(item=>item.id===id)?.quantity||0);
 const canAdd=validPrice&&Number.isSafeInteger(quantity)&&quantity>=1&&quantity+inCart<=10000;
 const quote=canAdd?calculateTieredPrice(price,quantity+inCart):null;
 const oldPrice=Number(product.originalPrice), hasDiscount=validPrice&&Number.isFinite(oldPrice)&&oldPrice>price;
 const related=products.filter(p=>p.id!==id&&p.category===product.category).slice(0,4);
 async function share(){
   try{if(navigator.share)await navigator.share({title:product.name,url:window.location.href});else{await navigator.clipboard.writeText(window.location.href);setShareMessage('Product link copied.');}}catch{setShareMessage('Share unavailable. Copy the address from your browser.');}
 }
 return <div className="container section re-detail">
   <SEO title={product.name} description={product.description||product.name+' from Roshan Enterprises'} canonicalPath={'/products/'+encodeURIComponent(id)} breadcrumbs={[{name:'Home',url:'/'},{name:'Shop',url:'/categories'},{name:product.name,url:'/products/'+encodeURIComponent(id)}]}/>
   <nav className="re-detail-crumbs" aria-label="Breadcrumb"><Link to="/categories"><ArrowLeft size={16}/> Shop</Link><span>/</span><Link to={'/categories?cat='+encodeURIComponent(product.category||'all')}>{product.category||'Products'}</Link><span>/</span><span>{product.name}</span></nav>
   <div className="re-detail-layout">
     <section className="re-detail-gallery" aria-label="Product images">
       <div className="re-detail-photo"><img key={images[imageIndex]} src={optimizeImageUrl(images[imageIndex]||images[0],900)} alt={product.name} onError={e=>handleImageError(e)} fetchPriority="high"/></div>
       {images.length>1&&<div className="re-detail-thumbs">{images.map((image,i)=><button type="button" key={image} aria-label={'View image '+(i+1)} aria-pressed={imageIndex===i} onClick={()=>setImageIndex(i)}><img src={optimizeImageUrl(image,160)} alt="" loading="lazy" onError={e=>handleImageError(e)}/></button>)}</div>}
     </section>
     <section className="re-detail-info">
       <p className="re-eyebrow">{product.brand||'Roshan Enterprises'} · {product.category||'Catalogue'}</p><h1>{product.name}</h1>
       <div className="re-detail-price">{validPrice?money.format(price):'Price on request'} {hasDiscount&&<del>{money.format(oldPrice)}</del>}</div>
       {(product.packSize||product.size)&&<p>Pack size: {String(product.packSize||product.size)}</p>}
       <p className="re-detail-desc">{product.description||'Contact the store for further product specifications.'}</p>
       {validPrice&&<><div className="re-detail-tiers"><h2>Quantity pricing</h2>{[1,10,50,100].map(n=><button type="button" key={n} aria-pressed={quantity===n} onClick={()=>setQuantity(n)}><span>{n===1?'Retail':n+'+ units'}</span><strong>{money.format(calculateTieredPrice(price,n).unitPrice)}</strong><small>per unit</small></button>)}</div>
       <label htmlFor="detail-qty">Quantity to add</label><div className="re-detail-stepper"><button type="button" aria-label="Decrease quantity" onClick={()=>setQuantity(n=>Math.max(1,(Number(n)||1)-1))}><Minus size={18}/></button><input id="detail-qty" type="number" min="1" max="10000" step="1" value={quantity} onChange={e=>setQuantity(e.target.value===''?'':Number(e.target.value))}/><button type="button" aria-label="Increase quantity" onClick={()=>setQuantity(n=>Math.min(10000,(Number(n)||0)+1))}><Plus size={18}/></button></div>
       <div aria-live="polite" className="re-detail-quote">{quote?<><strong>{money.format(quote.total)}</strong><span>{inCart?'Combined cart line: '+(quantity+inCart)+' units':'Estimated subtotal'} · {quote.discountPercent}% quantity discount</span></>:<span>Enter a valid quantity. Maximum 10,000 units per cart line.</span>}</div></>}
       <div className="re-detail-actions"><button type="button" className="btn btn-primary" disabled={!canAdd} onClick={()=>addToCart(product,quantity)}>Add to cart</button><button type="button" className="btn btn-outline" aria-pressed={isInWishlist(id)} onClick={()=>toggleWishlist(product)}><Heart size={18}/> {isInWishlist(id)?'Saved':'Save'}</button><button type="button" className="btn btn-outline" onClick={share} aria-label="Share product"><Share2 size={18}/></button></div>
       <p role="status">{shareMessage}</p><Link to="/cart" className="re-text-link">View cart{inCart?' ('+inCart+' units of this product)':''}</Link>
       <div className="re-detail-note"><h2>Ordering information</h2><p>Prices exclude checkout charges. Confirm stock, pack details and delivery with the store before placing large orders.</p><Link to="/wholesale">Wholesale order planner</Link> · <Link to="/contact">Contact store</Link></div>
     </section>
   </div>
   {related.length>0&&<section className="re-related"><h2>More from this collection</h2><div className="re-product-grid">{related.map(p=><ProductCard key={p.id} product={p}/>)}</div></section>}
 </div>;
}
