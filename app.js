import {db,auth} from './firebase.js';
import {collection,addDoc,doc,getDoc,onSnapshot,updateDoc,query,orderBy} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {signInWithEmailAndPassword,signOut,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
const menu=[
{id:'rice',name:'Gammadda Chicken Rice',desc:'Fragrant rice, grilled chicken and signature sides.',price:1250,cat:'Meals',img:'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80'},
{id:'kottu',name:'Chicken Kottu',desc:'Chopped roti, vegetables and spicy chicken.',price:1100,cat:'Meals',img:'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80'},
{id:'burger',name:'Classic Beef Burger',desc:'Juicy patty, fresh greens and house sauce.',price:980,cat:'Quick Bites',img:'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80'},
{id:'pizza',name:'Loaded Pizza',desc:'Cheese, vegetables and tasty toppings.',price:1650,cat:'Quick Bites',img:'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80'},
{id:'pasta',name:'Creamy Pasta',desc:'Creamy sauce with herbs and parmesan.',price:1350,cat:'Meals',img:'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80'},
{id:'juice',name:'Fresh Lime Juice',desc:'Freshly prepared chilled lime drink.',price:450,cat:'Drinks',img:'https://images.unsplash.com/photo-1513558161293-cdaf765edfd7?auto=format&fit=crop&w=800&q=80'}];
const money=n=>'Rs. '+Number(n).toLocaleString('en-US');
function getCart(){try{return JSON.parse(localStorage.getItem('gammaddaCart')||'[]')}catch{return []}}
function saveCart(c){localStorage.setItem('gammaddaCart',JSON.stringify(c))}
function addCart(id){let c=getCart(),item=menu.find(m=>m.id===id),found=c.find(x=>x.id===id);if(found)found.qty++;else c.push({...item,qty:1});saveCart(c);alert(item.name+' added to basket');}
function cartCount(){return getCart().reduce((a,b)=>a+b.qty,0)}
function renderMenu(){let root=document.querySelector('#menu-grid');if(!root)return;root.innerHTML=menu.map(m=>`<article class="foodcard"><img src="${m.img}" alt="${m.name}"><div class="foodinfo"><span class="pill">${m.cat}</span><h3>${m.name}</h3><p>${m.desc}</p><div class="foodrow"><span class="price">${money(m.price)}</span><button class="add" data-add="${m.id}">+ Add</button></div></div></article>`).join('');root.onclick=e=>{let b=e.target.closest('[data-add]');if(b)addCart(b.dataset.add)}}
function renderCart(){let root=document.querySelector('#cart-list'),totalEl=document.querySelector('#cart-total');if(!root)return;let c=getCart();if(!c.length){root.innerHTML='<div class="empty">Your basket is empty. Browse our menu to add your favourites.</div>';if(totalEl)totalEl.textContent=money(0);return}root.innerHTML=c.map(i=>`<div class="cartitem"><img src="${i.img}"><div class="grow"><strong>${i.name}</strong><div class="muted">${money(i.price)} each</div><div class="qty"><button data-minus="${i.id}">−</button><span>${i.qty}</span><button data-plus="${i.id}">+</button></div></div><strong>${money(i.price*i.qty)}</strong></div>`).join('');let total=c.reduce((s,i)=>s+i.price*i.qty,0);if(totalEl)totalEl.textContent=money(total);root.onclick=e=>{let c=getCart(),b=e.target.closest('[data-plus],[data-minus]');if(!b)return;let i=c.find(x=>x.id===(b.dataset.plus||b.dataset.minus));if(b.dataset.plus)i.qty++;else i.qty--;if(i.qty<=0)c=c.filter(x=>x.id!==i.id);saveCart(c);renderCart()}}
async function submitOrder(){let c=getCart();if(!c.length)return alert('Your basket is empty');let name=document.querySelector('#customer-name')?.value.trim(),phone=document.querySelector('#customer-phone')?.value.trim(),address=document.querySelector('#customer-address')?.value.trim(),notes=document.querySelector('#customer-notes')?.value.trim();if(!name||!phone||!address)return alert('Please enter name, phone and address.');let total=c.reduce((s,i)=>s+i.price*i.qty,0);try{let ref=await addDoc(collection(db,'orders'),{customer:{name,phone,address,notes},items:c.map(({id,name,price,qty})=>({id,name,price,qty})),total,status:'received',createdAt:Date.now()});localStorage.setItem('lastOrder',ref.id);saveCart([]);location.href='track.html?id='+ref.id}catch(e){alert('Order could not be submitted. Check Firestore setup and rules. '+e.message)}}
function track(){let id=new URLSearchParams(location.search).get('id')||document.querySelector('#order-id')?.value||localStorage.getItem('lastOrder');let box=document.querySelector('#track-result');if(!box||!id)return;if(document.querySelector('#track-result'))box.innerHTML='<p>Loading order…</p>';getDoc(doc(db,'orders',id)).then(s=>{if(!s.exists()){box.innerHTML='<div class="notice">Order not found. Check your order ID.</div>';return}let o=s.data(),statuses=['received','preparing','ready','completed'],names=['Order received','Preparing','Ready for pickup / delivery','Completed'];let current=statuses.indexOf(o.status);box.innerHTML=`<div class="panel"><div class="orderhead"><div><span class="pill">Order #${id.slice(-7).toUpperCase()}</span><h2>${o.status.replace('_',' ')}</h2></div><strong>${money(o.total)}</strong></div><div class="timeline">${names.map((n,i)=>`<div class="step ${i<=current?'active':''}">${n}</div>`).join('')}</div><h3>Items</h3>${o.items.map(i=>`<p>${i.qty} × ${i.name}</p>`).join('')}<hr><p><b>Customer:</b> ${o.customer?.name||''}</p><p><b>Address:</b> ${o.customer?.address||''}</p></div>`}).catch(e=>box.innerHTML='<div class="notice">Unable to load tracking information. '+e.message+'</div>')}
function staff(){
 const login=document.querySelector('#staff-login'), ordersBox=document.querySelector('#staff-orders');
 if(!login||!ordersBox)return;
 const area=document.querySelector('#staff-area');
 let status=document.querySelector('#login-status');
 if(!status){status=document.createElement('p');status.id='login-status';status.className='notice';status.setAttribute('role','alert');status.hidden=true;login.append(status)}
 const showError=(message)=>{status.textContent=message;status.hidden=false};
 const showDashboard=()=>{login.hidden=true;area.hidden=false;listenOrders()};
 login.addEventListener('submit',async e=>{
   e.preventDefault();
   const email=login.querySelector('[name="email"]').value.trim();
   const password=login.querySelector('[name="password"]').value;
   const submit=login.querySelector('button[type="submit"],button:not([type])');
   status.hidden=true;
   if(submit){submit.disabled=true;submit.textContent='Signing in…'}
   try{await signInWithEmailAndPassword(auth,email,password);showDashboard()}
   catch(err){console.error('Staff sign-in error:',err);showError('Login failed: '+(err.code||err.message)+' — '+err.message)}
   finally{if(submit){submit.disabled=false;submit.textContent='Sign in'}}
 });
 document.querySelector('#logout')?.addEventListener('click',async()=>{try{await signOut(auth);area.hidden=true;login.hidden=false}catch(err){showError('Logout failed: '+err.message)}});
 onAuthStateChanged(auth,user=>{if(user)showDashboard();else{area.hidden=true;login.hidden=false}});
 function listenOrders(){
   onSnapshot(query(collection(db,'orders'),orderBy('createdAt','desc')),snap=>{
     let all=snap.docs.map(d=>({id:d.id,...d.data()}));
     let counts={received:0,preparing:0,ready:0,completed:0};
     all.forEach(o=>counts[o.status]=(counts[o.status]||0)+1);
     document.querySelector('#stats').innerHTML=Object.entries(counts).map(([k,v])=>`<div class="stat"><strong>${v}</strong><span>${k}</span></div>`).join('');
     ordersBox.innerHTML=all.length?all.map(o=>`<div class="ordercard"><div class="orderhead"><div><b>${o.customer?.name||'Customer'}</b><p>${o.customer?.phone||''} · ${new Date(o.createdAt||Date.now()).toLocaleString()}</p></div><strong>${money(o.total)}</strong></div><p>${(o.items||[]).map(i=>`${i.qty} × ${i.name}`).join(', ')}</p><p>${o.customer?.address||''}</p><div class="field"><label>Status</label><select data-status="${o.id}">${['received','preparing','ready','completed','cancelled'].map(s=>`<option ${s===o.status?'selected':''}>${s}</option>`).join('')}</select></div></div>`).join(''):'<div class="empty">No orders yet.</div>';
     ordersBox.onchange=async e=>{let s=e.target.closest('[data-status]');if(s){try{await updateDoc(doc(db,'orders',s.dataset.status),{status:s.value})}catch(err){alert('Could not update order: '+err.message)}}};
   },err=>{console.error('Orders listener error:',err);ordersBox.innerHTML=`<div class="notice">Could not load orders: ${err.message}</div>`});
 }
}
document.addEventListener('DOMContentLoaded',()=>{renderMenu();renderCart();document.querySelector('#place-order')?.addEventListener('click',submitOrder);document.querySelector('#track-button')?.addEventListener('click',track);document.querySelector('#track-result')&&track();staff();let count=document.querySelector('#cart-count');if(count)count.textContent=cartCount();});
