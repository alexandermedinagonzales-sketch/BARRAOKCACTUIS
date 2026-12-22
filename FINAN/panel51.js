/* Cactus Moda 5.1 — bolsas manuales, independientes de las ventas. */
const manualRows51=()=>Array.isArray(db.manualBags51)?db.manualBags51:[];
const manual51=s=>s.manualBag51===true;
const garmentCount51=rows=>rows.reduce((n,s)=>n+(manual51(s)?s.quantity:1),0);
const manualCount51=rows=>garmentCount51(rows.filter(manual51));
const bagCount51=rows=>rows.filter(manual51).reduce((n,s)=>n+s.bags,0)+new Set(rows.filter(s=>!manual51(s)).map(s=>JSON.stringify([key(s.client),s.shelf||'']))).size;
const estimatedBags51=rows=>rows.some(s=>!manual51(s));
function shippingGroups51(){
  const m=new Map(shippingGroups().map(g=>[g.key,g]));
  for(const s of manualRows51()){
    const k=key(s.client);if(!m.has(k))m.set(k,{key:k,name:s.client,phone:s.phone||'',sales:[]});
    m.get(k).sales.push(s);
  }
  return [...m.values()];
}
// El directorio conserva el nombre aunque se envíe, edite o elimine la bolsa.
function registeredManualClients52(d=db){
  const names=new Map();
  for(const name of [...(Array.isArray(d.manualClients52)?d.manualClients52:[]),...(Array.isArray(d.manualBags51)?d.manualBags51.map(s=>s.client):[])]){
    if(typeof name==='string'&&name.trim()&&!names.has(key(name)))names.set(key(name),name.trim());
  }
  return [...names.values()];
}
function directoryGroups52(){
  const groups=new Map(shippingGroups51().map(g=>[g.key,g]));
  for(const name of registeredManualClients52()){
    const k=key(name);
    if(!groups.has(k))groups.set(k,{key:k,name,phone:'',sales:[]});
  }
  return [...groups.values()];
}
function shippingBreakdown51(rows){
  if(!rows.some(manual51))return '';
  return '<div class="bagSummary51"><b>'+manualCount51(rows)+' prendas manuales · '+rows.filter(s=>!manual51(s)).length+' de ventas</b><small>'+ (estimatedBags51(rows)?'Bolsas estimadas: ':'Bolsas: ')+bagCount51(rows)+' · '+esc([...new Set(rows.map(s=>s.shelf).filter(Boolean))].map(x=>'Estante '+x).join(', ')||'Sin ubicación')+'</small></div>';
}
let warehouseQuery51='', warehouseOld51=false;
const shelfItems51=x=>shelfRows48(x).concat(manualRows51().filter(s=>s.shelf===x&&pending(s)));
function searchWarehouse51(){const q=$('warehouseSearch51');warehouseQuery51=q.value;const at=q.selectionStart;render();$('warehouseSearch51')?.focus();$('warehouseSearch51')?.setSelectionRange(at,at)}
function matchesWarehouse51(s){return (!warehouseOld51||(manual51(s)&&s.kind==='antiguo'))&&key([s.client,s.code,s.reference,s.notes].join(' ')).includes(key(warehouseQuery51))}
function manualCard51(s){
  const i=manualRows51().indexOf(s);
  return `<div class="manualBag51"><span class="manualBadge51">${s.kind==='antiguo'?'Fardo antiguo':'Fardo actual · manual'}</span><b>${s.quantity} prendas · ${s.bags} bolsa(s)</b><small>${esc(s.reference||'Sin referencia')} · ${esc(state(s))}</small>${s.notes?`<p>${esc(s.notes)}</p>`:''}<div class="actions"><button class="alt" onclick="openBag51(${i})">Editar / mover</button><button class="danger" onclick="deleteBag51(${i})">Eliminar</button></div></div>`
}
const warehouseViewBase51=shelfView48;
shelfView48=function(){
  const a=shelves(),all=a.flatMap(shelfItems51),shown=all.filter(matchesWarehouse51),selected=a.includes(shelfSelected48);
  const toolbar=`<div class="warehouseTools51"><button type="button" onclick="openBag51()">＋ Agregar bolsa manualmente</button><input id="warehouseSearch51" placeholder="Buscar clienta, código o fardo" aria-label="Buscar en almacén" value="${esc(warehouseQuery51)}" oninput="searchWarehouse51()"><label class="oldFilter51"><input type="checkbox" ${warehouseOld51?'checked':''} onchange="warehouseOld51=this.checked;render()"> Solo fardos antiguos</label></div>`;
  if(selected){
    let x=shelfSelected48,i=a.indexOf(x),rows=shelfItems51(x),m=new Map();
    rows.filter(matchesWarehouse51).forEach(s=>{let k=key(s.client);if(!m.has(k))m.set(k,[]);m.get(k).push(s)});
    return `<section class="warehouse48"><button class="alt" onclick="shelfSelected48=null;render()">← Volver a estantes</button><div class="shelfHero48"><h2>Estante ${esc(x)}</h2>${garmentCount51(rows)} prendas · ${people48(rows)} clientas · ${rows.filter(manual51).reduce((n,s)=>n+s.bags,0)} bolsas manuales</div>${toolbar}<h3>Clientas con prendas guardadas</h3>${[...m.values()].map(ss=>{let d=ss.map(shelfDate48).sort()[0],age=age48(d),normal=ss.filter(s=>!manual51(s));return `<article class="shelfPerson48"><h3>${esc(ss[0].client)}</h3><b>${garmentCount51(ss)} prendas almacenadas</b><div class="date48 ${age>=15?'old48':''}">▣ Guardado desde <b>${esc(d)}</b><br>◷ ${age} días almacenadas</div>${normal.length?`<details><summary>Ver las ${normal.length} prendas registradas</summary>${normal.map(s=>`<div class="item"><b>${esc(s.code)}</b><br>${esc(state(s))} · Desde ${esc(shelfDate48(s))}</div>`).join('')}</details>`:''}${ss.filter(manual51).map(manualCard51).join('')}</article>`}).join('')||'<p>No hay prendas para mostrar.</p>'}<div class="actions"><button class="alt" onclick="renameShelf(${i})">Renombrar</button><button class="danger" onclick="removeShelf(${i})">Eliminar</button></div></section>`
  }
  return `<section class="warehouse48"><div class="brand48"><img src="icon-192.png" alt=""> Cactus Modas</div><div class="warehouseHead48"><img src="shelf0.png" alt=""><div><h2>Almacén de Prendas</h2><small>Organiza y controla las prendas por estante</small></div></div><form class="shelfForm48" onsubmit="addShelf(event)"><input id="newShelf" required placeholder="Nuevo estante (ej. A1)"><button>＋ Agregar estante</button></form>${toolbar}<div class="stats48">${[['▣','Total estantes',a.length],['♧','Prendas guardadas',garmentCount51(all)],['♙','Clientas',people48(all)]].map(([icon,label,n])=>`<div><span>${icon}</span><small>${label}</small><strong>${n}</strong></div>`).join('')}</div><div class="shelfGrid48">${a.map((x,i)=>{let r=shown.filter(s=>s.shelf===x);if((warehouseQuery51||warehouseOld51)&&!r.length)return '';return `<button class="shelfCard48" onclick="shelfSelected48=shelves()[${i}];render();window.scrollTo(0,0)"><div class="shelfPic48"><img src="shelf${i%4}.png" alt="Estante"><span>${garmentCount51(r)}</span></div><h3>Estante ${esc(x)}</h3><div class="shelfCounts48">▣ ${garmentCount51(r)} prendas · ♙ ${people48(r)} clientas<br>${r.filter(manual51).reduce((n,s)=>n+s.bags,0)} bolsas manuales</div><div class="shelfLink48">Ver detalle ›</div></button>`}).join('')||'<p>No hay estantes que coincidan.</p>'}</div><p class="tip48">Toca un estante para consultar las prendas y bolsas guardadas.</p></section>`
};
function openBag51(i){
  const old=Number.isInteger(i)?manualRows51()[i]:null;if(Number.isInteger(i)&&(!old||!pending(old)))return;
  if(!shelves().length)return alert('Agrega primero un estante.');
  $('bagDialog51')?.remove();
  const d=document.createElement('dialog');d.id='bagDialog51';d.className='bagDialog51';
  const names=directoryGroups52().map(g=>g.name).sort((a,b)=>a.localeCompare(b,'es'));
  d.innerHTML=`<h2>${old?'Editar bolsa manual':'Agregar bolsa manual'}</h2><p class="muted">Guarda también a la clienta para futuras ventas y envíos. No genera ventas, pagos ni deudas.</p><form><label>Clienta</label><input id="bagClient51" list="bagNames51" required maxlength="120" value="${esc(old?.client||'')}" placeholder="Busca o escribe el nombre"><datalist id="bagNames51">${names.map(n=>`<option value="${esc(n)}"></option>`).join('')}</datalist><label>Tipo de fardo</label><select id="bagKind51"><option value="antiguo" ${old?.kind!=='actual'?'selected':''}>Fardo antiguo (no registrado)</option><option value="actual" ${old?.kind==='actual'?'selected':''}>Fardo actual (sin venta registrada)</option></select><label>Referencia del fardo (opcional)</label><input id="bagRef51" maxlength="120" value="${esc(old?.reference||'')}" placeholder="Ej. Fardo de octubre"><div class="bagGrid51"><div><label>Cantidad de bolsas</label><input id="bagNum51" type="number" min="1" max="100000" step="1" required value="${old?.bags||1}"></div><div><label>Cantidad total de prendas</label><input id="bagQty51" type="number" min="1" max="100000" step="1" required value="${old?.quantity||1}"></div></div><label>Ubicación</label><select id="bagShelf51" required>${shelves().map(x=>`<option value="${esc(x)}" ${x===(old?.shelf||shelfSelected48)?'selected':''}>Estante ${esc(x)}</option>`).join('')}</select><label>Estado de envío</label><select id="bagState51">${shStates50.slice(0,3).map(st=>`<option ${st===(old?.delivery||'Acumular')?'selected':''}>${st}</option>`).join('')}</select><label>Observaciones (opcional)</label><textarea id="bagNotes51" maxlength="500" rows="2">${esc(old?.notes||'')}</textarea><div class="actions"><button type="button" class="alt" data-cancel>Cancelar</button><button type="submit">Guardar bolsa</button></div></form>`;
  document.body.append(d);d.querySelector('[data-cancel]').onclick=()=>d.close();d.addEventListener('close',()=>d.remove());d.querySelector('form').onsubmit=e=>{e.preventDefault();
    let client=val('bagClient51').trim(),quantity=Number(val('bagQty51')),bags=Number(val('bagNum51')),shelf=val('bagShelf51'),delivery=val('bagState51');
    if(!client||!Number.isSafeInteger(quantity)||quantity<1||quantity>100000||!Number.isSafeInteger(bags)||bags<1||bags>quantity||!shelves().includes(shelf))return alert('Revisa la clienta, ubicación y cantidades. Debe haber al menos una prenda por bolsa.');
    const match=directoryGroups52().find(g=>g.key===key(client));if(match)client=match.name;
    if(delivery==='Cliente con datos'&&!completeProfile50(profileFor(key(client))))return alert('Registra primero los datos completos en Shalom o elige Envío pendiente.');
    if(old&&(!manualRows51().includes(old)||!pending(old)))return alert('La bolsa cambió. Abre nuevamente el registro.');
    const before=db.manualBags51, beforeClients=db.manualClients52, known=registeredManualClients52(), next={...old,code:old?.code||'manual51-'+makeId50(),manualBag51:true,client,quantity,bags,shelf,delivery,kind:val('bagKind51'),reference:val('bagRef51').trim(),notes:val('bagNotes51').trim(),price:0,paid:0,cost:0,date:old?.date||today(),shelfSince:old?.shelf===shelf?old.shelfSince:today()};
    db.manualBags51=old?manualRows51().map(s=>s===old?next:s):manualRows51().concat(next);
    db.manualClients52=registeredManualClients52({manualClients52:known,manualBags51:db.manualBags51});
    if(!save()){db.manualBags51=before;db.manualClients52=beforeClients;return}clearPrint50(true);d.close();shelfSelected48=shelf;warehouseQuery51='';warehouseOld51=false;render();celebrate('Bolsa guardada',quantity+' prendas · Estante '+shelf,'check');
  };d.showModal();
}
function deleteBag51(i){
  const s=manualRows51()[i];if(!s||!pending(s)||!confirm('¿Eliminar la bolsa manual de '+s.client+' ('+s.quantity+' prendas)? No se modificarán sus ventas.'))return;
  const before=db.manualBags51,beforeClients=db.manualClients52;db.manualClients52=registeredManualClients52();db.manualBags51=before.filter(x=>x!==s);if(!save()){db.manualBags51=before;db.manualClients52=beforeClients;return}clearPrint50(true);render();
}
// Las operaciones de estantes incluyen las bolsas sin tocar las transacciones.
renameShelf=function(i){
  let a=[...shelves()],old=a[i],x=prompt('Nuevo nombre',old);if(!old||!x)return;x=x.trim().toUpperCase();if(!x||a.includes(x))return;
  const before=db.shelves, rows=db.sales.concat(manualRows51()).filter(s=>s.shelf===old), dates=rows.map(s=>s.shelfSince),snapshot=shelfSnapshot48;
  a[i]=x;db.shelves=a;rows.forEach(s=>s.shelf=x);
  // Un cambio de nombre no equivale a mover físicamente un paquete.
  shelfSnapshot48=new Map(db.sales.map(s=>[s.code,s.shelf]));
  if(!save()){db.shelves=before;rows.forEach((s,j)=>{s.shelf=old;s.shelfSince=dates[j]});shelfSnapshot48=snapshot;return}
  if(shelfSelected48===old)shelfSelected48=x;render();
};
removeShelf=function(i){
  let a=[...shelves()],x=a[i];if(!x)return;if(shelfItems51(x).length)return alert('Mueve las prendas y bolsas pendientes primero.');
  if(!confirm('Eliminar estante '+x+'?'))return;const before=db.shelves;a.splice(i,1);db.shelves=a;if(!save()){db.shelves=before;return}shelfSelected48=null;render();
};
const goBase51=go;go=function(p){warehouseQuery51='';warehouseOld51=false;goBase51(p)};
const validateBase51=validateRestore50;
validateRestore50=function(d){
  validateBase51(d);if(d.manualClients52!==undefined&&(!Array.isArray(d.manualClients52)||!d.manualClients52.every(n=>typeof n==='string'&&n.trim())))throw Error('Directorio de clientas manuales inválido.');if(d.manualBags51===undefined)return;
  const codes=new Set(d.sales.map(s=>s.code));
  const valid=Array.isArray(d.manualBags51)&&d.manualBags51.every(s=>{
    if(!s||!manual51(s)||typeof s.code!=='string'||codes.has(s.code)||typeof s.client!=='string'||!s.client.trim()||!Number.isSafeInteger(s.quantity)||s.quantity<1||s.quantity>100000||!Number.isSafeInteger(s.bags)||s.bags<1||s.bags>s.quantity||!['antiguo','actual'].includes(s.kind)||!shStates50.includes(s.delivery)||typeof s.shelf!=='string'||(pending(s)&&!(d.shelves||['A','B','C','D']).includes(s.shelf))||s.price!==0||s.cost!==0||s.paid!==0)return false;codes.add(s.code);return true;
  });if(!valid)throw Error('Registro de bolsas manuales inválido.');
};
