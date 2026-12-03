const MENU={
"nasi-ayam":{name:"Nasi Ayam Goreng Spesial",price:22000,image:"assets/nasi-ayam.jpg"},
"soto-ayam":{name:"Soto Ayam Kampung",price:20000,image:"assets/soto-ayam.jpg"},
"pisang-goreng":{name:"Pisang Goreng",price:15000,image:"assets/pisang-goreng.jpg"},
"es-teh":{name:"Es Teh Manis",price:5000,image:"assets/es-teh.jpg"},
"es-jeruk":{name:"Es Jeruk",price:7000,image:"assets/es-jeruk.jpg"},
"tempe-goreng":{name:"Tempe Goreng",price:10000,image:"assets/tempe-goreng.jpg"}};
const money=n=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
const getCart=()=>{try{return JSON.parse(localStorage.getItem("sn-cart")||"{}")}catch{return{}}};
const saveCart=c=>{localStorage.setItem("sn-cart",JSON.stringify(c));updateCount()};
function updateCount(){const n=Object.values(getCart()).reduce((a,b)=>a+b,0);document.querySelectorAll(".cart-count").forEach(x=>x.textContent=n)}
function addItem(id,btn){let c=getCart();c[id]=(c[id]||0)+1;saveCart(c);if(btn){btn.textContent="✓";setTimeout(()=>btn.textContent="＋",550)}}
document.addEventListener("DOMContentLoaded",()=>{
 updateCount();document.querySelectorAll(".add-cart").forEach(b=>b.addEventListener("click",()=>addItem(b.dataset.id,b)));
 const toggle=document.querySelector(".nav-toggle");toggle?.addEventListener("click",()=>document.querySelector(".main-nav")?.classList.toggle("open"));
 initSlider();initCart();initCheckout();initReceipt();
});
function initSlider(){
 const track=document.querySelector(".slider-track"),viewport=document.querySelector("#menu-slider");if(!track||!viewport)return;
 const tabs=[...document.querySelectorAll(".category-tab")],dots=[...document.querySelectorAll(".slider-dot")],slides=[...track.children],search=document.querySelector("#menu-search");let active=0;
 const go=i=>{active=Math.max(0,Math.min(i,slides.length-1));track.style.transform=`translateX(-${active*100}%)`;tabs.forEach((t,n)=>{t.classList.toggle("selected",n===active);t.setAttribute("aria-selected",String(n===active))});dots.forEach((d,n)=>d.classList.toggle("active",n===active));if(search)search.value="";slides.forEach(s=>s.querySelectorAll(".product-card").forEach(c=>c.hidden=false));document.querySelector("#empty-menu").hidden=true};
 tabs.forEach(t=>t.addEventListener("click",()=>go(Number(t.dataset.slide))));dots.forEach(d=>d.addEventListener("click",()=>go(Number(d.dataset.slide))));
 let startX=0,startY=0,dragging=false;viewport.addEventListener("touchstart",e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY;dragging=true},{passive:true});
 viewport.addEventListener("touchend",e=>{if(!dragging)return;const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))go(active+(dx<0?1:-1));dragging=false},{passive:true});
 let mouseDown=false,mouseX=0;viewport.addEventListener("mousedown",e=>{mouseDown=true;mouseX=e.clientX});window.addEventListener("mouseup",e=>{if(!mouseDown)return;let dx=e.clientX-mouseX;if(Math.abs(dx)>60)go(active+(dx<0?1:-1));mouseDown=false});
 search?.addEventListener("input",()=>{let q=search.value.toLowerCase(),visible=0;slides[active].querySelectorAll(".product-card").forEach(c=>{c.hidden=!c.dataset.name.toLowerCase().includes(q);if(!c.hidden)visible++});document.querySelector("#empty-menu").hidden=visible!==0});
}
function initCart(){
 const host=document.querySelector("#cart-items");if(!host)return;const empty=document.querySelector("#cart-empty"),total=document.querySelector("#cart-total"),note=document.querySelector("#discount-note");
 const draw=()=>{const c=getCart();host.innerHTML="";let sum=0,count=0;Object.entries(c).forEach(([id,qty])=>{const p=MENU[id];if(!p)return;sum+=p.price*qty;count+=qty;let row=document.createElement("div");row.className="cart-row";row.innerHTML=`<img src="${p.image}" alt="${p.name}"><div><h3>${p.name}</h3><p>${money(p.price)}</p></div><div class="qty-control"><button data-action="minus" data-id="${id}">−</button><span>${qty}</span><button data-action="plus" data-id="${id}">＋</button><button class="remove-item" data-action="remove" data-id="${id}">×</button></div>`;host.append(row)});let disc=sum>=100000?Math.round(sum*.2):0;total.textContent=money(sum-disc);note.textContent=disc?`Diskon 20% diterapkan: −${money(disc)}.`:"Diskon 20% untuk total belanja minimal Rp100.000.";empty.hidden=count>0;updateCount()};
 host.addEventListener("click",e=>{let b=e.target.closest("button[data-action]");if(!b)return;let c=getCart(),id=b.dataset.id;if(b.dataset.action==="plus")c[id]=(c[id]||0)+1;else if(b.dataset.action==="minus")c[id]=Math.max(0,(c[id]||0)-1);else delete c[id];if(!c[id])delete c[id];saveCart(c);draw()});
 document.querySelector("#clear-cart")?.addEventListener("click",()=>{saveCart({});draw()});draw();
}
function initCheckout(){const f=document.querySelector("#checkout-form");if(!f)return;f.addEventListener("submit",e=>{e.preventDefault();if(!f.reportValidity())return;const cart=getCart();if(!Object.keys(cart).length){alert("Keranjang masih kosong. Silakan pilih menu.");return}let subtotal=Object.entries(cart).reduce((s,[id,q])=>s+(MENU[id]?.price||0)*q,0);let order={id:"SN-"+Date.now().toString().slice(-8),name:f.elements.name.value.trim(),address:f.elements.address.value.trim(),phone:f.elements.phone.value.trim(),payment:f.elements.payment.value,total:subtotal-(subtotal>=100000?Math.round(subtotal*.2):0)};localStorage.setItem("sn-last-order",JSON.stringify(order));saveCart({});location.href="berhasil.html"})}
function initReceipt(){if(!document.querySelector("#receipt-id"))return;let o={};try{o=JSON.parse(localStorage.getItem("sn-last-order")||"{}")}catch{};document.querySelector("#receipt-id").textContent=o.id||"-";document.querySelector("#receipt-name").textContent=o.name||"-";document.querySelector("#receipt-payment").textContent=o.payment||"-";document.querySelector("#receipt-total").textContent=typeof o.total==="number"?money(o.total):"-"}
