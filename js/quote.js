(function(){
"use strict";
var form=document.getElementById('quoteForm'); if(!form) return;
var AR=(document.documentElement.lang||'').indexOf('ar')===0;
var T=AR?{
 svc:'ما الخدمة التي تحتاجها؟',next:'التالي',back:'رجوع',send:'أرسل الطلب',sending:'جارٍ الإرسال…',
 ok:'✓ تم استلام طلبك. سنراجع إجاباتك ونرسل لك عرض سعر خلال يوم عمل واحد.',err:'تعذّر الإرسال. يرجى المحاولة مرة أخرى أو مراسلتنا على info@pharpro.co',
 req:'يرجى إكمال الحقول المطلوبة.',step:'الخطوة',of:'من',s2:'تفاصيل المشروع',s3:'الجدول الزمني وبيانات التواصل'
}:{
 svc:'Which service do you need?',next:'Next',back:'Back',send:'Send my quote request',sending:'Sending…',
 ok:'✓ Request received. We will review your answers and send you a quotation within one business day.',err:'Sending failed. Please try again or email info@pharpro.co',
 req:'Please complete the required fields.',step:'Step',of:'of',s2:'Project details',s3:'Timeline and contact details'
};
// question bank: [name, label EN, label AR, type, options EN, options AR, required]
var Q={
 csv:[
  ['csv_scope','What do you need?','ما الذي تحتاجه؟','check',['Full lifecycle validation of a new system','Gap assessment of existing systems','CSV programme (policy, VMP, SOPs)','Periodic review or revalidation','Data migration validation'],['تحقق كامل لنظام جديد','تقييم فجوات للأنظمة الحالية','برنامج CSV (سياسة وخطة رئيسية وإجراءات)','مراجعة دورية أو إعادة تحقق','تحقق من ترحيل البيانات'],1],
  ['csv_systems','Which systems?','ما الأنظمة؟','check',['LIMS','ERP (SAP, Oracle, NetSuite…)','QMS / eDMS','BMS / EMS','MES / SCADA / PLC','Lab instruments (HPLC, GC…)','Other'],['LIMS','ERP (SAP وOracle وNetSuite…)','QMS / eDMS','BMS / EMS','MES / SCADA / PLC','أجهزة مختبر (HPLC وGC…)','أخرى'],1],
  ['csv_count','How many systems?','كم عدد الأنظمة؟','radio',['1','2 to 5','6 to 20','More than 20'],['1','2 إلى 5','6 إلى 20','أكثر من 20'],1],
  ['csv_cloud','Is any system cloud or SaaS?','هل أي نظام سحابي أو SaaS؟','radio',['Yes','No','Not sure'],['نعم','لا','غير متأكد'],0],
  ['csv_docs','Existing validation documents?','وثائق التحقق الحالية؟','radio',['None','Some, incomplete','Complete but outdated'],['لا يوجد','بعضها وغير مكتمل','مكتملة لكنها قديمة'],0]
 ],
 cqv:[
  ['cqv_items','What needs qualification?','ما الذي يحتاج إلى تأهيل؟','check',['Process equipment','HVAC / cleanroom','Purified water / WFI system','Compressed air / gases','Laboratory equipment','Whole new facility'],['معدات تصنيع','HVAC / غرف نظيفة','نظام ماء نقي / WFI','هواء مضغوط / غازات','معدات مختبر','منشأة جديدة كاملة'],1],
  ['cqv_count','How many items?','كم عدد المعدات أو الأنظمة؟','radio',['1','2 to 5','6 to 15','More than 15'],['1','2 إلى 5','6 إلى 15','أكثر من 15'],1],
  ['cqv_phase','Which phases?','ما المراحل المطلوبة؟','check',['DQ','IQ','OQ','PQ','Requalification'],['DQ','IQ','OQ','PQ','إعادة تأهيل'],1],
  ['cqv_urs','Do you have a URS?','هل لديك URS؟','radio',['Yes','No','Partly'],['نعم','لا','جزئياً'],0]
 ],
 mapping:[
  ['map_space','What needs mapping?','ما الذي يحتاج إلى خرائط حرارية؟','check',['Ambient warehouse','Cold room (2–8 °C)','Freezer / ultra-low','Stability chamber / incubator','Refrigerators','Refrigerated vehicle'],['مستودع بدرجة حرارة الغرفة','غرفة تبريد (2–8 °م)','فريزر / تجميد عميق','غرفة ثبات / حاضنة','ثلاجات','مركبة مبردة'],1],
  ['map_count','How many areas or units?','كم عدد المناطق أو الوحدات؟','radio',['1','2 to 5','6 to 10','More than 10'],['1','2 إلى 5','6 إلى 10','أكثر من 10'],1],
  ['map_size','Approximate size (m² or m³) of the largest area','المساحة التقريبية لأكبر منطقة (م² أو م³)','text',null,null,0],
  ['map_season','Seasonal study needed?','هل تحتاج دراسة موسمية؟','radio',['Summer and winter','One season','Not sure'],['صيف وشتاء','موسم واحد','غير متأكد'],0]
 ],
 qa:[
  ['qa_scope','What do you need?','ما الذي تحتاجه؟','check',['GMP gap assessment','Inspection readiness','SOP writing or review','CAPA / deviation support','Data integrity audit','Warning letter or observation response'],['تقييم فجوات GMP','الجاهزية للتفتيش','كتابة أو مراجعة الإجراءات','دعم CAPA / الانحرافات','تدقيق سلامة البيانات','الرد على خطاب تحذير أو ملاحظات'],1],
  ['qa_authority','Which authority or standard?','ما الجهة أو المعيار؟','check',['FDA','EU GMP','SFDA','JFDA','UAE MOHAP','WHO','Other'],['FDA','EU GMP','SFDA','JFDA','UAE MOHAP','WHO','أخرى'],0],
  ['qa_site','Site type','نوع الموقع','radio',['Manufacturer','Distributor / warehouse','Contract manufacturer (CMO)','Laboratory','Other'],['مصنع','موزع / مستودع','مصنع تعاقدي (CMO)','مختبر','أخرى'],1]
 ],
 procurement:[
  ['pr_scope','What do you need?','ما الذي تحتاجه؟','check',['Supplier assessment','Compare suppliers and help choose one','Supplier audit','Advice on a supplier issue'],['تقييم المورد','مقارنة الموردين والمساعدة في الاختيار','تدقيق المورد','استشارة حول مشكلة مورد'],1],
  ['pr_count','How many suppliers?','كم عدد الموردين؟','radio',['1','2 to 3','4 to 10','More than 10'],['1','2 إلى 3','4 إلى 10','أكثر من 10'],1],
  ['pr_type','What are you buying?','ما الذي تشتريه؟','check',['API','Excipients','Packaging','Contract manufacturing (CMO)','Laboratory testing','Equipment or software'],['مواد فعالة (API)','مواد مساعدة','مواد تغليف','تصنيع تعاقدي (CMO)','فحوص مختبرية','معدات أو برمجيات'],1],
  ['pr_where','Where are the suppliers?','أين يقع الموردون؟','text',null,null,0]
 ],
 part11:[
  ['p11_scope','What do you need?','ما الذي تحتاجه؟','check',['Part 11 / Annex 11 gap assessment','Audit trail review','Electronic signature controls','Remediation after an inspection finding'],['تقييم فجوات Part 11 / Annex 11','مراجعة سجل التدقيق','ضوابط التوقيع الإلكتروني','معالجة بعد ملاحظة تفتيش'],1],
  ['p11_count','How many systems?','كم عدد الأنظمة؟','radio',['1','2 to 5','More than 5'],['1','2 إلى 5','أكثر من 5'],1]
 ],
 training:[
  ['tr_topic','Which topic?','ما الموضوع؟','check',['CSV / GAMP 5','Data integrity','Cleaning validation','GMP basics','Compressed air testing','Other'],['CSV / GAMP 5','سلامة البيانات','التحقق من التنظيف','أساسيات GMP','فحص الهواء المضغوط','أخرى'],1],
  ['tr_people','Number of participants','عدد المشاركين','radio',['1 to 5','6 to 15','16 to 30','More than 30'],['1 إلى 5','6 إلى 15','16 إلى 30','أكثر من 30'],1],
  ['tr_format','Format','الصيغة','radio',['Online','At our site','Either'],['عبر الإنترنت','في موقعنا','أي منهما'],0]
 ],
 other:[]
};
var SV=[['csv','Computer system validation (CSV)','التحقق من الأنظمة المحوسبة (CSV)'],['cqv','IQ/OQ/PQ and equipment qualification','تأهيل IQ/OQ/PQ والمعدات'],['mapping','Temperature mapping','الخرائط الحرارية'],['qa','QA, gap assessment or inspection readiness','الجودة وتقييم الفجوات والجاهزية للتفتيش'],['procurement','Supplier assessment and selection','تقييم الموردين واختيارهم'],['part11','21 CFR Part 11 / data integrity','21 CFR Part 11 / سلامة البيانات'],['training','GMP or CSV training','تدريب GMP أو CSV'],['other','Something else','شيء آخر']];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var box=document.getElementById('qSvc'),det=document.getElementById('qDetails');
box.innerHTML=SV.map(function(s){return '<label class="q-card"><input type="radio" name="service" value="'+s[0]+'" required><span>'+esc(AR?s[2]:s[1])+'</span></label>'}).join('');
function render(k){
 var qs=Q[k]||[];
 det.innerHTML=qs.map(function(q){
  var lab=AR?q[2]:q[1],req=q[6]?' <b aria-hidden="true">*</b>':'',h='<fieldset class="q-f" data-req="'+q[6]+'"><legend>'+esc(lab)+req+'</legend>';
  if(q[3]==='text'){h+='<input class="q-in" type="text" name="'+q[0]+'" aria-label="'+esc(lab)+'">'}
  else{var o=AR?q[5]:q[4];h+='<div class="q-opts">'+o.map(function(v){return '<label class="q-opt"><input type="'+(q[3]==='check'?'checkbox':'radio')+'" name="'+q[0]+'" value="'+esc(v)+'"><span>'+esc(v)+'</span></label>'}).join('')+'</div>'}
  return h+'</fieldset>'}).join('')+'<fieldset class="q-f"><legend>'+(AR?'أي تفاصيل أخرى؟ (اختياري)':'Anything else we should know? (optional)')+'</legend><textarea class="q-in" name="details" rows="3"></textarea></fieldset>';
}
var steps=[].slice.call(form.querySelectorAll('.q-step')),cur=0,prog=document.getElementById('qProg');
function show(i){cur=i;steps.forEach(function(s,j){s.hidden=j!==i});prog.textContent=T.step+' '+(i+1)+' '+T.of+' '+steps.length;window.scrollTo({top:form.getBoundingClientRect().top+scrollY-90,behavior:'smooth'})}
function valid(i){
 var s=steps[i],ok=true;
 if(i===0) ok=!!form.querySelector('input[name=service]:checked');
 [].forEach.call(s.querySelectorAll('fieldset[data-req="1"]'),function(f){if(!f.querySelector('input:checked')&&!(f.querySelector('input[type=text]')&&f.querySelector('input[type=text]').value.trim()))ok=false});
 [].forEach.call(s.querySelectorAll('input[required],select[required]'),function(e){if(e.type!=='radio'&&!e.value.trim())ok=false;if(e.type==='email'&&e.value&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e.value))ok=false});
 var st=document.getElementById('qStatus');st.textContent=ok?'':T.req;st.className='q-status'+(ok?'':' err');return ok}
form.addEventListener('change',function(e){if(e.target.name==='service'){render(e.target.value);try{window.pharproTrack&&pharproTrack('quote_start',{service:e.target.value})}catch(x){}}});
[].forEach.call(form.querySelectorAll('[data-next]'),function(b){b.addEventListener('click',function(){if(valid(cur))show(cur+1)})});
[].forEach.call(form.querySelectorAll('[data-back]'),function(b){b.addEventListener('click',function(){show(cur-1)})});
var pre=(new URLSearchParams(location.search)).get('service');var map={supplier:'procurement','supplier-qualification':'procurement','inspection-readiness':'qa','temperature-mapping':'mapping','21-cfr-part-11':'part11'};pre=map[pre]||pre;
var r=pre&&form.querySelector('input[name=service][value="'+pre+'"]');if(r){r.checked=true;render(pre)}
form.addEventListener('submit',async function(e){
 e.preventDefault(); if(!valid(cur)) return;
 var btn=form.querySelector('[type=submit]'),st=document.getElementById('qStatus');btn.disabled=true;btn.textContent=T.sending;
 var fd=new FormData(),svc=form.querySelector('input[name=service]:checked');var svcName=svc?SV.filter(function(s){return s[0]===svc.value})[0][1]:'';
 var data=new FormData(form),agg={};data.forEach(function(v,k){if(k==='botcheck')return;agg[k]=agg[k]?agg[k]+', '+v:v});
 fd.append('access_key','83fc2882-83bb-4976-b2e6-81c5405ff00f');fd.append('subject','Quote request: '+svcName+' — '+(agg.company||agg.name||''));fd.append('from_name','PHARPRO quote form');fd.append('botcheck',data.get('botcheck')||'');
 fd.append('Service',svcName);Object.keys(agg).forEach(function(k){if(k!=='service')fd.append(k,agg[k])});fd.append('page',location.pathname);
 try{var res=await fetch('https://api.web3forms.com/submit',{method:'POST',body:fd});var j=await res.json();if(!j.success)throw new Error(j.message);
  try{window.pharproTrackLead&&pharproTrackLead('quote_form','quote_page',svc?svc.value:'general')}catch(x){}
  form.innerHTML='<p class="q-done">'+T.ok+'</p>'}
 catch(err){st.className='q-status err';st.textContent=T.err;btn.disabled=false;btn.textContent=T.send}
});
show(0);
})();
