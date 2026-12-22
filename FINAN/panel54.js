/* Cactus Moda 5.5 — WhatsApp Shalom y comprobantes internos de compra.
   No cambia el formato ni la clave de los registros existentes. */
'use strict';

// Cada exportación pertenece exclusivamente a la vista previa actual.
let labelRevision54=0, jpgReady54=null;
function resetJpg54(){
  labelRevision54++;jpgReady54=null;
  urls42.forEach(u=>URL.revokeObjectURL(u));urls42=[];files42=[];
  if($('jpgActions42'))$('jpgActions42').hidden=true;
  $('jpgLinks42')?.replaceChildren();
  if($('jpgStatus42'))$('jpgStatus42').textContent='';
  const b=$('jpgPrepare42');if(b){b.disabled=false;b.textContent='Preparar PDF y JPG'}
}
const clearPrintBase54=clearPrint50;
clearPrint50=function(hide=false){resetJpg54();clearPrintBase54(hide)};
const previewBatchBase54=previewBatch50;
previewBatch50=function(ids,reprint=false){
  previewBatchBase54(ids,reprint);
  if(printBatch50&&!printing50){
    const due=printBatch50.flatMap(g=>g.rows).reduce((n,s)=>n+Math.max(0,(Number(s.price)||0)-(Number(s.paid)||0)),0);
    $('printConfirm50').innerHTML=`<b>${printBatch50.length} clienta(s) · ${printBatch50.reduce((n,g)=>n+g.quantity,0)} prendas listas para enviar</b><p class="muted">Imprimir / guardar PDF registra automáticamente como Enviado al solicitar la impresión, incluso si la cancelas. Compartir PDF o JPG registra el envío al entregar el archivo al selector del teléfono. Solo preparar o descargar archivos no cambia el estado.</p>${due>0?'<p><b>Saldo pendiente por cobrar: '+money(due)+'</b> · El envío no modifica pagos.</p>':''}`;
  }
};
function autoShip55(batch){
  if(!batch||batch!==printBatch50)return false;
  if(!batchStillValid50(batch)){clearPrint50(true);if(page==='Shalom')shalomList();alert('Los pedidos cambiaron. Genera las etiquetas nuevamente.');return false}
  // Conserva el área de impresión y los archivos: reimprimir no crea otro despacho.
  if(!finishShip50(batch,true,true)){
    alert('El envío no quedó guardado. Revisa el almacenamiento y vuelve a intentarlo.');
    return false;
  }
  if(jpgReady54?.batch===batch)jpgReady54.batch=null;
  $('printConfirm50').hidden=false;
  $('printConfirm50').innerHTML='<b>✓ Enviado · guardado automáticamente</b><p class="muted">Puedes volver a imprimir o compartir estas etiquetas sin duplicar el despacho.</p>';
  return true;
}
prepare42=async function(){
  if($('labels').hidden)return alert('Genera primero la vista previa.');
  if(printing50||jpgReady54?.sharing)return alert('Espera a que termine la operación anterior.');
  if(printBatch50&&!batchStillValid50(printBatch50))return alert('Los pedidos cambiaron. Genera las etiquetas nuevamente.');
  resetJpg54();
  const revision=labelRevision54,b=$('jpgPrepare42'),status=$('jpgStatus42');
  b.disabled=true;b.textContent='Generando PDF y JPG…';$('jpgActions42').hidden=false;status.textContent='Preparando archivos…';
  const generated=[];
  try{
    const sheets=collect42();
    for(let i=0;i<sheets.length;i++){
      if(revision!==labelRevision54)return;
      status.textContent=`Generando hoja ${i+1} de ${sheets.length}…`;
      generated.push(await makeJpg42(sheets[i],i));
    }
    if(revision!==labelRevision54||$('labels').hidden)return;
    const pdf=new File([await pdf54(generated,2480,3508)],'Cactus-Moda-'+(sheets[0].classList.contains('sheet42')?'Shalom':'Codigos')+'.pdf',{type:'application/pdf'});
    if(revision!==labelRevision54||$('labels').hidden)return;
    files42=generated;
    for(const [f,label] of [[pdf,'Descargar PDF'],...generated.map((f,i)=>[f,'Descargar hoja '+(i+1)+' JPG'])]){
      const u=URL.createObjectURL(f);urls42.push(u);const a=document.createElement('a');
      a.href=u;a.download=f.name;a.textContent=label;a.style.cssText='display:block;padding:12px;color:#286719;font-weight:bold';$('jpgLinks42').append(a);
    }
    jpgReady54={revision,batch:printBatch50,pdf,sharing:false};
    status.textContent=generated.length+' hoja(s) listas en PDF y JPG. Puedes descargar o compartir.';
  }catch(e){if(revision===labelRevision54)status.textContent='Error al generar archivos: '+e.message}
  finally{if(revision===labelRevision54){b.disabled=false;b.textContent='Preparar PDF y JPG'}}
};
function validShare54(job){
  return job&&jpgReady54===job&&job.revision===labelRevision54&&!$('labels').hidden&&job.batch===printBatch50&&(!job.batch||batchStillValid50(job.batch));
}
function manualShare55(job,format){
  if(!validShare54(job))return;
  const status=$('jpgStatus42');
  status.textContent='Tu navegador no pudo compartir archivos directamente. Descarga el archivo y adjúntalo en WhatsApp.';
  if(job.batch){
    const b=document.createElement('button');b.type='button';b.className='alt';
    b.textContent='Ya compartí todas las etiquetas — marcar Enviado';
    b.onclick=()=>{if(validShare54(job)&&autoShip55(job.batch)){status.textContent='Enviado · guardado automáticamente.';b.remove()}};
    status.append(document.createElement('br'),b);
  }
  $('jpgLinks42').scrollIntoView({behavior:'smooth'});
}
async function shareLabel55(format){
  const job=jpgReady54;
  if(!validShare54(job)||!files42.length)return alert('Prepara primero los archivos de esta selección.');
  if(printing50||job.sharing)return;
  const files=format==='pdf'?[job.pdf]:files42;
  job.sharing=true;
  try{
    if(navigator.canShare?.({files})){
      await navigator.share({files,title:'Etiquetas Cactus Moda'});
      if(validShare54(job)&&job.batch)autoShip55(job.batch);
      if(validShare54(job))$('jpgStatus42').textContent='Archivo compartido al selector del teléfono.';
      return;
    }
  }catch(e){
    if(e.name==='AbortError'){if(validShare54(job))$('jpgStatus42').textContent='Se canceló el selector. No se registró un nuevo envío.';return}
  }finally{job.sharing=false}
  manualShare55(job,format);
}
share42=function(){return shareLabel55('jpg')};

