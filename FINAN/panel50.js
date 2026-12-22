/* Cactus Moda 5.0 — fichas de prendas y estados Shalom.
   Los códigos, ventas y la clave cactus_v1 siguen siendo los de 4.9. */
'use strict';
const scanModes50=['consult','sale'];
let mode50='consult', code50='', photoEdit50=null, photoVersion50=0, photoBusy50=false;
const records50=()=>Array.isArray(db.prendas50)?db.prendas50:[];
const garment50=c=>records50().find(p=>p.code===c);
const makeId50=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const validPhoto50=data=>typeof data==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data)&&data.length<=1500000;
let photoDBPromise50=null;
function photoDB50(){
  if(!photoDBPromise50)photoDBPromise50=new Promise((resolve,reject)=>{
    if(!globalThis.indexedDB)return reject(Error('Este navegador no admite almacenamiento de fotos.'));
    const req=indexedDB.open('cactus-moda-fotos-v1',1);
    req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('photos'))req.result.createObjectStore('photos')};
    req.onsuccess=()=>{let conn=req.result;conn.onversionchange=()=>{conn.close();photoDBPromise50=null};resolve(conn)};
    req.onerror=()=>reject(req.error||Error('No se pudo abrir el almacén de fotos.'));
    req.onblocked=()=>reject(Error('Cierra otras pestañas de Cactus Moda para continuar.'));
  }).catch(e=>{photoDBPromise50=null;throw e});
  return photoDBPromise50;
}
async function photoOp50(op,id,data){
  const conn=await photoDB50();
  return new Promise((resolve,reject)=>{
    let tx=conn.transaction('photos',op==='get'?'readonly':'readwrite'), st=tx.objectStore('photos'), req=op==='get'?st.get(id):op==='put'?st.put(data,id):st.delete(id);
    let value;req.onsuccess=()=>{value=req.result};
    tx.oncomplete=()=>resolve(value);
    tx.onabort=tx.onerror=()=>reject(tx.error||req.error||Error('No se pudo guardar o leer la foto.'));
  });
}
function dropPhoto50(id){if(id)photoOp50('delete',id).catch(()=>{})}
async function compressPhoto50(file){
  if(!file||!file.size)throw Error('Selecciona una imagen.');
  if(file.size>35*1024*1024)throw Error('La imagen es demasiado grande (máximo 35 MB).');
  const url=URL.createObjectURL(file), img=new Image();
  try{
    await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('No se pudo abrir la foto. Usa JPG, PNG o una imagen compatible con tu navegador.'));img.src=url});
    if(!img.naturalWidth||!img.naturalHeight)throw Error('Imagen inválida');
    const scale=Math.min(1,1100/Math.max(img.naturalWidth,img.naturalHeight)),canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
    let data=canvas.toDataURL('image/jpeg',.78);
    if(data.length>850000)data=canvas.toDataURL('image/jpeg',.53);
    if(!validPhoto50(data))throw Error('No se pudo comprimir la foto. Elige una imagen de menor tamaño.');
    return data;
  }finally{URL.revokeObjectURL(url)}
}
function paintPhoto50(el,data,placeholder='Sin fotografía'){
  if(!el)return;el.replaceChildren();
  if(validPhoto50(data)){let img=document.createElement('img');img.alt='Fotografía de la prenda';img.src=data;el.append(img)}
  else el.textContent=placeholder;
}
async function loadPhoto50(el,id){
  if(!el)return;const version=photoVersion50;
  if(!id){paintPhoto50(el,null);return}
  try{const data=await photoOp50('get',id);if(el.isConnected&&version===photoVersion50)paintPhoto50(el,data,'Foto no disponible')}
  catch(_){if(el.isConnected&&version===photoVersion50)paintPhoto50(el,null,'Foto no disponible')}
}
function scanPage50(){return `<section><h2>Escanear / vender</h2><div class="mode50"><button type="button" id="consult50" aria-pressed="${mode50==='consult'}" onclick="setMode50('consult')">Consultar prenda</button><button type="button" id="sale50" aria-pressed="${mode50==='sale'}" onclick="setMode50('sale')">Registrar venta</button></div><div class="scan50"><button type="button" onclick="camera()">▥ Escanear código de barras</button><p id="status" class="muted">También puedes escribir el código de la etiqueta.</p><video id="video" playsinline muted hidden></video></div><label for="code">Código de prenda</label><input id="code" autocapitalize="characters" autocomplete="off" placeholder="Código de etiqueta" onkeydown="if(event.key==='Enter'){event.preventDefault();lookup()}"><button type="button" onclick="lookup()">Buscar prenda</button><div id="result"></div></section>`}
function setMode50(m,run=true){
  if(!scanModes50.includes(m))return;
  if(photoBusy50)return alert('Espera a que termine de guardarse la ficha.');
  stop();if($('video'))$('video').hidden=true;
  photoVersion50++;photoEdit50=null;mode50=m;
  $('consult50')?.setAttribute('aria-pressed',String(m==='consult'));
  $('sale50')?.setAttribute('aria-pressed',String(m==='sale'));
  if(run&&$('code')?.value.trim())lookup();
}
const lookupBase50=lookup;
lookup=function(){
  if(photoBusy50)return;
  if(!$('code')||!$('result'))return;
  stop();if($('video'))$('video').hidden=true;
  const code=val('code').toUpperCase(), l=lotOf(code);
  code50=code;photoVersion50++;photoEdit50=null;
  if(!l){$('result').innerHTML='<p class="note50">Prenda no encontrada. Verifica el código de la etiqueta.</p>';return}
  // Las prendas vendidas siguen teniendo ficha consultable.
  if(mode50==='consult'||sold(code)){showGarment50(code);return}
  lookupBase50();
  let p=garment50(code), price=$('price'), delivery=$('delivery');
  if(delivery){for(let st of ['Envío pendiente','Cliente con datos','Envío solicitado','Preparado'])if(![...delivery.options].some(x=>x.value===st))delivery.add(new Option(st,st));}
  if(p&&price&&Number.isFinite(p.price)){price.value=p.price;price.dispatchEvent(new Event('input'))}
  if($('result').querySelector('form')){
    let note=document.createElement('div');note.className='note50';
    note.innerHTML=p?`<b>${esc(p.name||l.name)}</b> · Talla ${esc(p.size||'Sin registrar')}${p.color?' · '+esc(p.color):''}<br>Precio sugerido: ${money(p.price)}`:'Todavía no hay detalles registrados para esta prenda.';
    const open=document.createElement('button');open.type='button';open.className='alt';open.textContent='Consultar / editar ficha';open.onclick=()=>setMode50('consult');
    note.append(document.createElement('br'),open);$('result').prepend(note)
  }
};
function showGarment50(c){
  let l=lotOf(c),p=garment50(c),s=sold(c);if(!l||!$('result'))return;
  code50=c;
  if(!p){editGarment50(c);return}
  $('result').innerHTML=`<article class="garment50"><div class="detail50"><div class="photo50" id="photoView50">Cargando foto…</div><div><span class="badge50 ${s?'s50-1':'s50-3'}">${s?'Vendida':'Disponible en stock'}</span><h3>${esc(p.name||l.name)}</h3><small class="muted">Código: ${esc(c)}</small><strong class="price50">${money(p.price)}</strong><small>Precio sugerido</small><dl><dt>Talla</dt><dd>${esc(p.size||'—')}</dd><dt>Color</dt><dd>${esc(p.color||'—')}</dd><dt>Fardo</dt><dd>${esc(l.name)}</dd></dl></div></div>${p.description?`<p>${esc(p.description)}</p>`:''}<p class="muted">Costo de la prenda: ${money(l.unit)}${s?' · Precio de venta: '+money(s.price):''}</p><div class="actions"><button type="button" class="alt" id="editGarment50">✎ Editar detalles</button>${s?'':'<button type="button" id="sellGarment50">Registrar venta</button>'}</div></article>`;
  $('editGarment50').onclick=()=>editGarment50(c);
  if($('sellGarment50'))$('sellGarment50').onclick=()=>setMode50('sale');
  loadPhoto50($('photoView50'),p.photoId);
}
function editGarment50(c){
  if(photoBusy50)return;
  let l=lotOf(c),p=garment50(c),s=sold(c);if(!l||!$('result'))return;
  code50=c;photoVersion50++;photoEdit50={code:c,photoId:p?.photoId||'',newData:null,removed:false,loading:false};
  $('result').innerHTML=`<article class="garment50"><span class="badge50 ${s?'s50-1':'s50-3'}">${s?'Vendida':'Disponible'}</span><h3>${p?'Editar detalles':'Registrar detalles de prenda'}</h3><p class="muted">Código: ${esc(c)} · ${esc(l.name)} · Costo ${money(l.unit)}</p><form id="garmentForm50"><label for="gName50">Nombre de la prenda</label><input id="gName50" required maxlength="100" value="${esc(p?.name||l.name)}" placeholder="Ej. Vestido floral"><div class="formGrid50"><div><label for="gPrice50">Precio sugerido (S/)</label><input id="gPrice50" required type="number" min="0" max="999999" step="0.01" inputmode="decimal" value="${p?esc(p.price):''}" placeholder="0.00"></div><div><label for="gSize50">Talla</label><input id="gSize50" required maxlength="35" list="sizes50" value="${esc(p?.size||'')}" placeholder="Ej. M"><datalist id="sizes50"><option>XS</option><option>S</option><option>M</option><option>L</option><option>XL</option><option>XXL</option><option>Única</option></datalist></div></div><label for="gColor50">Color (opcional)</label><input id="gColor50" maxlength="70" value="${esc(p?.color||'')}"><label for="gDesc50">Descripción (opcional)</label><textarea id="gDesc50" maxlength="500" placeholder="Tela, estampado u otros detalles">${esc(p?.description||'')}</textarea><label>Fotografía (opcional)</label><div class="photo50 preview50" id="photoPreview50">Sin fotografía</div><div class="actions photoActions50"><label for="takePhoto50">📷 Tomar foto<input class="file50" id="takePhoto50" type="file" accept="image/*" capture="environment"></label><label for="pickPhoto50">Elegir de galería<input class="file50" id="pickPhoto50" type="file" accept="image/*"></label></div><button type="button" class="alt" id="removePhoto50">Quitar foto</button><p class="muted" id="photoStatus50" role="status">La foto se guarda localmente al guardar los detalles.</p><div class="actions"><button type="button" class="alt" id="cancelGarment50">Cancelar</button><button type="submit" id="saveGarment50">Guardar detalles</button></div></form></article>`;
  $('garmentForm50').onsubmit=ev=>saveGarment50(ev,c);
  $('takePhoto50').onchange=$('pickPhoto50').onchange=choosePhoto50;
  $('removePhoto50').onclick=()=>{if(photoBusy50)return;photoVersion50++;photoEdit50.loading=false;photoEdit50.newData=null;photoEdit50.removed=true;paintPhoto50($('photoPreview50'),null);$('photoStatus50').textContent='Se quitará la fotografía al guardar.';};
  $('cancelGarment50').onclick=()=>{if(photoBusy50)return;photoVersion50++;photoEdit50=null;if(p)showGarment50(c);else $('result').innerHTML='<p class="note50">Ficha aún sin registrar.</p><button type="button" id="addDetails50">Registrar detalles</button>',$('addDetails50').onclick=()=>editGarment50(c)};
  loadPhoto50($('photoPreview50'),p?.photoId);
}
async function choosePhoto50(ev){
  const file=ev.target.files?.[0], edit=photoEdit50;if(!file||!edit||photoBusy50)return;
  const version=++photoVersion50;edit.loading=true;$('photoStatus50').textContent='Preparando fotografía…';
  try{const data=await compressPhoto50(file);if(photoVersion50!==version||photoEdit50!==edit)return;
    edit.newData=data;edit.removed=false;paintPhoto50($('photoPreview50'),data);$('photoStatus50').textContent='Fotografía lista para guardar.';
  }catch(e){if(photoVersion50===version&&photoEdit50===edit)$('photoStatus50').textContent=e.message}
  finally{if(photoVersion50===version&&photoEdit50===edit)edit.loading=false;ev.target.value=''}
}
async function saveGarment50(ev,c){
  ev.preventDefault();const edit=photoEdit50;if(photoBusy50||!edit||edit.code!==c)return;
  if(edit.loading)return alert('Espera a que termine de prepararse la fotografía.');
  let l=lotOf(c);if(!l)return alert('La prenda ya no existe.');
  let price=Number(val('gPrice50')),name=val('gName50'),size=val('gSize50');
  if(!name||!size||!val('gPrice50')||!Number.isFinite(price)||price<0||price>999999)return alert('Completa el nombre, la talla y un precio válido.');
  const prev=garment50(c),next={code:c,name,price:Math.round(price*100)/100,size,color:val('gColor50'),description:val('gDesc50'),photoId:edit.removed?'':edit.photoId,updated:new Date().toISOString()};
  let fresh='';photoBusy50=true;$('saveGarment50').disabled=true;
  try{
    if(edit.newData){fresh=makeId50();await photoOp50('put',fresh,edit.newData);next.photoId=fresh}
    // Do not mutate if the user navigated away while the asynchronous file write ran.
    if(page!=='Escanear / vender'||photoEdit50!==edit||!lotOf(c))throw Error('La ficha cambió antes de guardar. Vuelve a intentarlo.');
    const before=db.prendas50;
    db.prendas50=[...records50().filter(x=>x.code!==c),next];
    if(!save()){db.prendas50=before;throw Error('No se guardaron los detalles.')}
    if(prev?.photoId&&prev.photoId!==next.photoId)dropPhoto50(prev.photoId);
    photoEdit50=null;photoVersion50++;showGarment50(c);celebrate('Detalles guardados',name,'check');
  }catch(e){if(fresh)dropPhoto50(fresh);alert(e.message||'No se pudo guardar la ficha.')}
  finally{photoBusy50=false;if($('saveGarment50'))$('saveGarment50').disabled=false;}
}
// Los fardos eliminados no dejan fichas huérfanas.
const deleteLotBase50=deleteLot;
deleteLot=function(i){let l=db.lots[i];if(!l)return;let codes=new Set(l.codes),old=db.prendas50;if(records50().some(p=>codes.has(p.code))&&!confirm('Este fardo contiene fichas con detalles y fotos. Si lo eliminas, también se quitarán esas fichas. ¿Continuar?'))return;deleteLotBase50(i);if(!db.lots.includes(l)&&Array.isArray(old)){
  let removed=old.filter(p=>codes.has(p.code));db.prendas50=old.filter(p=>!codes.has(p.code));
  if(save())removed.forEach(p=>dropPhoto50(p.photoId));else db.prendas50=old;
}};
const updateLotBase50=updateLot;
updateLot=function(ev,i){let l=db.lots[i],q=num('editQty');if(l&&Number.isInteger(q)&&q>0&&q<l.codes.length&&l.codes.slice(q).some(c=>garment50(c))){ev.preventDefault();return alert('No puedes quitar códigos que tienen una ficha registrada. Conserva esas prendas para no perder sus detalles.')}return updateLotBase50(ev,i)};
// El respaldo JSON incluye fotos; en uso normal quedan en IndexedDB, no en localStorage.
let backupBusy50=false;
backup=async function(){
  if(backupBusy50||photoBusy50)return alert('Espera a que termine la operación actual.');
  backupBusy50=true;
  try{
    const copy=JSON.parse(JSON.stringify(db)), photos=[];
    const ids=[...new Set((Array.isArray(copy.prendas50)?copy.prendas50:[]).map(x=>x.photoId).filter(Boolean))];
    for(const id of ids){const data=await photoOp50('get',id);if(!validPhoto50(data))throw Error('No se pudo recuperar una foto del respaldo. Revisa las fichas antes de exportar.');photos.push({id,data})}
    copy.photos50=photos;copy.version50=1;
    download('cactus-respaldo-5.2.json',JSON.stringify(copy),'application/json');
    celebrate('Respaldo listo','Incluye fichas y fotografías','check');
  }catch(e){alert(e.message||'No se pudo crear el respaldo.')}
  finally{backupBusy50=false}
};
function validateRestore50(d){
  if(!d||!Array.isArray(d.lots)||!Array.isArray(d.sales)||!Array.isArray(d.expenses)||!d.lots.every(l=>l&&Array.isArray(l.codes)&&l.codes.every(c=>typeof c==='string')&&Number.isFinite(l.unit)&&Number.isFinite(l.cost))||!d.sales.every(s=>s&&Number.isFinite(s.price)&&Number.isFinite(s.cost)&&Number.isFinite(s.paid)&&d.lots.some(l=>l.codes.includes(s.code))))throw Error('Copia inválida.');
  if(d.prendas50!==undefined&&!Array.isArray(d.prendas50))throw Error('Fichas inválidas.');
  if(d.photos50!==undefined&&!Array.isArray(d.photos50))throw Error('Fotos inválidas.');
  const list=d.prendas50||[],photos=d.photos50||[],ids=new Set(),codes=new Set();
  for(const p of photos){if(!p||typeof p.id!=='string'||ids.has(p.id)||!validPhoto50(p.data))throw Error('Fotografía inválida en el respaldo.');ids.add(p.id)}
  for(const p of list){if(!p||typeof p.code!=='string'||codes.has(p.code)||!d.lots.some(l=>l.codes.includes(p.code))||typeof p.name!=='string'||typeof p.size!=='string'||!Number.isFinite(p.price)||p.price<0||p.photoId&&!ids.has(p.photoId))throw Error('Ficha incompleta o foto faltante en el respaldo.');codes.add(p.code)}
}
restore=async function(ev){
  const file=ev.target.files?.[0];if(!file)return;if(backupBusy50||photoBusy50){ev.target.value='';return alert('Espera a que termine la operación actual.')}
  let added=[],old=db,original=JSON.stringify(db),committed=false;backupBusy50=true;
  try{
    let d=JSON.parse(await file.text());validateRestore50(d);
    if(!confirm('¿Reemplazar todos los registros, incluidas las fichas y fotos, con esta copia de seguridad?'))return;
    const map=new Map();
    for(const p of d.photos50||[]){let id=makeId50();await photoOp50('put',id,p.data);added.push(id);map.set(p.id,id)}
    for(const p of d.prendas50||[])p.photoId=p.photoId?map.get(p.photoId):'';
    delete d.photos50;delete d.version50;
    if(db!==old||JSON.stringify(db)!==original||page!=='Respaldo')throw Error('Los registros cambiaron durante la restauración. Intenta nuevamente.');
    const previousSnapshot=shelfSnapshot48; // no perder las fechas históricas de ingreso
    shelfSnapshot48=new Map(d.sales.map(s=>[s.code,s.shelf]));
    db=d;
    if(!save()){db=old;shelfSnapshot48=previousSnapshot;throw Error('No se restauró la copia. Se conservaron los registros anteriores.')}
    committed=true;
    for(const p of Array.isArray(old.prendas50)?old.prendas50:[])dropPhoto50(p.photoId);
    go('Respaldo');celebrate('Respaldo restaurado','Registros recuperados','check');
  }catch(e){if(!committed){added.forEach(dropPhoto50);alert(e.message||'Copia inválida.')}}
  finally{backupBusy50=false;ev.target.value=''}
};

