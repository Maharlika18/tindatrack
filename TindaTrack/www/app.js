const C=window.CFG,$=s=>document.querySelector(s);
const peso=n=>(n<0?'-':'')+'₱'+Math.abs(Math.round(n)).toLocaleString('en-PH');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let S;try{S=JSON.parse(localStorage.getItem('tt1'))}catch(e){}
S=S||{shop:'',id:Math.random().toString(36).slice(2,8).toUpperCase(),start:Date.now(),until:0,products:[],orders:[],size:'m',welcomed:false};
const save=()=>{try{localStorage.setItem('tt1',JSON.stringify(S))}catch(e){}};
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return(h>>>0).toString(36).toUpperCase().padStart(6,'0')};
const expiry=()=>Math.max(S.until,S.start+C.trialDays*864e5);
const hasAccess=()=>Date.now()<expiry();
const daysLeft=()=>Math.max(Math.ceil((expiry()-Date.now())/864e5),0);
const today=()=>new Date().toISOString().slice(0,10);
const num=v=>parseFloat(String(v).replace(/[^0-9.\-]/g,''))||0;
const prod=n=>S.products.find(p=>p.name.toLowerCase()==String(n).toLowerCase());
const prof=o=>o.ret?-o.fees:o.sale-o.fees-((prod(o.product)||{cost:0}).cost)*o.qty;
let view='home',plat='Shopee',month=today().slice(0,7),flash='';
const ICON={home:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',orders:'M5 4h14v16H5zM9 9h6M9 13h6',products:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',stock:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',reports:'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3',plans:'M3 12V4h8l10 10-8 8z',settings:'M4 7h3M11 7h9M4 17h9M17 17h3M9 7m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0'};
const NAMES={home:'Home',orders:'Orders',products:'Products',stock:'Stock',reports:'Reports',plans:'Plans',settings:'Settings'};
window.go=v=>{view=v;flash='';draw()};
window.msg=m=>{flash=m;draw()};
function draw(){
  document.documentElement.className=S.size;
  if(!S.welcomed){$('#app').innerHTML=welcome();return}
  const v=(!hasAccess()&&view!='settings')?'plans':view;
  $('#app').innerHTML='<div class="shell"><nav><b>TindaTrack</b>'+Object.keys(NAMES).map(k=>`<button class="${k==v?'on':''}" onclick="go('${k}')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[k]}"/></svg>${NAMES[k]}</button>`).join('')+'</nav><main>'+(flash?`<div class="msg">${flash}</div>`:'')+V[v]()+'</main></div>';
}
function welcome(){return `<div class="wel"><h1>Welcome${S.shop?', '+esc(S.shop):''}</h1><p>Know your real profit on Shopee, Lazada and TikTok Shop. Simple, clear, made for your shop.</p><input id="shop" type="text" placeholder="Your shop name" value="${esc(S.shop)}" aria-label="Your shop name"><button class="gold" onclick="start()">Get started</button><img src="assets/logo.png" alt="Aureon PH emblem"></div>`}
window.start=()=>{S.shop=$('#shop').value.trim()||'My Shop';S.welcomed=true;save();draw()};
const inM=o=>o.date.slice(0,7)==month;
const V={};
V.home=()=>{
  const cm=today().slice(0,7),os=S.orders.filter(o=>o.date.slice(0,7)==cm),p=os.reduce((a,o)=>a+prof(o),0),low=S.products.filter(x=>x.stock<=x.low).length;
  const days=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()-(6-i)*864e5);return d.toISOString().slice(0,10)});
  const dp=days.map(d=>S.orders.filter(o=>o.date==d).reduce((a,o)=>a+prof(o),0)),mx=Math.max(1,...dp.map(Math.abs));
  const by={};os.forEach(o=>by[o.product]=(by[o.product]||0)+prof(o));
  const top=Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,3);
  return `<div><h1>Hello, ${esc(S.shop)}</h1><p class="s">${daysLeft()} day${daysLeft()==1?'':'s'} left on your plan.</p></div>
  <div class="r"><div class="c f"><p class="h">Real profit this month</p><p class="v" style="color:${p<0?'#8A2418':'#0B5B3E'}">${peso(p)}</p></div><div class="c f"><p class="h">Orders this month</p><p class="v">${os.length}</p></div><div class="c f"><p class="h">Items running low</p><p class="v">${low}</p></div></div>
  <div class="r"><div class="c" style="flex:2;min-width:15rem"><h2>Profit this week</h2><div class="bars">${dp.map((x,i)=>`<div><i style="height:${Math.max(3,Math.abs(x)/mx*100)}%;${x<0?'background:#C0392B':''}"></i><span class="h">${'SMTWTFS'[new Date(days[i]).getUTCDay()]}</span></div>`).join('')}</div></div>
  <div class="c f"><h2>Best sellers</h2>${top.length?top.map(t=>`<div class="l"><span>${esc(t[0])}</span><b>${peso(t[1])}</b></div>`).join(''):'<p class="s" style="margin-top:.5rem">Import your first orders to see your best sellers.</p>'}</div></div>
  <button class="b" style="align-self:flex-start" onclick="go('orders')">Import today's orders</button>`};