// Comprobante interno: únicamente ventas reales, nunca bolsas manuales o datos fiscales.
let receipt54=null, receiptSerial54=0;
const cents54=n=>Math.round((Number(n)||0)*100);
const amount54=n=>money(n/100);
function receiptLine54(s){
  const p=garment50(s.code);
  const price=cents54(s.price),paid=cents54(s.paid);
  return {code:String(s.code||''),name:String(p?.name||'Prenda'),size:String(p?.size||p?.talla||'—'),date:date47(s.date)||'—',price,paid,due:price-paid};
}
function receiptData54(){
  const r=receipt54;if(!r)return null;
  const rows=r.sales.filter((s,i)=>r.selected.has(i)&&db.sales.includes(s)&&key(s.client)===r.clientKey).map(receiptLine54);
  return {name:r.name,date:today(),rows,qty:rows.length,price:rows.reduce((v,s)=>v+s.price,0),paid:rows.reduce((v,s)=>v+s.paid,0),due:rows.reduce((v,s)=>v+s.due,0)};
}
function receiptGroups54(k){
  return groups47().filter(x=>key(x[0].client)===k).sort((a,b)=>Number(pending(a[0]))-Number(pending(b[0]))||String(a[0].shipDate||a[0].date).localeCompare(String(b[0].shipDate||b[0].date)));
}
function openReceipt54(groupIndex){
  const k=selected47,g=directoryGroups52().find(x=>x.key===k);
  if(!g)return;
  const sales=g.sales.filter(s=>!manual51(s)&&db.sales.includes(s));
  if(!sales.length)return alert('Esta clienta todavía no tiene compras registradas. Los fardos manuales no son ventas.');
  const selected=Number.isInteger(groupIndex)?(receiptGroups54(k)[groupIndex]||[]):sales.filter(pending);
  openReceiptFor54(g,sales,selected.length?selected:sales);
}
function openReceiptSale54(i){
  const s=db.sales[i];if(!s)return;
  const g=directoryGroups52().find(x=>x.key===key(s.client));if(!g)return;
  const sales=g.sales.filter(x=>!manual51(x)&&db.sales.includes(x)),rows=sales.filter(pending);
  openReceiptFor54(g,sales,rows.length?rows:sales);
}
function closeReceipt54(){
  const r=receipt54;receipt54=null;receiptSerial54++;
  r?.urls.forEach(u=>URL.revokeObjectURL(u));
  $('receiptPrint54')?.remove();document.body.classList.remove('printingReceipt54');
  $('receiptDialog54')?.remove();
}
function openReceiptFor54(g,sales,initial){
  closeReceipt54();
  const r={name:g.name,clientKey:g.key,sales:sales.slice(),selected:new Set(sales.flatMap((s,i)=>initial.includes(s)?[i]:[])),urls:[],pdf:null,images:[],signature:null,busy:false};
  receipt54=r;
  const d=document.createElement('dialog');d.id='receiptDialog54';d.className='receiptDialog54';
  const phone=profileFor(g.key).phone||sales.slice().reverse().find(x=>x.phone)?.phone||g.phone||'';
  d.innerHTML=`<div class="receiptTop54"><div><h2>Detalle de compra</h2><small>${esc(g.name)}</small></div><button class="alt" type="button" id="receiptClose54" aria-label="Cerrar comprobante">Cerrar</button></div>
  <p class="muted">Selecciona las prendas que deseas incluir. Solo se muestran ventas registradas.</p>
  <div class="actions"><button type="button" class="alt" data-select54="all">Todas</button><button type="button" class="alt" data-select54="pending">Pendientes de envío</button><button type="button" class="alt" data-select54="none">Ninguna</button></div>
  <div class="receiptChoices54">${sales.map((s,i)=>{const x=receiptLine54(s);return `<label class="receiptChoice54"><input type="checkbox" data-row54="${i}" ${r.selected.has(i)?'checked':''}><span><b>${esc(x.name)} · ${esc(x.code)}</b><small>Talla ${esc(x.size)} · ${esc(x.date)} · ${esc(state(s))}</small></span><b>${amount54(x.price)}</b></label>`}).join('')}</div>
  <div id="receiptPreview54"></div>
  <label for="receiptPhone54">WhatsApp de la clienta</label><input id="receiptPhone54" type="tel" autocomplete="off" value="${esc(phone)}" placeholder="Ej. 987654321"><p class="muted">Verifica el número antes de enviar. El comprobante no cambia el estado de envío.</p>
  <div class="receiptActions54"><button type="button" id="receiptWhats54">Enviar detalle por WhatsApp</button><button type="button" class="alt" id="receiptBuild54">Preparar PDF y JPG</button></div>
  <p id="receiptStatus54" class="muted" role="status"></p><div id="receiptFiles54" hidden></div>`;
  document.body.append(d);
  $('receiptClose54').onclick=closeReceipt54;d.addEventListener('cancel',e=>{e.preventDefault();closeReceipt54()});
  d.querySelectorAll('[data-row54]').forEach(el=>el.onchange=()=>{const i=Number(el.dataset.row54);if(el.checked)r.selected.add(i);else r.selected.delete(i);updateReceipt54()});
  d.querySelectorAll('[data-select54]').forEach(el=>el.onclick=()=>{const mode=el.dataset.select54;r.selected=new Set(sales.flatMap((s,i)=>mode==='all'||(mode==='pending'&&pending(s))?[i]:[]));d.querySelectorAll('[data-row54]').forEach(c=>c.checked=r.selected.has(Number(c.dataset.row54)));updateReceipt54()});
  $('receiptWhats54').onclick=whatsappReceipt54;$('receiptBuild54').onclick=prepareReceipt54;
  d.showModal();updateReceipt54();
}
function invalidateReceiptFiles54(){
  if(!receipt54)return;
  receiptSerial54++;const r=receipt54;r.urls.forEach(u=>URL.revokeObjectURL(u));r.urls=[];r.pdf=null;r.images=[];r.signature=null;r.busy=false;
  $('receiptFiles54').hidden=true;$('receiptFiles54').replaceChildren();$('receiptStatus54').textContent='';
}
function updateReceipt54(){
  invalidateReceiptFiles54();
  const d=receiptData54();
  $('receiptPreview54').innerHTML=`<div class="receiptPaper54"><div class="receiptBrand54"><img src="icon-192.png" alt="Logo Cactus Moda"><div><b>CACTUS MODA</b><small>Detalle de compra · ${esc(d.date)}</small></div></div><p><b>Clienta:</b> ${esc(d.name)}</p><div class="receiptTable54"><table><thead><tr><th>Prenda / código</th><th>Precio</th><th>Pagado</th><th>Saldo</th></tr></thead><tbody>${d.rows.map(s=>`<tr><td><b>${esc(s.name)}</b><small>${esc(s.code)} · Talla ${esc(s.size)}<br>${esc(s.date)}</small></td><td>${amount54(s.price)}</td><td>${amount54(s.paid)}</td><td>${amount54(s.due)}</td></tr>`).join('')||'<tr><td colspan="4">Selecciona al menos una prenda.</td></tr>'}</tbody></table></div><dl><dt>Cantidad de prendas</dt><dd>${d.qty}</dd><dt>Total de compra</dt><dd>${amount54(d.price)}</dd><dt>Total pagado</dt><dd>${amount54(d.paid)}</dd><dt class="receiptDue54">Saldo pendiente</dt><dd class="receiptDue54">${amount54(d.due)}</dd></dl><p class="receiptThanks54">¡Gracias por tu compra!</p><small class="receiptDisclaimer54">Comprobante interno · no es una boleta electrónica SUNAT.</small></div>`;
  $('receiptWhats54').disabled=$('receiptBuild54').disabled=!d.qty;
}
function receiptMessage54(d){
  return `*CACTUS MODA — DETALLE DE COMPRA*\nClienta: ${d.name}\nFecha: ${d.date}\n\n`+d.rows.map((s,i)=>`${i+1}. ${s.name} | Código: ${s.code} | Talla: ${s.size} | ${s.date}\nPrecio: ${amount54(s.price)} · Pagado: ${amount54(s.paid)} · Saldo: ${amount54(s.due)}`).join('\n\n')+`\n\nPrendas: ${d.qty}\n*Total de compra: ${amount54(d.price)}*\nTotal pagado: ${amount54(d.paid)}\n*Saldo pendiente: ${amount54(d.due)}*\n\n¡Gracias por tu compra!\nComprobante interno (no es boleta electrónica SUNAT).`;
}
function receiptPhone54(){
  let phone=val('receiptPhone54').replace(/\D/g,'');if(phone.length===9)phone='51'+phone;
  if(!/^\d{10,15}$/.test(phone)){alert('Ingresa un número de WhatsApp válido con código de país o 9 dígitos de Perú.');return ''}
  return phone;
}
function whatsappReceipt54(){
  const d=receiptData54();if(!d?.qty)return;
  const phone=receiptPhone54();if(!phone)return;
  const message=receiptMessage54(d),url='https://wa.me/'+phone+'?text='+encodeURIComponent(message);
  if(url.length>7500){alert('El pedido es muy largo para un enlace de WhatsApp. Prepara el PDF y compártelo como archivo.');return}
  window.open(url,'_blank','noopener,noreferrer');
}