// Shalom — el estado se guarda en las prendas del pedido abierto, no en el perfil
// permanente de la clienta. Un nuevo pedido no hereda el estado Enviado anterior.
const shStates50=['Acumular','Envío pendiente','Cliente con datos','Enviado'];
let shFilter50='all', printBatch50=null, printing50=false, printQuestion50=false;
const openRows50=g=>g.sales.filter(pending);
const completedRows50=g=>g.sales.filter(s=>!pending(s));
const completeProfile50=p=>Boolean(p&&String(p.full||'').trim()&&/^\d{8}$/.test(String(p.dni||''))&&String(p.destination||'').trim());
function groupState50(g){
  const a=openRows50(g),ok=completeProfile50(profileFor(g.key));
  if(!a.length)return completedRows50(g).length?'Enviado':'Acumular';
  if(ok&&a.every(s=>['Cliente con datos','Preparado'].includes(state(s))))return 'Cliente con datos';
  if(a.some(s=>['Envío solicitado','Preparado','Envío pendiente','Cliente con datos'].includes(state(s))))return 'Envío pendiente';
  return 'Acumular';
}
function latestShipment50(g){
  let all=completedRows50(g).slice().reverse().sort((a,b)=>String(b.shipDate||b.date||'').localeCompare(String(a.shipDate||a.date||''))||String(b.shipAt52||'').localeCompare(String(a.shipAt52||'')));
  if(!all.length)return [];
  let s=all[0],k=x=>x.shipId||x.shipDate||day(x.date);
  return all.filter(x=>k(x)===k(s));
}
function setPendingState50(g,status){
  const rows=openRows50(g),before=rows.map(s=>s.delivery);
  if(!rows.length)return false;
  rows.forEach(s=>s.delivery=status);
  if(!save()){rows.forEach((s,i)=>s.delivery=before[i]);return false}
  return true;
}
function shalomSelect50(i,status){
  const g=shGroups[i];if(!g)return;
  let rows=openRows50(g);if(!rows.length){shalomList();return}
  if(status==='Cliente con datos'&&!completeProfile50(profileFor(g.key))){
    shalomList();editShipping(i);if($('shReady50'))$('shReady50').checked=true;return;
  }
  if(status==='Enviado'){
    if(!completeProfile50(profileFor(g.key))){alert('Completa los datos de envío antes de marcar como enviado.');shalomList();return}
    let due=rows.reduce((n,s)=>n+Math.max(0,s.price-s.paid),0);
    if(!confirm(`¿Marcar manualmente como enviado el pedido de ${g.name} (${garmentCount51(rows)} prendas)?${due>0?'\nSaldo por cobrar: '+money(due):''}`)){shalomList();return}
    finishShip50([{key:g.key,name:g.name,rows:rows.slice(),destination:profileFor(g.key).destination}],false);
    return;
  }
  if(shStates50.slice(0,3).includes(status)&&setPendingState50(g,status)){clearPrint50(true);shalomList()}
  else shalomList();
}
shalomPage=function(){
  return `<section class="shalom48"><div class="brand48"><img src="icon-192.png" alt=""> Cactus Modas <b>SHALOM</b></div><h2>▣ Etiquetas Shalom</h2><p>Controla las etapas de envío e imprime los tickets de las clientas con datos completos.</p><div class="shStats50" id="shStats50"></div><input id="shSearch" placeholder="Buscar clienta, DNI o destino..." oninput="shalomList()"><label for="shStatusFilter50">Filtrar por estado</label><select id="shStatusFilter50" onchange="setShFilter50(this.value)"><option value="all">Todas las clientas</option>${shStates50.map(s=>`<option>${s}</option>`).join('')}</select><div class="shFilter48"><label><input type="checkbox" id="shPending" onchange="shalomList()"> Solo pedidos pendientes</label><strong id="shTotal48"></strong></div><div class="actions"><button type="button" class="alt" onclick="selectShalom50()">☑ Seleccionar listas para envío</button><button type="button" class="red48" onclick="printShipping()">▤ Imprimir selección</button></div><p class="muted">Los pedidos listos se registran como Enviado al solicitar la impresión o compartir las etiquetas por WhatsApp. La app no puede verificar la impresión física ni la entrega real.</p><div id="shList"></div></section><section id="shForm" hidden></section>`;
};
function setShFilter50(v){shFilter50=v;if($('shStatusFilter50'))$('shStatusFilter50').value=v;if(v==='Enviado'&&$('shPending'))$('shPending').checked=false;shalomList()}
function selectShalom50(){document.querySelectorAll('.shPick:not(:disabled)').forEach(x=>x.checked=true)}
shalomList=function(){
  if(!$('shList'))return;
  // Preserve checked names if the filter/search is changed; hidden selections are not retained.
  const prev=new Set([...document.querySelectorAll('.shPick:checked')].map(x=>x.dataset.key50));
  shGroups=shippingGroups51();let q=key(val('shSearch')),count=0,statesCount=shStates50.map(st=>shGroups.filter(g=>!hidden49('shalom',g)&&groupState50(g)===st).length);
  $('shStatusFilter50').value=shFilter50;
  $('shStats50').innerHTML=shStates50.map((s,i)=>`<button type="button" class="s50-${i}" aria-pressed="${shFilter50===s}" data-filter50="${i}"><strong>${statesCount[i]}</strong><span>${s}</span></button>`).join('');
  [...$('shStats50').querySelectorAll('button')].forEach(b=>b.onclick=()=>setShFilter50(shFilter50===shStates50[Number(b.dataset.filter50)]?'all':shStates50[Number(b.dataset.filter50)]));
  $('shList').innerHTML=shGroups.map((g,i)=>{
    if(hidden49('shalom',g))return '';
    const p=profileFor(g.key),open=openRows50(g),recent=latestShipment50(g),status=groupState50(g),si=shStates50.indexOf(status),ok=completeProfile50(p),ready=status==='Cliente con datos'&&ok&&open.length>0;
    if(($('shPending').checked&&!open.length)||(shFilter50!=='all'&&status!==shFilter50)||!key([g.name,p.full,p.dni,p.destination].join(' ')).includes(q))return '';
    count++;
    const options=shStates50.map(st=>`<option ${st===status?'selected':''}>${st}</option>`).join('');
    return `<article class="shCard48" data-hold49="shalom" data-index49="${i}" data-state50="${si}"><div class="shHead48"><input class="shPick" type="checkbox" aria-label="Seleccionar ${esc(g.name)}" data-key50="${esc(g.key)}" value="${i}" ${ready?'':'disabled'} ${ready&&prev.has(g.key)?'checked':''}><span class="shAvatar48">♙</span><h3>${esc(g.name)}</h3><div class="shCount48"><b>${garmentCount51(open.length?open:recent)} prendas</b><small>${open.length?'Pendientes':recent.length?'Último envío':'Sin pedidos'}</small></div></div><span class="badge50 s50-${si}">${status}</span>${shippingBreakdown51(open.length?open:recent)}<div class="shInfo48">▤ DNI: <b>${esc(p.dni||'—')}</b></div><div class="shInfo48">⌖ Shalom destino: <b>${esc(p.destination||'Sin registrar')}</b></div><small class="shSaved48">${ok?'✓ Datos guardados':'Falta completar datos'}</small>${open.length?`<div class="shState50"><label for="shState50-${i}">Estado del pedido actual</label><select id="shState50-${i}" class="s50-${si}" onchange="shalomSelect50(${i},this.value)">${options}</select></div>`:'<p class="muted">'+(recent.length?'El pedido anterior está cerrado. Una nueva compra iniciará otro pedido.':'No hay prendas registradas en un pedido abierto.')+'</p>'}<div class="actions"><button class="alt" type="button" onclick="editShipping(${i})">✎ ${ok?'Editar datos':'Registrar datos'}</button>${ready?`<button type="button" class="red48" onclick="printShipping(${i})">▤ Imprimir etiqueta</button>`:!open.length&&recent.length&&ok?`<button type="button" class="alt" onclick="reprint50(${i})">Reimprimir última etiqueta</button>`:''}</div></article>`;
  }).join('')||'<p class="muted">No hay clientas para este filtro.</p>';
  $('shTotal48').textContent='Total: '+count;
};
const editShippingBase50=editShipping;
editShipping=function(i){
  const g=shGroups[i];if(!g)return;
  editShippingBase50(i);
  const f=$('shForm').querySelector('form');if(!f)return;
  const open=openRows50(g),status=groupState50(g);const submit=f.querySelector('button');
  if(open.length){
    submit.insertAdjacentHTML('beforebegin',`<label id="shReadyWrap50"><input id="shReady50" type="checkbox" ${status!=='Acumular'?'checked':''}> La clienta solicitó su envío y confirmó estos datos</label>`);
    submit.textContent='Guardar datos de envío';
  }
  // Stable client key, even if filtering rerenders shGroups before saving.
  f.onsubmit=ev=>saveProfile50(ev,g.key);
};
function saveProfile50(ev,k){
  ev.preventDefault();
  const g=shippingGroups51().find(x=>x.key===k);if(!g)return alert('La clienta ya no está disponible.');
  const p={key:g.key,alias:g.name,full:val('shFull'),dni:val('shDni'),phone:val('shPhone'),destination:val('shDest'),city:val('shCity')};
  if(!completeProfile50(p))return alert('Completa los datos de envío (DNI de 8 dígitos y agencia destino).');
  const before=db.shippingProfiles, rows=openRows50(g),oldStates=rows.map(s=>s.delivery);
  db.shippingProfiles=(db.shippingProfiles||[]).filter(x=>x.key!==k).concat(p);
  if($('shReady50')?.checked)rows.forEach(s=>s.delivery='Cliente con datos');
  if(!save()){db.shippingProfiles=before;rows.forEach((s,i)=>s.delivery=oldStates[i]);return}
  clearPrint50(true);$('shForm').hidden=true;shalomList();celebrate('Datos guardados',$('shReady50')?.checked?'Cliente con datos · listo para imprimir':'Datos disponibles para futuros envíos','check');
}
// Conservar la impresión y el diseño de tickets de la versión anterior, incluyendo
// la cantidad de prendas, las hojas A4, la vista previa, el JPG y WhatsApp.
const printShippingBase50=printShipping;
function clearPrint50(hide=false){printBatch50=null;printing50=false;printQuestion50=false;if($('printConfirm50')){$('printConfirm50').hidden=true;$('printConfirm50').replaceChildren()}if(hide&&$('labels'))$('labels').hidden=true}
function previewBatch50(ids,reprint=false){
  if(printing50||jpgReady54?.sharing)return alert('Espera a que termine la operación anterior.');
  clearPrint50(true);ids=[...new Set(ids)];
  const batch=[];for(const i of ids){
    const g=shGroups[i],p=g&&profileFor(g.key);if(!g||!completeProfile50(p))return alert('Selecciona clientas con datos de envío completos.');
    const rows=reprint?latestShipment50(g):openRows50(g);
    if(!rows.length||(!reprint&&groupState50(g)!=='Cliente con datos')||(reprint&&openRows50(g).length))return alert('El pedido debe estar en Cliente con datos para imprimir un envío nuevo.');
    batch.push({key:g.key,name:g.name,rows:rows.slice(),quantity:garmentCount51(rows),bags:bagCount51(rows),destination:p.destination});
  }
  if(!batch.length)return alert('Selecciona clientas listas para envío.');
  printShippingBase50(ids);
  if($('labels').hidden)return;
  const tags=[...$('printarea').querySelectorAll('.shippingTag')];
  if(tags.length!==batch.length){clearPrint50(true);return alert('No se pudo preparar la selección; vuelve a intentarlo.')}
  // En reimpresiones se usa el tamaño del último envío, no el stock pendiente (cero).
  if(tags.some(t=>!t.querySelector('.shippingQuantity53 b'))){clearPrint50(true);return alert('Actualiza la aplicación antes de imprimir.')}
  tags.forEach((t,i)=>{const n=batch[i].quantity;t.dataset.count=String(n);t.querySelector('.shippingQuantity53 b').textContent=String(n)});
  if(!reprint){
    printBatch50=batch;
    const b=$('printConfirm50');b.hidden=false;
    b.innerHTML=`<b>${batch.length} ${batch.length===1?'clienta':'clientas'} · ${batch.reduce((n,g)=>n+garmentCount51(g.rows),0)} prendas listas para enviar</b><p class="muted">Solicitar la impresión o compartir las etiquetas registra automáticamente los pedidos como Enviado.</p>`;
  }
}
printShipping=function(i){
  const ids=i===undefined?[...document.querySelectorAll('.shPick:checked:not(:disabled)')].map(x=>Number(x.value)):[Number(i)];
  previewBatch50(ids);
};
function reprint50(i){previewBatch50([i],true)}
function batchStillValid50(batch){
  if(!batch?.length)return false;
  const groups=shippingGroups51();
  return batch.every(x=>{const g=groups.find(y=>y.key===x.key);if(!g||!completeProfile50(profileFor(g.key))||groupState50(g)!=='Cliente con datos'||profileFor(g.key).destination!==x.destination)return false;
    const a=openRows50(g);return a.length===x.rows.length&&x.rows.every(s=>a.includes(s))&&garmentCount51(a)===x.quantity&&bagCount51(a)===x.bags});
}
function finishShip50(batch,fromPrint,retainPreview=false){
  if(fromPrint&&!batchStillValid50(batch)){clearPrint50(true);shalomList();return alert('Los pedidos cambiaron desde la vista previa. Genera nuevos tickets antes de registrar el envío.')}
  const snapshots=batch.flatMap(g=>g.rows.map(s=>[s,{...s}]));
  if(!snapshots.length)return;
  for(const g of batch){
    const id=makeId50();
    g.rows.forEach(s=>Object.assign(s,{delivery:'Enviado',shipDate:today(),shipAt52:new Date().toISOString(),shipId:id,agency:'Shalom',destination:g.destination||'',guide:s.guide||''}));
  }
  if(!save()){snapshots.forEach(([s,b])=>{for(const k of Object.keys(s))if(!(k in b))delete s[k];Object.assign(s,b)});return false}
  if(retainPreview){printBatch50=null;printing50=false;printQuestion50=false;}else clearPrint50(true);
  if(page==='Shalom')shalomList();
  celebrate('¡Envío registrado!',batch.reduce((n,g)=>n+garmentCount51(g.rows),0)+' prendas · '+batch.length+' '+(batch.length===1?'clienta':'clientas'),'ship');
  return true;
}
// El navegador no comunica si se imprimió físicamente o si se canceló.
function printLabels50(){
  if(!printBatch50){window.print();return}
  if(printing50||jpgReady54?.sharing)return;
  const batch=printBatch50;
  if(!batchStillValid50(batch)){clearPrint50(true);shalomList();return alert('Los pedidos cambiaron. Vuelve a generar los tickets.')}
  printing50=true;
  try{window.print()}catch(e){printing50=false;return alert('No se pudo abrir la impresión. El envío no se registró.')}
  printing50=false;
  autoShip55(batch);
}
// La navegación anterior permanece intacta. El área de escaneo se sustituye solo
// cuando se abre esa sección; los otros paneles y su lógica siguen siendo 4.9.
const renderBase50=render;
render=function(){if(page==='Escanear / vender'){$('view').innerHTML=scanPage50();code50='';photoVersion50++;photoEdit50=null;}else renderBase50()};
const goBase50=go;
go=function(p){clearPrint50();photoVersion50++;photoEdit50=null;if(p==='Shalom')shFilter50='all';goBase50(p)};
const previewLabelsBase50=previewLabels;
previewLabels=function(){clearPrint50();previewLabelsBase50()};