function parseCSV(t){const rows=[];let r=[],c='',q=0;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x=='"'){if(t[i+1]=='"'){c+='"';i++}else q=0}else c+=x}else if(x=='"')q=1;else if(x==','){r.push(c);c=''}else if(x=='\n'||x=='\r'){if(x=='\r'&&t[i+1]=='\n')i++;r.push(c);c='';if(r.some(v=>v.trim()))rows.push(r);r=[]}else c+=x}r.push(c);if(r.some(v=>v.trim()))rows.push(r);return rows}
function addOrder(o){S.orders.push(o);let p=prod(o.product);if(!p){p={name:o.product,cost:0,stock:0,low:10};S.products.push(p)}if(!o.ret)p.stock=Math.max(0,p.stock-o.qty)}
window.importCSV=inp=>{const f=inp.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{
  const rows=parseCSV(String(rd.result).replace(/^\uFEFF/,'')),h=rows[0].map(x=>x.toLowerCase());
  const ix=re=>h.findIndex(x=>re.test(x)),ip=ix(/product|item/),iq=ix(/qty|quantity/),is=ix(/total|sale|amount|price/),ifee=ix(/fee|commission/),id=ix(/date|time/),ir=ix(/return|refund|cancel/);
  if(ip<0||is<0){msg('We could not find the Product and Price columns. Export your report as CSV, or use "Add one order" below.');return}
  let n=0;rows.slice(1).forEach(r=>{const name=(r[ip]||'').trim();if(!name)return;
    const rt=ir>=0&&/return|refund|cancel|yes|true/i.test(r[ir]||'')&&!/^(no|false|0|)$/i.test((r[ir]||'').trim());
    addOrder({date:(id>=0&&/^\d{4}-\d{2}-\d{2}/.test(r[id]||''))?r[id].slice(0,10):today(),plat,product:name,qty:Math.max(1,iq>=0?num(r[iq]):1),sale:num(r[is]),fees:ifee>=0?num(r[ifee]):0,ret:rt});n++});
  save();msg(`Added ${n} orders from ${plat}. Next, enter your item costs in Products.`)};rd.readAsText(f)};
window.addOne=()=>{const p=$('#op').value.trim();if(!p)return msg('Type the item name first.');addOrder({date:today(),plat,product:p,qty:Math.max(1,num($('#oq').value)),sale:num($('#os').value),fees:num($('#of').value),ret:false});save();msg('Order added.')};
window.delOrder=i=>{S.orders.splice(i,1);save();draw()};
window.setPlat=p=>{plat=p;draw()};
V.orders=()=>`<div><h1>Add your orders</h1><p class="s">Pick where your sales came from, then choose the file.</p></div>
  <div class="r">${['Shopee','Lazada','TikTok Shop'].map(p=>`<button class="ch ${p==plat?'on':''}" onclick="setPlat('${p}')">${p}</button>`).join('')}</div>
  <label class="c drop"><b>Tap here to choose your sales file</b><p class="s">CSV report from your seller center (needs Product and Price columns)</p><input type="file" accept=".csv,text/csv" onchange="importCSV(this)" hidden></label>
  <div class="c"><h2>Add one order</h2><div class="r" style="margin-top:.6rem"><input id="op" type="text" placeholder="Item name" list="pl" aria-label="Item name"><datalist id="pl">${S.products.map(p=>`<option value="${esc(p.name)}">`).join('')}</datalist><input id="oq" type="number" value="1" style="width:5rem" aria-label="Quantity"><input id="os" type="number" placeholder="Sold for ₱" aria-label="Sold for"><input id="of" type="number" placeholder="Fees ₱" aria-label="Fees"><button class="b" onclick="addOne()">Add order</button></div></div>
  <div class="c"><h2>Latest orders</h2><div class="tw"><table><tr><th>Date</th><th>Item</th><th>Qty</th><th>Sold</th><th>Fees</th><th>You earn</th><th></th></tr>${S.orders.map((o,i)=>[o,i]).slice(-8).reverse().map(([o,i])=>`<tr><td>${o.date}</td><td>${esc(o.product)}</td><td>${o.qty}</td><td>${peso(o.sale)}</td><td>${peso(o.fees)}</td><td><b>${peso(prof(o))}</b></td><td><button class="ch" onclick="delOrder(${i})" aria-label="Delete order">Delete</button></td></tr>`).join('')||'<tr><td colspan="7" class="s">No orders yet.</td></tr>'}</table></div></div>`;