// Exportar en páginas A4 con un diseño legible, independiente de la impresión Shalom.
const RW54=1120,RH54=1584;
function wrapLines54(ctx,value,w){
  const out=[];let line='';
  for(const word of String(value??'').replace(/\s+/g,' ').trim().split(' ')){
    if(!word)continue;
    if(line&&ctx.measureText(line+' '+word).width>w){out.push(line);line=''}
    if(ctx.measureText(word).width>w){
      if(line){out.push(line);line=''}
      for(const ch of word){if(line&&ctx.measureText(line+ch).width>w){out.push(line);line=''}line+=ch}
    }else line+=(line?' ':'')+word;
  }
  if(line)out.push(line);return out.length?out:['—'];
}
function drawFit54(ctx,text,x,y,max){
  const match=ctx.font.match(/(\d+(?:\.\d+)?)px/);let size=Number(match?.[1]||22),font=ctx.font;
  while(ctx.measureText(text).width>max&&size>10){size--;ctx.font=font.replace(/\d+(?:\.\d+)?px/,size+'px')}
  ctx.fillText(text,x,y);ctx.font=font;
}
async function receiptCanvases54(d){
  const logo=await image42('icon-192.png');const pages=[];
  let canvas,ctx,y;
  const left=55,right=1065,limit=1320;
  function start(){
    canvas=document.createElement('canvas');canvas.width=RW54;canvas.height=RH54;ctx=canvas.getContext('2d');pages.push(canvas);
    ctx.fillStyle='#fff';ctx.fillRect(0,0,RW54,RH54);ctx.fillStyle='#286719';ctx.fillRect(0,0,RW54,16);
    ctx.drawImage(logo,left,50,108,108);
    ctx.fillStyle='#18391d';ctx.font='bold 40px sans-serif';ctx.fillText('CACTUS MODA',180,96);
    ctx.font='27px sans-serif';ctx.fillText('DETALLE DE COMPRA',180,142);
    ctx.textAlign='right';ctx.fillStyle='#52614e';ctx.font='22px sans-serif';ctx.fillText('Fecha: '+d.date,right,188);ctx.textAlign='left';
    ctx.fillStyle='#18391d';ctx.font='bold 26px sans-serif';let nameLines=wrapLines54(ctx,'Clienta: '+d.name,1010);
    // Mantener el encabezado dentro de la página incluso con nombres excesivamente largos.
    if(nameLines.length>4){ctx.font='bold 19px sans-serif';nameLines=wrapLines54(ctx,'Clienta: '+d.name,1010)}
    y=235;for(const l of nameLines.slice(0,5)){ctx.fillText(l,left,y);y+=32}
    y+=17;ctx.fillStyle='#edf3e9';ctx.fillRect(left,y,right-left,49);ctx.fillStyle='#24451d';ctx.font='bold 22px sans-serif';
    ctx.fillText('PRENDA / CÓDIGO',left+12,y+32);ctx.textAlign='right';ctx.fillText('PRECIO',710,y+32);ctx.fillText('PAGADO',885,y+32);ctx.fillText('SALDO',right-10,y+32);ctx.textAlign='left';y+=49;
  }
  start();
  for(const s of d.rows){
    ctx.font='bold 25px sans-serif';const n=wrapLines54(ctx,s.name,480).map(t=>({t,b:true}));
    ctx.font='22px sans-serif';const details=wrapLines54(ctx,'Código: '+s.code+' · Talla: '+s.size+' · '+s.date,480).map(t=>({t,b:false}));
    const lines=n.concat(details);
    // Segmenta una descripción larga en varias páginas sin perder filas.
    let offset=0;
    while(offset<lines.length){
      if(y+72>limit)start();
      const take=Math.min(lines.length-offset,Math.max(1,Math.floor((limit-y-24)/30)));
      const height=Math.max(72,take*30+24);
      if(y+height>limit){start();continue}
      const part=lines.slice(offset,offset+take);
      part.forEach((l,i)=>{ctx.font=l.b?'bold 25px sans-serif':'22px sans-serif';ctx.fillStyle=l.b?'#18391d':'#52614e';ctx.fillText(l.t,left+12,y+31+i*30)});
      if(offset===0){
        ctx.textAlign='right';ctx.font='bold 23px sans-serif';ctx.fillStyle='#18391d';
        drawFit54(ctx,amount54(s.price),710,y+32,155);drawFit54(ctx,amount54(s.paid),885,y+32,155);drawFit54(ctx,amount54(s.due),right-10,y+32,155);ctx.textAlign='left';
      }
      y+=height;ctx.strokeStyle='#dce4d9';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();offset+=take;
    }
  }
  if(y+235>1440)start();
  y+=25;ctx.fillStyle='#edf3e9';ctx.fillRect(left,y,right-left,208);
  const pairs=[['Cantidad de prendas',String(d.qty)],['Total de compra',amount54(d.price)],['Total pagado',amount54(d.paid)],['Saldo pendiente',amount54(d.due)]];
  pairs.forEach(([label,value],i)=>{ctx.fillStyle=i===3?'#a82f28':'#18391d';ctx.font=i===3?'bold 30px sans-serif':'bold 26px sans-serif';ctx.textAlign='left';ctx.fillText(label,left+24,y+42+i*48);ctx.textAlign='right';drawFit54(ctx,value,right-24,y+42+i*48,440)});
  ctx.textAlign='left';
  pages.forEach((p,i)=>{const c=p.getContext('2d');c.fillStyle='#52614e';c.font='21px sans-serif';c.textAlign='center';c.fillText('¡Gracias por tu compra! · Página '+(i+1)+' de '+pages.length,RW54/2,1490);c.font='18px sans-serif';c.fillText('Comprobante interno · no es una boleta electrónica SUNAT.',RW54/2,1524)});
  return pages;
}
function canvasJpg54(c){return new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error('No se pudo crear JPG')),'image/jpeg',.94))}
// PDF 1.4 con una imagen JPEG A4 por página, sin dependencias remotas.
async function pdf54(images,width=RW54,height=RH54){
  const enc=new TextEncoder(),chunks=[],offsets=[0];let length=0;
  function add(b){if(typeof b==='string')b=enc.encode(b);chunks.push(b);length+=b.byteLength}
  function object(id,body){offsets[id]=length;add(id+' 0 obj\n');body();add('\nendobj\n')}
  add('%PDF-1.4\n% Cactus Moda\n');
  object(1,()=>add('<< /Type /Catalog /Pages 2 0 R >>'));
  object(2,()=>add('<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>'));
  for(let i=0;i<images.length;i++){
    const p=3+i*3,img=p+1,content=p+2,bytes=new Uint8Array(await images[i].arrayBuffer());
    object(p,()=>add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+img+' 0 R >> >> /Contents '+content+' 0 R >>'));
    object(img,()=>{add('<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.byteLength+' >>\nstream\n');add(bytes);add('\nendstream')});
    const stream='q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n';
    object(content,()=>add('<< /Length '+enc.encode(stream).length+' >>\nstream\n'+stream+'endstream'));
  }
  const xref=length;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  for(let i=1;i<offsets.length;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
  add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  return new Blob(chunks,{type:'application/pdf'});
}
function currentReceiptFiles54(){
  const r=receipt54,d=receiptData54();
  return r&&r.pdf&&r.signature===JSON.stringify(d);
}
async function prepareReceipt54(){
  const r=receipt54,d=receiptData54();if(!r||!d.qty||r.busy)return;
  invalidateReceiptFiles54();r.busy=true;const serial=receiptSerial54;
  $('receiptBuild54').disabled=true;$('receiptStatus54').textContent='Preparando comprobante…';
  try{
    const pages=await receiptCanvases54(d),blobs=await Promise.all(pages.map(canvasJpg54)),pdf=await pdf54(blobs);
    if(receipt54!==r||serial!==receiptSerial54)return;
    if(JSON.stringify(receiptData54())!==JSON.stringify(d)){updateReceipt54();return alert('Las compras cambiaron. Vuelve a generar el comprobante.')}
    r.signature=JSON.stringify(d);
    r.pdf=new File([pdf],'Cactus-Moda-Detalle-'+d.date+'.pdf',{type:'application/pdf'});
    r.images=blobs.map((b,i)=>new File([b],'Cactus-Moda-Detalle-'+d.date+'-'+(i+1)+'.jpg',{type:'image/jpeg'}));
    const root=$('receiptFiles54');root.hidden=false;
    for(const [file,label] of [[r.pdf,'Descargar PDF'],...r.images.map((f,i)=>[f,'Descargar JPG · página '+(i+1)])]){
      const u=URL.createObjectURL(file);r.urls.push(u);const a=document.createElement('a');a.className='receiptLink54';a.href=u;a.download=file.name;a.textContent=label;root.append(a);
    }
    const actions=document.createElement('div');actions.className='receiptActions54';
    for(const [label,fn] of [['Compartir PDF / WhatsApp',()=>shareReceiptFile54('pdf')],['Compartir JPG / WhatsApp',()=>shareReceiptFile54('jpg')],['Imprimir comprobante',printReceipt54]]){
      const b=document.createElement('button');b.type='button';b.className='alt';b.textContent=label;b.onclick=fn;actions.append(b);
    }
    root.append(actions);$('receiptStatus54').textContent='Comprobante listo · '+r.images.length+' página(s).';
  }catch(e){if(receipt54===r&&serial===receiptSerial54)$('receiptStatus54').textContent='No se pudo preparar el comprobante: '+e.message}
  finally{if(receipt54===r&&serial===receiptSerial54){r.busy=false;$('receiptBuild54').disabled=false}}
}
async function shareReceiptFile54(type){
  if(!currentReceiptFiles54())return alert('Vuelve a preparar el comprobante.');
  const r=receipt54,files=type==='pdf'?[r.pdf]:r.images;
  try{if(navigator.canShare?.({files})){await navigator.share({files,title:'Detalle de compra Cactus Moda'});return}}
  catch(e){if(e.name==='AbortError')return}
  if(receipt54===r)alert('Descarga el archivo y adjúntalo en el chat de WhatsApp de tu clienta. También puedes enviar el detalle como texto.');
}
async function printReceipt54(){
  if(!currentReceiptFiles54())return alert('Vuelve a preparar el comprobante.');
  const r=receipt54,root=document.createElement('div');root.id='receiptPrint54';$('receiptPrint54')?.remove();
  r.images.forEach((f,i)=>{const img=document.createElement('img');img.src=r.urls[i+1];img.alt='Comprobante página '+(i+1);root.append(img)});
  document.body.append(root);
  try{await Promise.all([...root.querySelectorAll('img')].map(i=>i.decode()));if(receipt54!==r||!currentReceiptFiles54()){root.remove();return}
    document.body.classList.add('printingReceipt54');window.print();
  }catch(e){root.remove();document.body.classList.remove('printingReceipt54');alert('No se pudo imprimir. Abre el PDF descargado para imprimirlo.')}
}
window.addEventListener('afterprint',()=>{document.body.classList.remove('printingReceipt54');$('receiptPrint54')?.remove()});
// Se conserva el botón anterior y se ofrece el detalle también en Ventas.
const shareClientBase54=shareClient;
shareClient=function(i){openReceiptSale54(i)};
