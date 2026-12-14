(function(){
  var PHONE = '201159476566';
  var store = (window.STORE && window.STORE.name) || document.title.split('—')[1] || '';
  var prefix = (location.pathname.split('/')[1] || 'store').slice(0,3).toUpperCase();
  var slug = (location.pathname.match(/\/p\/([^/.]+)\.html/) || [])[1] || '';
  var h1 = document.querySelector('.pdp h1') || document.querySelector('h1');
  var name = h1 ? h1.textContent.trim() : document.title.split('—')[0].trim();
  var priceEl = document.querySelector('.price');
  var priceTxt = priceEl ? priceEl.textContent.trim() : '';
  var priceNum = parseInt((priceTxt.match(/[\d,]+/)||['0'])[0].replace(/,/g,''),10) || 0;
  var cta = document.querySelector('.cta');
  if (!cta) return;
  var govs = ['القاهرة','الجيزة','الإسكندرية','القليوبية','الشرقية','الدقهلية','البحيرة','المنوفية','الغربية','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','شمال سيناء','جنوب سيناء','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح'];
  var countries = ['مصر','أمريكا','أوروبا','دولة تانية'];
  var wrap = document.createElement('div');
  wrap.id = 'order';
  wrap.style.cssText = 'margin-top:18px;border:1px solid var(--line);border-radius:16px;padding:16px;background:color-mix(in srgb,var(--card) 92%,transparent)';
  var opts = govs.map(function(g){ return '<option>'+g+'</option>'; }).join('');
  var cops = countries.map(function(c){ return '<option>'+c+'</option>'; }).join('');
  var inp = 'padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit';
  wrap.innerHTML =
    '<div style="font-weight:800;margin-bottom:4px">اطلب المنتج ده</div>'+
    '<div style="color:var(--muted);font-size:13px;margin-bottom:12px">اكتب بياناتك وابعت الطلب على واتساب، وبنأكد معاك السعر والتوفر والشحن قبل التنفيذ. بنستقبل طلبات من مصر وأمريكا وأوروبا — تكلفة الشحن ومدة التوصيل بتتفق على واتساب.</div>'+
    '<div style="display:grid;gap:8px">'+
    '<input id="o-name" placeholder="الاسم بالكامل" style="'+inp+'">'+
    '<input id="o-phone" inputmode="tel" placeholder="رقم الموبايل (مع كود الدولة لو بره مصر)" style="'+inp+'">'+
    '<select id="o-country" style="'+inp+'">'+cops+'</select>'+
    '<select id="o-gov" style="'+inp+'">'+opts+'</select>'+
    '<input id="o-city" placeholder="المدينة / الولاية" style="'+inp+';display:none">'+
    '<input id="o-addr" placeholder="العنوان بالتفصيل (شارع، مبنى، علامة مميزة)" style="'+inp+'">'+
    '<input id="o-variant" placeholder="اللون / المقاس المطلوب (اختياري)" style="'+inp+'">'+
    '<div style="display:flex;gap:8px;align-items:center">'+
      '<span style="color:var(--muted);font-size:14px">الكمية</span>'+
      '<input id="o-qty" type="number" min="1" max="20" value="1" style="width:74px;padding:10px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit">'+
      '<span id="o-total" style="margin-inline-start:auto;font-weight:800;color:var(--accent)"></span>'+
    '</div>'+
    '<input id="o-note" placeholder="ملاحظات (اختياري)" style="'+inp+'">'+
    '<button id="o-send" style="margin-top:4px;padding:14px 18px;border:0;border-radius:14px;background:var(--accent);color:#fff;font:inherit;font-weight:800;cursor:pointer">أرسل الطلب على واتساب</button>'+
    '<div id="o-err" style="color:#ef4444;font-size:13px;display:none"></div>'+
    '</div>';
  var host = cta.parentNode;
  host.insertBefore(wrap, cta.nextSibling);
  cta.style.display = 'none';
  function q(id){ return document.getElementById(id); }
  function money(n){ return n.toLocaleString('en-US'); }
  function total(){ var qn = Math.max(1, parseInt(q('o-qty').value,10)||1); q('o-total').textContent = priceNum? ('الإجمالي: '+money(priceNum*qn)+' ج.م') : ''; }
  q('o-qty').addEventListener('input', total); total();
  function syncCountry(){
    var eg = q('o-country').value === 'مصر';
    q('o-gov').style.display = eg ? '' : 'none';
    q('o-city').style.display = eg ? 'none' : '';
  }
  q('o-country').addEventListener('change', syncCountry); syncCountry();
  function ref(){
    var d = new Date(); var yy = String(d.getFullYear()).slice(2);
    var mm = String(d.getMonth()+1).padStart(2,'0'); var dd = String(d.getDate()).padStart(2,'0');
    var rnd = Math.random().toString(36).slice(2,6).toUpperCase();
    return prefix+'-'+yy+mm+dd+'-'+rnd;
  }
  q('o-send').addEventListener('click', function(){
    var n=q('o-name').value.trim(), p=q('o-phone').value.trim(), a=q('o-addr').value.trim();
    var c=q('o-country').value, city=q('o-city').value.trim(), variant=q('o-variant').value.trim();
    var eg = c === 'مصر';
    var g = eg ? q('o-gov').value : city;
    var qn=Math.max(1,parseInt(q('o-qty').value,10)||1), note=q('o-note').value.trim();
    var err=q('o-err'); err.style.display='none';
    if (n.length<3){ err.textContent='اكتب الاسم بالكامل'; err.style.display='block'; return; }
    var digits = p.replace(/[^\d]/g,'');
    if (eg && !/^0?1[0-9]{9}$/.test(digits)){ err.textContent='رقم الموبايل مش صحيح — اكتبه 11 رقم'; err.style.display='block'; return; }
    if (!eg && (digits.length<7 || digits.length>15)){ err.textContent='اكتب رقم الموبايل مع كود الدولة'; err.style.display='block'; return; }
    if (!eg && g.length<2){ err.textContent='اكتب المدينة / الولاية'; err.style.display='block'; return; }
    if (a.length<8){ err.textContent='اكتب العنوان بالتفصيل'; err.style.display='block'; return; }
    var id=ref();
    var lines=[
      'طلب جديد — '+store,
      'رقم الطلب: '+id,
      'المنتج: '+name,
      'كود المنتج: '+slug,
      'السعر: '+money(priceNum)+' ج.م × '+qn+' = '+money(priceNum*qn)+' ج.م',
      'الاسم: '+n,
      'الموبايل: '+p,
      'الدولة: '+c,
      (eg ? 'المحافظة: '+g : 'المدينة / الولاية: '+g),
      'العنوان: '+a,
      variant ? ('اللون / المقاس: '+variant) : null,
      note ? ('ملاحظات: '+note) : null
    ].filter(Boolean);
    var url='https://wa.me/'+PHONE+'?text='+encodeURIComponent(lines.join('\n'));
    window.open(url,'_blank','noopener');
  });
})();
