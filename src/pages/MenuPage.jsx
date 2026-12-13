import {createElement} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {useTheme} from '../components/ThemeProvider';
import {useCart} from '../context/CartContext';
import {useWishlist} from '../context/WishlistContext';
import SEO from '../components/SEO';
import {ArrowLeft,ChevronRight,ShoppingBag,Package,ShoppingCart,Heart,User,Truck,ClipboardList,Phone,Info,HelpCircle,FileText,Moon,Sun,LogOut} from 'lucide-react';
const groups=[
  {title:'Shop',items:[['Browse all products','/categories',ShoppingBag,'Explore the catalogue'],['Wholesale','/wholesale',Package,'Plan larger purchases'],['Shopping cart','/cart',ShoppingCart,'Review your selections'],['Wishlist','/wishlist',Heart,'Products you have saved']]},
  {title:'Your account',items:[['My account','/account',User,'Sign in or manage your profile'],['Order history','/orders',ClipboardList,'Review your purchases'],['Track an order','/track-order',Truck,'Check your order status']]},
  {title:'Help and information',items:[['Contact us','/contact',Phone,'Speak to Roshan Enterprises'],['About the business','/about',Info,'Learn about our store'],['Frequently asked questions','/faq',HelpCircle,'Shopping and delivery help'],['Shipping policy','/shipping-policy',FileText],['Return policy','/return-policy',FileText],['Privacy policy','/privacy',FileText],['Terms and conditions','/terms',FileText]]}
];
export default function MenuPage(){
 const {user,logout}=useAuth();
 const {theme,toggleTheme}=useTheme();
 const {getCartCount}=useCart();
 const {wishlistItems}=useWishlist();
 const navigate=useNavigate();
 return <div className="container re-menu-page">
  <SEO title="Menu" canonicalPath="/menu" noindex/>
  <Link to="/" className="re-menu-back"><ArrowLeft size={17}/> Back to home</Link>
  <header className="re-menu-heading"><p>ROSHAN ENTERPRISES</p><h1>Menu</h1><span>Shop, manage your orders and find help.</span></header>
  <Link to="/account" className="re-menu-account"><User size={24}/><span><strong>{user?String(user.displayName||user.email||'Your account'):'Welcome to Roshan Enterprises'}</strong><small>{user?'Manage your account':'Sign in to manage your orders'}</small></span><ChevronRight size={20}/></Link>
  <div className="re-menu-groups">{groups.map(group=><section key={group.title} className="re-menu-group"><h2>{group.title}</h2><div>{group.items.map(([label,to,Icon,desc])=><Link to={to} key={to} className="re-menu-row">{createElement(Icon,{size:20,"aria-hidden":true})}<span><strong>{label}</strong>{desc&&<small>{desc}</small>}</span>{to==='/cart'&&getCartCount()>0&&<b>{getCartCount()}</b>}{to==='/wishlist'&&wishlistItems.length>0&&<b>{wishlistItems.length}</b>}<ChevronRight size={17}/></Link>)}</div></section>)}
  <section className="re-menu-group"><h2>Preferences</h2><div><button type="button" className="re-menu-row" onClick={toggleTheme}>{theme==='dark'?<Sun size={20}/>:<Moon size={20}/>}<span><strong>{theme==='dark'?'Light mode':'Dark mode'}</strong><small>Change appearance</small></span><ChevronRight size={17}/></button>{user&&<button type="button" className="re-menu-row" onClick={async()=>{const result=await logout();if(result.success)navigate('/menu',{replace:true});}}><LogOut size={20}/><span><strong>Sign out</strong></span><ChevronRight size={17}/></button>}</div></section></div>
 </div>;
}
