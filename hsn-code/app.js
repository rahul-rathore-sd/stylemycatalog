(() => {
'use strict';
const $=id=>document.getElementById(id), data=window.HSN_DATA||[];
let filtered=[],page=1,ascending=true;
const fields=['code','name','type','chapter'];
const chapters=[...new Set(data.map(r=>r.chapter))].sort();
for(const chapter of chapters){const option=document.createElement('option');option.value=chapter;option.textContent='Chapter '+chapter;$('chapter').append(option)}
$('total').textContent=data.length.toLocaleString('en-IN');
const params=new URLSearchParams(location.search);
for(const field of fields) if(params.has(field)) $(field).value=params.get(field);
if(params.has('q')) $('name').value=params.get('q');
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const rateValues=(r,key)=>[...new Set((r.rateEntries||[]).map(e=>key==='gst'?e.gst:e.cgst))].sort((a,b)=>a-b);
const rateText=(r,key)=>{const values=rateValues(r,key);return values.length?values.map(v=>v+'%').join(' / ')+' *':'Not mapped'};
const cell=(row,text,className)=>{const td=document.createElement('td');td.textContent=text;if(className)td.className=className;row.append(td);return td};
function update(){
 const code=$('code').value.replace(/\D/g,''), words=normalize($('name').value).split(' ').filter(Boolean),type=$('type').value,chapter=$('chapter').value;
 filtered=data.filter(r=>r.code.startsWith(code)&&words.every(w=>normalize(r.name+' '+r.context).includes(w))&&(!type||r.type===type)&&(!chapter||r.chapter===chapter));
 filtered.sort((a,b)=>ascending?a.code.localeCompare(b.code):b.code.localeCompare(a.code));page=1;render();
 const next=new URLSearchParams();for(const f of fields)if($(f).value)next.set(f,$(f).value);
 try{history.replaceState(null,'',location.pathname+(next.size?'?'+next:''))}catch{}
}
function render(){
 const size=Number($('size').value),pages=Math.max(1,Math.ceil(filtered.length/size));page=Math.min(page,pages);const start=(page-1)*size;
 $('rows').replaceChildren();
 for(const r of filtered.slice(start,start+size)){
  const tr=document.createElement('tr');cell(tr,r.code);cell(tr,r.name);const typeCell=cell(tr,'');const badge=document.createElement('span');badge.className='badge';badge.textContent=r.type;typeCell.append(badge);
  for(const key of ['cgst','sgst','gst']){const td=cell(tr,rateText(r,key),(r.rateEntries||[]).length?'candidate-rate':'unverified');td.title='2025 schedule candidates. Open Details for product scope, conditions and source. Later amendments not consolidated.'}
  const td=cell(tr,'');const button=document.createElement('button');button.textContent='Details';button.className='detail-button';button.setAttribute('aria-label','Details for HSN '+r.code);button.onclick=()=>details(r);td.append(button);$('rows').append(tr);
 }
 if(!filtered.length){const tr=document.createElement('tr');const td=cell(tr,$('type').value==='Services'?'No SAC services were included in the supplied PDF. Use the official GST search for services.':'No matching codes. Try a broader product name or reset the filters.','empty');td.colSpan=7;$('rows').append(tr)}
 $('result-count').textContent=filtered.length.toLocaleString('en-IN')+' matching records';$('range').textContent=filtered.length?`${start+1}–${Math.min(start+size,filtered.length)} of ${filtered.length.toLocaleString('en-IN')}`:'0 results';$('page').textContent=`${page} / ${pages}`;
 $('first').disabled=$('prev').disabled=page===1;$('next').disabled=$('last').disabled=page===pages;$('export').disabled=!filtered.length;
}
function details(r){$('detail-code').textContent=r.code;$('detail-name').textContent=r.name;$('detail-context').textContent=r.context||'No parent heading recorded';$('detail-source').textContent=`Classification: supplied hsnpdf.pdf · Page ${r.page} · Chapter ${r.chapter}`;
const target=$('rate-details');target.replaceChildren();for(const e of r.rateEntries||[]){const article=document.createElement('article');const title=document.createElement('h3');title.textContent=`${e.gst}% total GST candidate · CGST ${e.cgst}% + SGST ${e.cgst}%`;const p=document.createElement('p');p.textContent=e.description;const scope=document.createElement('p');scope.textContent='Schedule HSN scope: '+e.codeExpression;const link=document.createElement('a');link.href='https://egazette.gov.in/WriteReadData/2025/266209.pdf#page='+e.page;link.target='_blank';link.rel='noopener';link.textContent=`Notification 9/2025–CT(R), entry ${e.serial}, Gazette page ${e.page}`;article.append(title,p,scope,link);target.append(article)}if(!target.children.length)target.textContent='No rate mapped from the included taxable schedule. This does not establish exemption or zero tax.';
$('copy-status').textContent='';$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(r.code);$('copy-status').textContent='Copied'}catch{$('copy-status').textContent='Select the code above to copy it.'}};$('detail').showModal()}
for(const field of fields)$(field).addEventListener(field==='code'||field==='name'?'input':'change',update);
$('filters').onsubmit=e=>{e.preventDefault();update()};$('reset').onclick=()=>{for(const f of fields)$(f).value='';update()};
document.querySelectorAll('[data-search]').forEach(b=>b.onclick=()=>{for(const f of fields)$(f).value='';$('name').value=b.dataset.search;update()});
$('size').onchange=()=>{page=1;render()};$('sort').onclick=()=>{ascending=!ascending;update()};$('first').onclick=()=>{page=1;render()};$('prev').onclick=()=>{page--;render()};$('next').onclick=()=>{page++;render()};$('last').onclick=()=>{page=Math.max(1,Math.ceil(filtered.length/Number($('size').value)));render()};$('close').onclick=()=>$('detail').close();
$('export').onclick=()=>{const quote=v=>'"'+String(v??'Not mapped').replace(/"/g,'""')+'"';const safe=v=>/^[=+@\-\t\r]/.test(String(v))?"'"+v:v;const csv=[['HSN code','Description','Type','Chapter','CGST candidates','SGST candidates','GST candidates','PDF page','Rate basis','Conditions'],...filtered.map(r=>[r.code,r.name,r.type,r.chapter,rateText(r,'cgst'),rateText(r,'sgst'),rateText(r,'gst'),r.page,'9/2025 CT(R); 22 Sep 2025 baseline; later amendments not consolidated',(r.rateEntries||[]).map(e=>e.codeExpression+': '+e.description).join(' | ')])].map(row=>row.map(v=>quote(safe(v))).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='hsn-search-results.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
update();
})();
