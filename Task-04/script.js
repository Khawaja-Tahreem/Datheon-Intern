"use strict";
const Store = (() => {
  const collections=[
    {id:"watch",category:"Watches",name:"Meridian",type:"Watch",cover:4,min:3900,step:173,short:"Distinct dials, cases and bracelets."},
    {id:"sneakers",category:"Shoes",name:"Stride",type:"Shoe",cover:1,min:3500,step:137,short:"Fresh silhouettes and colorways."},
    {id:"tote",category:"Bags",name:"Atelier",type:"Bag",cover:3,min:2900,step:149,short:"Unique shapes, textures and finishes."},
    {id:"headphones",category:"Headphones",name:"Quiet",type:"Headphones",cover:0,min:4500,step:211,short:"Individual styles for listening."},
    {id:"lamp",category:"Lamps",name:"Studio",type:"Lamp",cover:2,min:2400,step:157,short:"Sculptural lighting in varied finishes."},
    {id:"cup",category:"Cups",name:"Slow",type:"Cup",cover:5,min:1200,step:57,short:"Different shapes, glazes and handles."}
  ];
  // Each catalog image is a unique tile in a locally bundled photo sheet.
  // Layout can be individually adjusted without changing the data or cart logic.
  const sheets = Object.fromEntries(collections.map(c=>[c.id,[{file:c.id+".png",cols:5,rows:4,count:20,width:1536,height:1024}]]));
  const visualNames={watch:["Black Diver","Silver Mesh","Rose Crystal","Emerald Leather","Black Digital","Gold Roman","Skeleton Classic","Navy Chronograph","Bicolor Diver","Black Gold","Orange Racer","Lilac Classic","Olive Field","White Moon","Bronze Field","Turquoise Diver","Red Skeleton","Burgundy Dress","Silver Crystal","Navy Two Tone"]};
  Object.assign(sheets.watch[0],{width:1402,height:1122,xEdges:[0,281,561,842,1122,1402],yEdges:[0,295,572,855,1122]});
  visualNames.lamp=["Caramel Ceramic","Bronze Dome","Ivory Mushroom","Olive Dome","Pleated Ivory","Amber Globe","Ribbed Glass","Walnut Cone","Ivory Loop","Stone Cone","Wicker Mushroom","Black Dome","Gold Dome","Green Ribbed","Blue Porcelain","Stone Arch","Rose Glass","Walnut Stack","Paper Glow","Black Architect"];
  Object.assign(sheets.lamp[0],{width:1536,height:1024,xEdges:[0,307,614,921,1229,1536],yEdges:[0,256,512,768,1024]});
  visualNames.sneakers=["White Court","Sand Suede","Black Runner","Cobalt Retro","Burgundy High Top","Forest Canvas","Cream Chunky","Tan Loafer","Coral Runner","Mustard Court","Navy Retro","Black Leather","Red Panel","Olive Hiking","Blush Knit","Teal Retro","Black Boot","Lilac Retro","White Knit","Brown Boat"];
  Object.assign(sheets.sneakers[0],{width:1402,height:1122,xEdges:[0,280,561,842,1122,1402],yEdges:[0,281,562,842,1122]});
  visualNames.tote=["Cognac Tote","Black Satchel","Woven Handbag","Olive Saddle","Blush Quilted","Denim Tote","Burgundy Croc","Blue Round","Cream Ruched","Lilac Scarf","Mustard Bucket","Ivory Croc","Black Beaded","Cherry Patent","Taupe Suede","Powder Saddle","Wicker Bamboo","Plum Shoulder","Silver Tote","Houndstooth Satchel"];
  Object.assign(sheets.tote[0],{width:1402,height:1122,xEdges:[0,280,561,842,1122,1402],yEdges:[0,281,561,842,1122]});
  visualNames.headphones=["Black Studio","Warm Sand","Walnut Audio","Sage Fabric","Rose Metallic","Navy Wireless","Silver Open Back","Purple Gaming","Red Gloss","Teal Fabric","Orange Matte","Ivory Quilted","Steel Angular","Clear Acrylic","Forest Velvet","Sky Speckle","Yellow Monitor","Burgundy Leather","Lilac Gradient","Denim Studio"];
  Object.assign(sheets.headphones[0],{width:1402,height:1122,xEdges:[0,280,561,842,1122,1402],yEdges:[0,281,561,842,1122]});
  visualNames.cup=["Cream Speckle","Caramel Drip","Navy Stripe","Sage Matte","Blush Fluted","Indigo Glaze","Floral Meadow","Olive Checker","Speckle Stack","Amber Glass","Charcoal Matte","Navy Geometry","Mustard Botanical","Ocean Drip","Lilac Swirl","Blue Brush","Jade Crackle","Orange Tulips","Terracotta Ribbed","Marbled Stone"];
  Object.assign(sheets.cup[0],{width:1402,height:1122,xEdges:[0,280,561,842,1122,1402],yEdges:[0,281,561,842,1122]});
  const products=collections.flatMap(c=>{
    let index=0;
    return sheets[c.id].flatMap(sheet=>Array.from({length:sheet.count},(_,tile)=>{
      const i=index++;
      const number=String(i+1).padStart(2,"0");
      const photoTile=sheet.tiles?.[tile]??tile;
      const variant=visualNames[c.id]?.[i]||("Design "+number);
      return {id:c.id+"-"+number,name:c.name+" "+variant,variant,category:c.category,price:c.min+i*c.step,index:i,photoTile,sheet,short:c.short,description:variant+" · Design "+number+" from the "+c.category.toLowerCase()+" collection. Each item is a separate visual design; see the product photo for its pictured shape and finish. Individual demo price: "+(c.min+i*c.step)/100+" USD."};
    }));
  });
  const byId=id=>products.find(p=>p.id===id);
  const money=cents=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(cents/100);
  const cleanCart=raw=>{
    const out={};
    if(raw && typeof raw==="object" && !Array.isArray(raw)) for(const [id,n] of Object.entries(raw))if(byId(id)&&Number.isInteger(n)&&n>0)out[id]=Math.min(n,99);
    return out;
  };
  const totals=cart=>{
    const items=Object.entries(cleanCart(cart));
    const count=items.reduce((s,[id,q])=>s+q,0);
    const subtotal=items.reduce((s,[id,q])=>s+byId(id).price*q,0);
    const shipping=subtotal===0||subtotal>=10000?0:600;
    return {count,subtotal,shipping,total:subtotal+shipping,remaining:Math.max(0,10000-subtotal)};
  };
  const filter=({category="All",query="",sort="featured",savedOnly=false,favorites=[]}={})=>{
    const q=query.trim().toLowerCase();
    const result=products.filter(p=>(category==="All"||p.category===category)&&(!savedOnly||favorites.includes(p.id))&&(!q||[p.id,p.name,p.variant,p.category,p.short,p.description].join(" ").toLowerCase().includes(q)));
    if(sort==="featured")result.sort((a,b)=>a.index-b.index);
    if(sort==="price-asc")result.sort((a,b)=>a.price-b.price);
    if(sort==="price-desc")result.sort((a,b)=>b.price-a.price);
    if(sort==="name")result.sort((a,b)=>a.name.localeCompare(b.name));
    return result;
  };
  return {products,collections,byId,money,cleanCart,totals,filter};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=Store;
if(typeof document!=="undefined"){
  const $=id=>document.getElementById(id);
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem("formfield-v3-"+key))??fallback}catch{return fallback}};
  const save=(key,value)=>{try{localStorage.setItem("formfield-v3-"+key,JSON.stringify(value))}catch{}};
  const pageType=document.body.dataset.page||"home";
  const onCatalog=!["home","checkout"].includes(pageType);
  const filenames={All:"shop.html",Watches:"watches.html",Shoes:"shoes.html",Bags:"bags.html",Headphones:"headphones.html",Lamps:"lamps.html",Cups:"cups.html"};
  const fileMode=location.protocol==="file:";
  const decode=(key,fallback)=>{try{const value=new URLSearchParams(location.search).get(key);return value===null?fallback:JSON.parse(value)}catch{return fallback}};
  let cart=Store.cleanCart(fileMode?decode("bag",read("cart",{})):read("cart",{}));
  let favorites=fileMode?decode("saved",read("favorites",[])):read("favorites",[]);favorites=Array.isArray(favorites)?[...new Set(favorites.filter(Store.byId))]:[];
  let category=filenames[pageType]?pageType:"All",query="",sort="featured",savedOnly=pageType==="wishlist",page=1,currentDialog=null,previousFocus=null,quickProduct=null,quickQty=1,toastTimer;
  function routeURL(path){
    const url=new URL(path,location.href);
    if(fileMode&&url.protocol==="file:"){url.searchParams.set("bag",JSON.stringify(cart));url.searchParams.set("saved",JSON.stringify(favorites));}
    return url.href;
  }
  function navigate(path){location.assign(routeURL(path))}
  function persist(){
    save("cart",cart);save("favorites",favorites);
    if(fileMode){try{history.replaceState(null,"",routeURL(location.href));}catch{}}
  }
  // Static pages remain navigable with normal links; file:// gets a lightweight
  // product-only state transfer for browsers that scope localStorage per file.
  document.addEventListener("click",e=>{
    const a=e.target.closest?.("a[href]");if(!a||!fileMode||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const path=a.getAttribute("href");if(path.startsWith("#")||!path.endsWith(".html")&&!path.includes(".html#"))return;
    e.preventDefault();navigate(path);
  });
  const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
  const button=(cls,txt,fn,aria)=>{const b=make("button",cls,txt);b.type="button";if(aria)b.setAttribute("aria-label",aria);b.addEventListener("click",fn);return b};
  const set=(id,txt)=>{$(id).textContent=txt};
  function showToast(message,bag=true){
    clearTimeout(toastTimer);set("toast-text",message);$("toast-bag").hidden=!bag;$("toast").hidden=false;
    toastTimer=setTimeout(()=>$("toast").hidden=true,3500);
  }
  function applyPhoto(el,p){
    const sheet=p.sheet,col=p.photoTile%sheet.cols,row=Math.floor(p.photoTile/sheet.cols);
    el.style.backgroundImage='url("assets/'+sheet.file+'")';
    // Each tile has a defined crop. Uneven boundaries can be accounted for
    // without stretching or exposing the adjacent product photographs.
    const axis=(idx,count,edges)=>{
      const total=edges?edges.at(-1):count;
      const start=(edges?edges[idx]:idx)/total;
      const end=(edges?edges[idx+1]:idx+1)/total;
      const inset=(end-start)*0.008,from=start+inset,size=end-start-2*inset;
      return [100/size, size<1?100*from/(1-size):0,size];
    };
    const [sx,px,fx]=axis(col,sheet.cols,sheet.xEdges),[sy,py,fy]=axis(row,sheet.rows,sheet.yEdges);
    el.style.backgroundSize=sx+'% '+sy+'%';
    el.style.backgroundPosition=px+'% '+py+'%';
    const width=Math.floor(fx*sheet.width),height=Math.floor(fy*sheet.height);
    el.style.aspectRatio=width+' / '+height;
    el.style.maxWidth=width+'px';
    return {width,height};
  }
  function goCollection(c){navigate(filenames[c]||"shop.html")}
  function renderCollections(){
    $("collection-grid").replaceChildren(...Store.collections.map(c=>{
      const b=button("collection-card","",()=>goCollection(c.category), "Browse 20 "+c.category.toLowerCase());
      b.setAttribute("aria-pressed",String(category===c.category&&!savedOnly));
      const art=make("div","collection-art"),photo=make("div","photo tile-"+c.cover);art.append(photo);
      const info=make("div","collection-info");info.append(make("strong","",c.category),make("i","","↗"),make("small","","20 designs"));b.append(art,info);return b;
    }));
  }
  function renderCategories(){
    $("categories").replaceChildren(...["All",...Store.collections.map(c=>c.category)].map(c=>{
      const b=button("",c==="All"?"All products":c,()=>goCollection(c));b.setAttribute("aria-pressed",String(category===c&&!savedOnly));return b;
    }));
  }
  function renderProducts(){
    renderCollections();
    $("favorites-open").setAttribute("aria-pressed",String(savedOnly));
    $("favorites-count").hidden=!favorites.length;set("favorites-count",favorites.length);
    if(!onCatalog)return;
    renderCategories();
    set("shop-title",savedOnly?"Your saved designs.":category==="All"?"Shop the edit.":category+" collection.");
    set("crumb-current"," / "+(savedOnly?"Saved designs":category==="All"?"Shop all":category));
    $("favorites-open").setAttribute("aria-pressed",String(savedOnly));
    $("favorites-count").hidden=!favorites.length;set("favorites-count",favorites.length);
    $("clear-search").hidden=!query;
    const list=Store.filter({category,query,sort,savedOnly,favorites});
    const pageSize=category==="All"?24:20,pages=Math.max(1,Math.ceil(list.length/pageSize));page=Math.min(page,pages);
    const visible=list.slice((page-1)*pageSize,page*pageSize);
    set("result-count",list.length+" "+(list.length===1?"design":"designs")+(savedOnly?" · Saved items":"")+(pages>1?" · Showing "+((page-1)*pageSize+1)+"–"+Math.min(page*pageSize,list.length):""));
    $("pagination").hidden=pages<=1;set("page-info","Page "+page+" of "+pages);$("prev-page").disabled=page===1;$("next-page").disabled=page===pages;
    $("reset").hidden=!query&&sort==="featured";
    set("empty-title",savedOnly?"No saved designs found":"No products found");set("empty-copy",savedOnly?"Save something you love by clicking its heart.":"Try another search or explore a different collection.");
    $("empty").hidden=list.length>0;$("products").hidden=!list.length;
    $("products").replaceChildren(...visible.map((p,i)=>{
      const card=make("article","product-card");card.style.setProperty("--i",i);
      const img=make("div","product-image"),photo=make("div","photo");const size=applyPhoto(photo,p);img.style.aspectRatio=size.width+" / "+size.height;img.style.maxWidth=size.width+"px";photo.setAttribute("role","img");photo.setAttribute("aria-label",p.name);
      const open=button("image-action","",()=>openQuick(p),"View "+p.name);
      const heart=button("heart",favorites.includes(p.id)?"♥":"♡",()=>toggleFavorite(p), "Save "+p.name);
      heart.setAttribute("aria-pressed",String(favorites.includes(p.id)));
      img.append(photo,open,heart,make("span","quick-label","Quick view ↗"));
      if(p.index===0)img.append(make("span","tag","Featured"));
      const info=make("div","product-details"), cat=make("span","product-category",p.category+" · "+String(p.index+1).padStart(2,"0")), spacer=make("span","", "");
      info.append(cat,spacer,button("product-name",p.name,()=>openQuick(p)),make("span","product-price",Store.money(p.price)),make("p","product-desc",p.short));
      const add=button("add-button","Add to bag",()=>addToCart(p.id,1),"Add "+p.name+" to bag");add.append(make("span","","+"));
      card.append(img,info,add);return card;
    }));
  }
  function reset(){query="";sort="featured";page=1;$("search").value="";$("sort").value="featured";renderProducts()}
  function toggleFavorite(p){
    const was=favorites.includes(p.id);favorites=was?favorites.filter(id=>id!==p.id):[...favorites,p.id];persist();renderProducts();
    const next=[...document.querySelectorAll(".heart")].find(b=>b.getAttribute("aria-label")==="Save "+p.name);next?.focus();
    showToast(was?"Removed from saved items":"Saved "+p.name,false);
  }
  function addToCart(id,n){
    if(!Store.byId(id))return;
    const next=Math.min(99,(cart[id]||0)+n);if(next===(cart[id]||0)){showToast("Maximum quantity reached");return}
    cart[id]=next;updateCart();showToast(Store.byId(id).name+" added to bag");
    $("cart-open").classList.remove("bag-pulse");void $("cart-open").offsetWidth;$("cart-open").classList.add("bag-pulse");
  }
  function updateCart(){persist();renderCart()}
  function changeQuantity(id,n,action){
    const q=(cart[id]||0)+n;if(q<=0)delete cart[id];else cart[id]=Math.min(q,99);
    updateCart(); const focus=[...$("cart-list").querySelectorAll("button")].find(b=>b.dataset.item===id&&b.dataset.action===action&&!b.disabled);if(focus)focus.focus();else if(currentDialog==="cart")$("cart").querySelector("[data-close]").focus();
  }
  function renderCart(){
    const t=Store.totals(cart);set("cart-count",t.count);set("drawer-count","("+t.count+")");
    set("shipping-message",t.subtotal>=10000?"You unlocked complimentary shipping!":t.count?"You’re "+Store.money(t.remaining)+" away from free shipping.":"Complimentary shipping on orders of $100 or more.");
    $("shipping-progress").style.width=Math.min(t.subtotal/10000*100,100)+"%";
    set("subtotal",Store.money(t.subtotal));set("shipping-cost",t.subtotal>=10000?"Free":Store.money(t.shipping));set("total",Store.money(t.total));set("checkout-total",Store.money(t.total));$("checkout-open").disabled=!t.count;
    set("checkout-subtotal",Store.money(t.subtotal));set("checkout-shipping",t.subtotal>=10000?"Free":Store.money(t.shipping));set("checkout-final",Store.money(t.total));
    $("checkout-form").hidden=!t.count;$("checkout-empty").hidden=!!t.count;
    $("checkout-items").replaceChildren(...Object.entries(cart).map(([id,q])=>{
      const p=Store.byId(id),row=make("div","checkout-line"),img=make("div","photo checkout-photo"),details=make("div","");
      applyPhoto(img,p);details.append(make("strong","",p.name),make("small","","Quantity: "+q));row.append(img,details,make("strong","",Store.money(p.price*q)));return row;
    }));
    const rows=Object.entries(cart).map(([id,q])=>{
      const p=Store.byId(id),row=make("article","cart-item"),photo=make("div","photo cart-photo"), info=make("div",""), qty=make("div","quantity"), end=make("div","cart-line-end");
      applyPhoto(photo,p);photo.setAttribute("aria-hidden","true");
      const minus=button("","−",()=>changeQuantity(id,-1,"minus"),"Decrease "+p.name),plus=button("","+",()=>changeQuantity(id,1,"plus"),"Increase "+p.name);
      minus.dataset.item=id;minus.dataset.action="minus";plus.dataset.item=id;plus.dataset.action="plus";plus.disabled=q===99;
      qty.append(minus,make("span","",q),plus);info.append(make("h3","",p.name),make("p","",Store.money(p.price)+" each"),qty);
      const remove=button("remove","Remove",()=>{delete cart[id];updateCart();$("cart").querySelector("[data-close]").focus()},"Remove "+p.name);
      end.append(make("strong","",Store.money(p.price*q)),remove);row.append(photo,info,end);return row;
    });
    if(!rows.length){const empty=make("div","cart-empty");empty.append(make("span","","♡"),make("h3","","Your bag is empty"),make("p","","Find something you love in the collection."));rows.push(empty)}
    $("cart-list").replaceChildren(...rows);
  }
  const dialogIds=["cart","quick","success"];
  function openDialog(id){
    if(!currentDialog)previousFocus=document.activeElement;
    for(const d of dialogIds)$(d).hidden=d!==id;
    currentDialog=id;$("overlay").hidden=false;document.body.classList.add("lock");
    document.querySelector("header").inert=true;document.querySelector("main").inert=true;document.querySelector("footer").inert=true;
    const focus=$(id).querySelector("button:not(:disabled), input");focus?.focus();
  }
  function closeDialog(){
    if(!currentDialog)return;
    for(const d of dialogIds)$(d).hidden=true;
    $("overlay").hidden=true;currentDialog=null;document.body.classList.remove("lock");
    document.querySelector("header").inert=false;document.querySelector("main").inert=false;document.querySelector("footer").inert=false;
    if(previousFocus?.isConnected)previousFocus.focus();else $("cart-open").focus();
  }
  function openQuick(p){
    quickProduct=p;quickQty=1;$("quick-photo").className="photo quick-photo";applyPhoto($("quick-photo"),p);$("quick-photo").setAttribute("role","img");$("quick-photo").setAttribute("aria-label",p.name);
    set("quick-category",p.category);set("quick-title",p.name);set("quick-price",Store.money(p.price));set("quick-description",p.description);renderQuick();openDialog("quick");
  }
  function renderQuick(){set("quick-qty",quickQty);$("quick-minus").disabled=quickQty===1;$("quick-plus").disabled=quickQty===99;set("quick-add","Add to bag · "+Store.money(quickProduct.price*quickQty)+" ↗")}
  $("quick-minus").addEventListener("click",()=>{quickQty=Math.max(1,quickQty-1);renderQuick()});
  $("quick-plus").addEventListener("click",()=>{quickQty=Math.min(99,quickQty+1);renderQuick()});
  $("quick-add").addEventListener("click",()=>{addToCart(quickProduct.id,quickQty);openDialog("cart")});
  $("hero-product").addEventListener("click",()=>goCollection("Bags"));
  $("cart-open").addEventListener("click",()=>openDialog("cart"));
  $("toast-bag").addEventListener("click",()=>openDialog("cart"));
  $("checkout-open").addEventListener("click",()=>{if(Store.totals(cart).count){if(pageType==="checkout"){closeDialog();$("checkout").scrollIntoView()}else navigate("checkout.html")}});
  $("back-cart").addEventListener("click",()=>openDialog("cart"));
  $("checkout-form").addEventListener("submit",e=>{
    e.preventDefault();if(!Store.totals(cart).count)return;
    if(!e.target.reportValidity())return;
    const ref="FF-"+Date.now().toString(36).slice(-7).toUpperCase();
    set("order-ref","Demo reference: "+ref);cart={};updateCart();e.target.reset();openDialog("success");
  });
  document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",closeDialog));
  $("overlay").addEventListener("click",closeDialog);
  document.addEventListener("keydown",e=>{
    if(!currentDialog)return;
    if(e.key==="Escape"){closeDialog();return}
    if(e.key==="Tab"){
      const nodes=[...$(currentDialog).querySelectorAll("button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href]")].filter(el=>!el.hidden&&el.getClientRects().length);
      if(!nodes.length)return;
      if(e.shiftKey&&(document.activeElement===nodes[0]||!nodes.includes(document.activeElement))){e.preventDefault();nodes.at(-1).focus()}
      else if(!e.shiftKey&&(document.activeElement===nodes.at(-1)||!nodes.includes(document.activeElement))){e.preventDefault();nodes[0].focus()}
    }
  });
  $("search").addEventListener("input",e=>{query=e.target.value;page=1;renderProducts()});
  $("clear-search").addEventListener("click",()=>{query="";page=1;$("search").value="";renderProducts();$("search").focus()});
  $("search-open").addEventListener("click",()=>{if(pageType!=="All")navigate("shop.html#search");else{$("shop").scrollIntoView();$("search").focus({preventScroll:true})}});
  $("sort").addEventListener("change",e=>{sort=e.target.value;page=1;renderProducts()});
  $("favorites-open").addEventListener("click",()=>navigate(savedOnly?"shop.html":"wishlist.html"));
  $("reset").addEventListener("click",reset);$("empty-reset").addEventListener("click",()=>navigate("shop.html"));
  document.querySelectorAll("[data-nav]").forEach(a=>a.addEventListener("click",()=>{category=a.dataset.nav;savedOnly=false;query="";page=1;$("search").value="";renderProducts()}));
  $("prev-page").addEventListener("click",()=>{page=Math.max(1,page-1);renderProducts();$("shop").scrollIntoView()});
  $("next-page").addEventListener("click",()=>{page++;renderProducts();$("shop").scrollIntoView()});
  $("continue-shopping").addEventListener("click",()=>navigate("index.html"));
  persist();renderProducts();renderCart();
  if(onCatalog&&location.hash==="#search")$("search").focus();
}
