/* Product pages take price, name and description from the store's data file, so there is one source of truth. */
(function(){
  var m=(location.pathname||'').match(/\/p\/([^\/]+)\.html/); if(!m) return;
  var slug; try{ slug=decodeURIComponent(m[1]); }catch(e){ slug=m[1]; }
  function fmt(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,','); }
  function setText(el,t){ if(el&&t!=null&&t!=='') el.textContent=t; }
  fetch('../data/products.json',{cache:'no-store'})
   .then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
   .then(function(d){
     var ps=(d&&d.products)||(Array.isArray(d)?d:[]), p=null, i;
     for(i=0;i<ps.length;i++){ if(ps[i]&&ps[i].slug===slug){ p=ps[i]; break; } }
     if(!p) return;
     var price=(p.price_egp==null?null:p.price_egp), name=p.name||'', desc=p.desc||'';
     if(name){
       setText(document.querySelector('main h1'),name);
       var dEl=document.querySelector('main .desc'); if(dEl && desc) dEl.textContent=desc;
       var alt=document.querySelector('main .ph img'); if(alt) alt.setAttribute('alt',name);
       var t=document.title.split(' — '); if(t.length>1){ document.title=name+' — '+t[t.length-1]; }
       var og=document.querySelector('meta[property="og:title"]'); if(og) og.setAttribute('content',name+' — '+(t.length>1?t[t.length-1]:''));
     }
     if(price!=null){
       var el=document.querySelector('.price'); if(el) el.textContent=fmt(price)+' ج.م';
       var md=document.querySelector('meta[name="description"]'); if(md) md.setAttribute('content',name+' — '+price+' ج.م');
       var ogd=document.querySelector('meta[property="og:description"]'); if(ogd) ogd.setAttribute('content',name+' — '+price+' ج.م');
       var buy=document.querySelector('a.cta[href*="wa.me"]');
       if(buy){
         var href=buy.getAttribute('href'), qi=href.indexOf('?text=');
         if(qi>-1){
           var msg='';
           try{ msg=decodeURIComponent(href.slice(qi+6)); }catch(e){ msg=''; }
           if(msg){
             var lines=msg.split('\n');
             if(lines.length>1 && name) lines[1]=name;
             for(var k=0;k<lines.length;k++){ if(lines[k].indexOf('السعر:')===0) lines[k]='السعر: '+price+' ج.م'; }
             buy.setAttribute('href',href.slice(0,qi)+'?text='+encodeURIComponent(lines.join('\n')));
           }
         }
       }
     }
     window.__livePrice={slug:slug,price:price,name:name,applied:true};
   }).catch(function(e){ window.__livePrice={slug:slug,error:String(e)}; });
})();