window.setCost=(i,v)=>{S.products[i].cost=num(v);save();draw()};
window.addProd=()=>{const n=$('#pn').value.trim();if(!n||prod(n))return msg('Type a new item name.');S.products.push({name:n,cost:num($('#pc').value),stock:num($('#ps').value),low:10});save();msg('Item added.')};
V.products=()=>{const rows=S.products.map((p,i)=>{const os=S.orders.filter(o=>o.product==p.name&&!o.ret),q=os.reduce((a,o)=>a+o.qty,0),sale=os.reduce((a,o)=>a+o.sale,0),fee=os.reduce((a,o)=>a+o.fees,0),each=q?(sale-fee)/q-p.cost:0,pr=q?sale/q:0,m=pr?each/pr:0;
  const k=!q?'<span class="k w">No sales yet</span>':m>=.2?'<span class="k">Keep pushing</span>':each>0?'<span class="k w">Check your price</span>':'<span class="k x">Losing money</span>';
  return `<tr><td>${esc(p.name)}</td><td>${q}</td><td><input type="number" value="${p.cost}" onchange="setCost(${i},this.value)" aria-label="Cost of ${esc(p.name)}"></td><td><b>${q?peso(each):'-'}</b></td><td>${k}</td></tr>`}).join('');
  return `<div><h1>What earns you the most</h1><p class="s">Enter what each item costs you. We work out the real profit per piece.</p></div><div class="c"><div class="tw"><table><tr><th>Item</th><th>Sold</th><th>Your cost ₱</th><th>Profit each</th><th>Advice</th></tr>${rows||'<tr><td colspan="5" class="s">No items yet. Import orders or add an item.</td></tr>'}</table></div></div>
  <div class="c"><h2>Add an item</h2><div class="r" style="margin-top:.6rem"><input id="pn" type="text" placeholder="Item name" aria-label="Item name"><input id="pc" type="number" placeholder="Your cost ₱" aria-label="Cost"><input id="ps" type="number" placeholder="In stock" aria-label="Stock"><button class="b" onclick="addProd()">Add item</button></div></div>`};
window.addStock=(i,n)=>{S.products[i].stock=Math.max(0,S.products[i].stock+n);save();draw()};
V.stock=()=>`<div><h1>Your stock</h1><p class="s">Red means order more today.</p></div><div class="grid">${S.products.map((p,i)=>{const r=p.stock<=Math.floor(p.low/3),w=p.stock<=p.low,pc=Math.min(100,p.stock/(p.low*3)*100);return `<div class="c"><b>${esc(p.name)}</b><p class="v" style="font-size:1.5rem">${p.stock} left</p><div class="bar"><i style="width:${pc}%;background:${r?'#C0392B':w?'#E8A33D':'#0E7C66'}"></i></div><span class="k ${r?'x':w?'w':''}">${r?'Almost out':w?'Running low':'Good'}</span><div class="r" style="margin-top:.7rem"><button class="ch" onclick="addStock(${i},10)">Add 10</button><button class="ch" onclick="addStock(${i},-1)">Minus 1</button></div></div>`}).join('')||'<div class="c">No items yet. Add them under Products.</div>'}</div>`;
window.setMonth=m=>{month=m;draw()};
window.shareText=(t,title)=>{if(navigator.share)navigator.share({title,text:t}).catch(()=>{});else if(navigator.clipboard){navigator.clipboard.writeText(t);msg('Copied. Paste it into Messenger, Viber or email.')}};
const rep=()=>{const os=S.orders.filter(inM),g=os.filter(o=>!o.ret),sale=g.reduce((a,o)=>a+o.sale,0),fees=os.reduce((a,o)=>a+o.fees,0),cost=g.reduce((a,o)=>a+((prod(o.product)||{cost:0}).cost)*o.qty,0),ret=os.filter(o=>o.ret).length;return{sale,fees,cost,ret,net:os.reduce((a,o)=>a+prof(o),0)}};
window.shareRep=()=>{const r=rep();shareText(`${S.shop} report for ${month}\nSales: ${peso(r.sale)}\nFees and shipping: ${peso(-r.fees)}\nItem cost: ${peso(-r.cost)}\nReturned orders: ${r.ret}\nReal profit: ${peso(r.net)}`,'Monthly report')};
V.reports=()=>{const r=rep(),ms=[...new Set([month,...S.orders.map(o=>o.date.slice(0,7))])].sort().reverse();return `<div><h1>Monthly report</h1><select onchange="setMonth(this.value)" aria-label="Month">${ms.map(m=>`<option ${m==month?'selected':''}>${m}</option>`).join('')}</select></div>
  <div class="c"><div class="l"><span>Total sales</span><b>${peso(r.sale)}</b></div><div class="l"><span>Platform fees, vouchers and shipping</span><span>${peso(-r.fees)}</span></div><div class="l"><span>Cost of items sold</span><span>${peso(-r.cost)}</span></div><div class="l"><span>Returned orders</span><span>${r.ret}</span></div><div class="l" style="border:0;font-size:1.25rem"><b>Your real profit</b><b style="color:${r.net<0?'#8A2418':'#0B5B3E'}">${peso(r.net)}</b></div></div>
  <div class="r"><button class="b" onclick="shareRep()">Share this report</button></div><p class="s">For your records. Not tax advice; ask your accountant about BIR requirements.</p>`};
