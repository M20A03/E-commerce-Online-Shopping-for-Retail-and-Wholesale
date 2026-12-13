import {useMemo,useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {Search,X} from 'lucide-react';
import useProducts from '../hooks/useProducts';
import {searchCatalogue} from '../utils/catalogueSearch';
import {optimizeImageUrl,handleImageError} from '../utils/imageOptimizer';
const currency=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'});
export default function StoreSearch({onSearch}){
  const {products,isLoading}=useProducts();
  const [query,setQuery]=useState('');
  const [open,setOpen]=useState(false);
  const navigate=useNavigate();
  const suggestions=useMemo(()=>query.trim().length>=2?searchCatalogue(products,query).slice(0,5):[],[products,query]);
  const submit=event=>{
    event.preventDefault(); const q=query.trim();
    setOpen(false); onSearch?.(); navigate('/categories'+(q?'?q='+encodeURIComponent(q):''));
  };
  return <div className="re-smart-search" onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false);}} onKeyDown={event=>{if(event.key==='Escape')setOpen(false);}}>
    <form className="re-header-search" role="search" aria-label="Store search" onSubmit={submit}>
      <Search size={18} aria-hidden="true"/>
      <input type="search" aria-label="Search all products" aria-controls={open&&query.trim().length>=2?'re-search-results':undefined} placeholder="Search products, brands, essentials…" value={query} onChange={event=>{setQuery(event.target.value);setOpen(true);}} onFocus={()=>setOpen(true)} maxLength={120} enterKeyHint="search"/>
      {query&&<button type="button" className="re-search-clear" aria-label="Clear store search" onClick={()=>{setQuery('');setOpen(false);}}><X size={16}/></button>}
      <button type="submit">Search</button>
    </form>
    {open&&query.trim().length>=2&&<div className="re-search-suggestions" id="re-search-results">
      <p className="re-search-heading" role="status">{isLoading?'Loading products…':suggestions.length?'Suggested products':'No matching products'}</p>
      {suggestions.map(product=><Link key={product.id} to={'/products/'+encodeURIComponent(product.id)} onClick={()=>{setOpen(false);onSearch?.();}}>
        <img src={optimizeImageUrl(product,120)} alt="" onError={e=>handleImageError(e)}/>
        <span><strong>{product.name}</strong><small>{product.brand||product.category}</small></span>
        <b>{Number(product.price)>0?currency.format(Number(product.price)):'Enquire'}</b>
      </Link>)}
      <button type="button" className="re-search-all" onClick={submit}>View all results for “{query.trim()}”</button>
    </div>}
  </div>;
}
