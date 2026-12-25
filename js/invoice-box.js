(function(){
"use strict";
function init(){
 var buy=document.getElementById('buy'); if(!buy||document.getElementById('ibx')) return;
 var AR=(document.documentElement.lang||'').indexOf('ar')===0;
 var h1=document.querySelector('h1'),pr=document.querySelector('.price strong');
 var prod=(h1?h1.textContent.trim():document.title).slice(0,140),price=pr?pr.textContent.trim():'';
 var T=AR?{sum:'تحتاج عرض سعر أو فاتورة أو أمر شراء؟ أرسل طلبك هنا',email:'البريد الإلكتروني للعمل',co:'الشركة',need:'ما الذي تحتاجه؟',opts:['عرض سعر رسمي','فاتورة / أمر شراء','دفع بتحويل بنكي'],note:'ملاحظات (عدد المواقع، بيانات الفوترة…)',send:'أرسل الطلب',ok:'✓ تم الاستلام. سنرسل لك المستند خلال يوم عمل واحد.',err:'تعذّر الإرسال. راسلنا على info@pharpro.co',req:'يرجى إدخال البريد والشركة.'}
 :{sum:'Need a quotation, invoice or purchase order? Request it here',email:'Work email',co:'Company',need:'What do you need?',opts:['Formal quotation','Invoice / purchase order','Pay by bank transfer'],note:'Notes (number of sites, billing details…)',send:'Send request',ok:'✓ Received. We will email your document within one business day.',err:'Sending failed. Please email info@pharpro.co',req:'Please enter your email and company.'};
 var d=document.createElement('details');d.id='ibx';d.className='ibx';
 d.innerHTML='<summary>'+T.sum+'</summary><form novalidate><input type="checkbox" name="botcheck" style="display:none" tabindex="-1"><div class="ibx-g"><label>'+T.email+' *<input type="email" name="email" required autocomplete="email"></label><label>'+T.co+' *<input type="text" name="company" required autocomplete="organization"></label></div><label>'+T.need+'<select name="need">'+T.opts.map(function(o){return '<option>'+o+'</option>'}).join('')+'</select></label><label>'+T.note+'<textarea name="notes" rows="2"></textarea></label><button type="submit">'+T.send+'</button><p class="ibx-s" role="status"></p></form>';
 var st=document.createElement('style');st.textContent='.ibx{margin:14px 0 0;border:1px solid #dfe3e8;border-radius:12px;background:#fff;padding:0}.ibx summary{cursor:pointer;padding:12px 14px;font-weight:700;color:#233A5E;font-size:.95rem}.ibx form{padding:0 14px 14px;display:flex;flex-direction:column;gap:10px}.ibx label{display:flex;flex-direction:column;gap:5px;font-size:.88rem;font-weight:600;color:#233A5E}.ibx input,.ibx select,.ibx textarea{border:1px solid #cfd5dd;border-radius:9px;padding:9px 10px;font:inherit;font-weight:400}.ibx-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ibx button{align-self:flex-start;border:0;border-radius:999px;background:#233A5E;color:#fff;padding:10px 18px;font-weight:800;cursor:pointer}.ibx-s{margin:0;font-weight:600;font-size:.9rem}@media(max-width:560px){.ibx-g{grid-template-columns:1fr}}';
 document.head.appendChild(st);
 var anchor=document.querySelector('.quote-alt')||document.querySelector('.mgr')||buy;
 anchor.parentNode.insertBefore(d,anchor.nextSibling);
 var qa=document.querySelector('.quote-alt');if(qa)qa.style.display='none';
 d.addEventListener('toggle',function(){if(d.open){try{window.pharproTrack&&pharproTrack('invoice_box_open',{product:prod})}catch(x){}}});
 var f=d.querySelector('form'),s=d.querySelector('.ibx-s');
 f.addEventListener('submit',async function(e){
  e.preventDefault();var em=f.email.value.trim(),co=f.company.value.trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)||!co){s.style.color='#B12C4B';s.textContent=T.req;return}
  var b=f.querySelector('button');b.disabled=true;
  var fd=new FormData();fd.append('access_key','83fc2882-83bb-4976-b2e6-81c5405ff00f');fd.append('subject','Template '+f.need.value+': '+prod+' — '+co);fd.append('from_name','PHARPRO product page');fd.append('botcheck',f.botcheck.checked?'1':'');
  fd.append('Product',prod);fd.append('Price',price);fd.append('Need',f.need.value);fd.append('email',em);fd.append('Company',co);fd.append('Notes',f.notes.value);fd.append('page',location.pathname);
  try{var r=await fetch('https://api.web3forms.com/submit',{method:'POST',body:fd});var j=await r.json();if(!j.success)throw 0;
   try{window.pharproTrackLead&&pharproTrackLead('invoice_request','product_page',prod)}catch(x){}
   f.innerHTML='<p class="ibx-s" style="color:#2F7D6D">'+T.ok+'</p>'}
  catch(x){s.style.color='#B12C4B';s.textContent=T.err;b.disabled=false}
 });
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