window.copy=t=>{if(navigator.clipboard)navigator.clipboard.writeText(t);msg('Copied.')};
const payBox=()=>`<div class="r"><div class="c f"><h2>GCash</h2><p class="v" style="font-size:1.4rem">${C.gcash.num}</p><p class="s">${esc(C.gcash.name)}</p><button class="ch" onclick="copy('${C.gcash.num}')">Copy number</button></div><div class="c f"><h2>BPI savings</h2><p class="v" style="font-size:1.4rem">${C.bpi.acct}</p><p class="s">${esc(C.bpi.name)}</p><button class="ch" onclick="copy('${C.bpi.acct}')">Copy number</button></div></div>`;
window.reqAct=k=>{const pl=C.plans.find(p=>p.k==k),ref=$('#ref').value.trim();if(!ref)return msg('Type your payment reference number first.');shareText(`TindaTrack activation request\nShop: ${S.shop}\nDevice ID: ${S.id}\nPlan: ${pl.label} (${peso(pl.price)})\nPayment reference: ${ref}`,'Activation request')};
window.activate=()=>{const c=$('#code').value.trim().toUpperCase(),m=c.match(/^(\d+)-([0-9A-Z]{6})$/);if(m&&hash(S.id+m[1]+C.secret)==m[2]){S.until=Math.max(Date.now(),S.until)+Number(m[1])*864e5;save();msg(`Activated. ${daysLeft()} days left. Thank you!`)}else msg('That code did not work. Check it and try again.')};
V.plans=()=>`<div><h1>Pick a plan</h1><p class="s">${hasAccess()?daysLeft()+' days left on your plan.':'Your free trial has ended. Choose a plan to keep going. Your data is safe.'}</p></div>
  <div class="r">${C.plans.map(p=>`<div class="c f"><h2>${p.label}</h2><p class="v">${peso(p.price)}</p><p class="s">${p.note}</p></div>`).join('')}</div>
  <div class="c"><h2>1. Pay by GCash or BPI</h2><p class="s" style="margin:.3rem 0 .8rem">Send the amount of your plan to either account.</p>${payBox()}</div>
  <div class="c"><h2>2. Send us your reference number</h2><div class="r" style="margin-top:.6rem"><input id="ref" type="text" placeholder="Payment reference no." aria-label="Payment reference number">${C.plans.map(p=>`<button class="b o" onclick="reqAct('${p.k}')">Request ${p.label}</button>`).join('')}</div><p class="h" style="margin-top:.5rem">Your Device ID: <b>${S.id}</b></p></div>
  <div class="c"><h2>3. Enter your activation code</h2><div class="r" style="margin-top:.6rem"><input id="code" type="text" placeholder="e.g. 30-ABC123" aria-label="Activation code"><button class="b" onclick="activate()">Activate</button></div></div>`;
window.setSize=s=>{S.size=s;save();draw()};
window.setShop=v=>{S.shop=v.trim()||S.shop;save()};
window.wipe=()=>{if(confirm('Delete all orders and items on this tablet? This cannot be undone.')){S.orders=[];S.products=[];save();msg('All data cleared.')}};
V.settings=()=>`<div><h1>Settings</h1><p class="s">Make the app comfortable for you.</p></div>
  <div class="c"><div class="l"><span>Shop name</span><input type="text" value="${esc(S.shop)}" onchange="setShop(this.value)" aria-label="Shop name"></div><div class="l"><span>Text size</span><span class="r"><button class="ch ${S.size=='s'?'on':''}" onclick="setSize('s')">A</button><button class="ch ${S.size=='m'?'on':''}" onclick="setSize('m')">A+</button><button class="ch ${S.size=='l'?'on':''}" onclick="setSize('l')">A++</button></span></div><div class="l"><span>Device ID</span><b>${S.id}</b></div><div class="l" style="border:0"><span>Clear all data</span><button class="b d" onclick="wipe()">Clear data</button></div></div>
  <div class="c gift"><h2>Support the developer (optional)</h2><p class="s" style="margin:.3rem 0 .8rem">TindaTrack is made by a student. Any amount helps with school costs. Thank you!</p>${payBox()}</div>
  <p class="h">TindaTrack by Aureon PH</p>`;
draw();
