'use strict';
const $=s=>$d.querySelector(s),$d=document,f=n=>Math.round(n||0).toLocaleString('vi-VN');
const K=n=>f(n);
// Chống XSS: mọi chuỗi lấy từ dữ liệu đều phải đi qua esc() trước khi ghép vào HTML
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let me,bz,view='dash',range=0,mo='',yr='',ch=[],ss={},cy=[],pm=new Date().getFullYear()+'-'+String(new Date().getMonth()+1).padStart(2,'0');const f1=n=>(n||0).toLocaleString('vi-VN',{maximumFractionDigits:1}),dd=v=>typeof v=='string'&&/^\d{4}-\d{2}(-\d{2})?$/.test(v)?v.split('-').reverse().join('/'):v,td=k=>{const d=new Date(),m=String(d.getMonth()+1).padStart(2,'0');return k=='date'?`${String(d.getDate()).padStart(2,'0')}/${m}/${d.getFullYear()}`:`${m}/${d.getFullYear()}`};const yrs=cur=>{const y=new Date().getFullYear(),a=new Set([y-1,y,y+1,y+2,...cy.map(Number)]);if(cur)a.add(+cur);return[...a].sort((p,q)=>p-q)},pc=(a,b)=>(b?a/b*100:0).toFixed(1)+'%',so=c=>c[1].slice(4).split(',').map(o=>{const[v,l]=o.split('=');return[v,l||v]}),vi=(t,k,v)=>{const c=t.cols.find(x=>x[0]==k);return c&&c[1].startsWith('sel')?(so(c).find(o=>o[0]==v)?.[1]??v):v};
// Ô nhập số: tự thêm dấu . ngăn hàng nghìn, dấu , cho phần thập phân (vd 1.234.567 hoặc 800,5)
const nf=s=>{s=String(s).replace(/[^\d,-]/g,'');const ng=s.startsWith('-');s=s.replace(/-/g,'');const[i,...d]=s.split(',');return(ng?'-':'')+i.replace(/^0+(?=\d)/,'').replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(d.length?','+d.join(''):'')},
 pn=s=>{s=String(s).trim();return s?+s.replace(/\./g,'').replace(',','.'):NaN},
 nIn=e=>{const x=e.target;let v=x.value,p=x.selectionStart;if(x.dataset.n=='int'){p-=(v.slice(0,p).match(/,/g)||[]).length;v=v.replace(/,/g,'')}if(x.dataset.n=='dec'&&e.data=='.'&&!v.includes(',')&&v[p-1]=='.')v=v.slice(0,p-1)+','+v.slice(p);
  const k=v.slice(0,p).replace(/[^\d,-]/g,'').length,o=nf(v);x.value=o;let i=0,n=0;while(i<o.length&&n<k){if(/[\d,-]/.test(o[i]))n++;i++}x.setSelectionRange(i,i)};
const api=async(u,m='GET',b)=>{const r=await fetch(u,{method:m,credentials:'same-origin',headers:{'Content-Type':'application/json','X-Requested-With':'fetch'},body:b&&JSON.stringify(b)});
 let j;try{j=await r.json()}catch{throw new Error(`Server không hỗ trợ yêu cầu này (lỗi ${r.status}). Hãy khởi động lại server rồi thử lại.`)}
 if(!r.ok){if(r.status==401&&me&&!u.endsWith('/login')){me=null;show('login');$('#le').textContent=j.error}else if(j.must_change&&me)init();throw new Error(j.error)}return j};
// ================= HỘP THOẠI (thay alert / confirm / prompt mặc định của trình duyệt) =================
const IC={info:['ⓘ','blue'],err:['!','red'],ok:['✓','teal'],warn:['⚠','red'],ask:['?','blue'],money:['₫','teal'],key:['🔑','org']};
// input: {value, num (ô số có dấu chấm ngăn nghìn), label, hint, max}; check(v) trả về lời báo lỗi để giữ hộp thoại mở
// get(o): đọc form nhiều ô khi bấm đồng ý (throw lời báo lỗi để giữ hộp thoại mở); wide: hộp rộng hơn
function dlg({title='',text='',html='',kind='info',input,ok='Đồng ý',cancel,danger,check,init,get,wide}){return new Promise(res=>{
 const prev=$d.activeElement,o=$d.createElement('div'),[ic,c]=IC[kind]||IC.info;o.className='dlo';
 o.innerHTML=`<div class="dlb${wide?' wide':''}" role="${cancel?'dialog':'alertdialog'}" aria-modal="true" aria-labelledby="dlt"><div class="dlh"><span class="dlic" style="background:color-mix(in srgb,var(--${c}) 18%,transparent);color:var(--${c})">${ic}</span><h3 id="dlt">${esc(title)}</h3></div>
 ${text?`<p class="dlc">${esc(text).replace(/\n/g,'<br>')}</p>`:''}${html}
 ${input?`<label class="dll">${esc(input.label||'')}<input id="dlv" type="text" autocomplete="off" maxlength="${input.max||100}" value="${esc(input.value??'')}"${input.num?' inputmode="numeric" data-n="int"':''}></label>${input.hint?`<p class="dlh2">${esc(input.hint)}</p>`:''}`:''}
 <p class="err dle" aria-live="polite"></p><div class="dla">${cancel?`<button type="button" data-k="0">${esc(cancel)}</button>`:''}<button type="button" class="${danger?'dng':'pri'}" data-k="1">${esc(ok)}</button></div></div>`;
 const iv=o.querySelector('#dlv'),er=o.querySelector('.dle');
 const done=k=>{let gv=null;if(k&&iv&&check){const e=check(iv.value);if(e){er.textContent=e;iv.focus();return}}
  if(k&&get)try{gv=get(o)}catch(e){er.textContent=e.message||e;er.scrollIntoView?.({block:'nearest'});return}
  o.classList.add('out');setTimeout(()=>o.remove(),120);prev?.focus?.();res(get?(k?gv:null):iv?(k?iv.value:null):cancel?!!k:undefined)};
 o.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>done(+b.dataset.k));
 o.onclick=e=>{if(e.target==o)done(cancel?0:1)};
 o.onkeydown=e=>{if(e.key=='Escape'){e.preventDefault();done(cancel?0:1)}else if(e.key=='Enter'&&e.target.tagName=='INPUT'&&e.target.type!='checkbox'&&(e.target==iv||get)){e.preventDefault();done(1)}
  else if(e.key=='Tab'){const F=[...o.querySelectorAll('input:not([disabled]),button:not([disabled]),select')].filter(x=>x.offsetParent),i=F.indexOf($d.activeElement);if(e.shiftKey&&i<=0||!e.shiftKey&&i==F.length-1){e.preventDefault();F[e.shiftKey?F.length-1:0].focus()}}}; // giữ Tab trong hộp thoại
 if(iv){if(input.num)iv.oninput=nIn;iv.oninput=(f=>e=>{er.textContent='';f?.(e)})(iv.oninput)}
 init?.(o);$d.body.appendChild(o);if(iv){iv.focus();iv.select()}else o.querySelector('[data-k="1"]').focus()})}
const msg=(text,o={})=>dlg({title:o.title||(o.kind=='ok'?'Thành công':'Chưa thực hiện được'),text,kind:o.kind||'err',ok:'Đã hiểu'});
const ask=(title,text,o={})=>dlg({title,text,kind:o.danger?'warn':'ask',cancel:'Hủy',ok:o.ok||'Đồng ý',danger:o.danger});
const prm=(title,text,o={})=>dlg({title,text,kind:'info',input:o,cancel:'Hủy',ok:o.ok||'Lưu',check:o.check});
const show=id=>['login','chg','app'].forEach(x=>$('#'+x).classList.toggle('hide',x!=id));
// Form đổi mật khẩu dùng chung cho màn hình bắt buộc đổi và trang Đổi mật khẩu
const pwForm=p=>`<form id="${p}f" class="pf"><input type="text" name="username" autocomplete="username" value="${esc(me.email)}" class="hide" readonly tabindex="-1">
<input id="${p}0" type="password" placeholder="Mật khẩu hiện tại" aria-label="Mật khẩu hiện tại" autocomplete="current-password" required>
<input id="${p}1" type="password" placeholder="Mật khẩu mới" aria-label="Mật khẩu mới" autocomplete="new-password" minlength="8" required>
<input id="${p}2" type="password" placeholder="Nhập lại mật khẩu mới" aria-label="Nhập lại mật khẩu mới" autocomplete="new-password" required>
<p class="mut" style="margin-bottom:10px">Ít nhất 8 ký tự, có cả chữ và số, không chứa tên email.</p><button class="pri" style="width:100%">Đổi mật khẩu</button><p class="err" id="${p}e"></p></form>`;
const bindPw=(p,done)=>$('#'+p+'f').onsubmit=async e=>{e.preventDefault();const a=$('#'+p+'1').value,er=$('#'+p+'e');er.textContent='';
 if(a!==$('#'+p+'2').value){er.textContent='Mật khẩu nhập lại không khớp';return}
 try{await api('/api/password','POST',{current:$('#'+p+'0').value,password:a});e.target.reset();done()}catch(x){er.textContent=x.message}};
async function init(){try{me=await api('/api/me')}catch{me=null;show('login');return}
 if(me.must_change){$('#chg').innerHTML=`<h1>Đổi mật khẩu</h1><p class="mut" style="margin-bottom:14px">Xin chào ${esc(me.name)}. Bạn đang dùng mật khẩu tạm hoặc mật khẩu mặc định, hãy đặt mật khẩu mới để tiếp tục.</p>${pwForm('c')}<button id="cout" style="width:100%;margin-top:6px">Đăng xuất</button>`;
  show('chg');bindPw('c',init);$('#cout').onclick=logout;return}
 show('app');$('#who').textContent=me.name;$('#av').textContent=(me.name||'?')[0].toUpperCase();
 $('#bs').innerHTML=me.businesses.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('');$('#bs').classList.toggle('hide',!me.businesses.length);
 if(bz&&me.businesses.some(b=>b.id==bz.id))$('#bs').value=bz.id;pick()}
$('#lf').onsubmit=async e=>{e.preventDefault();$('#le').textContent='';const btn=$('#go');btn.disabled=true;
 try{await api('/api/login','POST',{email:$('#em').value,password:$('#pw').value});$('#pw').value='';view='dash';init()}catch(x){$('#le').textContent=x.message}btn.disabled=false};
const logout=async()=>{try{await api('/api/logout','POST')}catch{}location.reload()};
$('#out').onclick=logout;
$('#bs').onchange=()=>{view='dash';pick()};
$('#mb').onclick=()=>$d.body.classList.toggle(innerWidth<992?'open':'col');$('#ov').onclick=()=>$d.body.classList.remove('open');
function pick(){bz=me.businesses.find(b=>b.id==$('#bs').value)||null;nav();render()}
function nav(){const ts=bz?Object.entries(me.T).filter(([,t])=>t.b==bz.id).map(([n,t])=>[n,t.label]).concat(bz.type=='rental'?[['rbills','Hóa đơn tháng'],['rco','Lịch sử trả phòng']]:[]):[];
 $('#nv').innerHTML=(bz?`<p>MENU</p><a data-v="dash">◔ Tổng quan</a>${ts.length?'<p>SỔ SÁCH</p>':''}`+ts.map(([n,l])=>`<a data-v="${n}">▤ ${esc(l)}</a>`).join(''):'')
  +(me.is_admin?'<p>QUẢN TRỊ</p><a data-v="users">👥 Người dùng</a>':'')+'<p>TÀI KHOẢN</p><a data-v="pass">🔑 Đổi mật khẩu</a>';
 $d.querySelectorAll('#nv a').forEach(a=>{a.classList.toggle('on',a.dataset.v==view);a.tabIndex=0;a.onkeydown=e=>{if(e.key=='Enter')a.click()};a.onclick=()=>{view=a.dataset.v;$d.body.classList.remove('open');nav();render()}})}
// Mở trang Tổng quan: mặc định xem tháng hiện tại
const curM=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const render=()=>view=='users'&&me.is_admin?users():view=='pass'?passPage():!bz?none():view=='rbills'&&bz.type=='rental'?bills():view=='rco'&&bz.type=='rental'?rco():view!='dash'&&me.T[view]?.b==bz.id?tbl(view):(view!='dash'&&(view='dash',nav()),range=0,mo=curM(),dash());
const none=()=>{$('#mn').innerHTML='<div class="card pad">Tài khoản của bạn chưa được cấp quyền truy cập mảng kinh doanh nào. Vui lòng liên hệ quản trị viên.</div>'};
const sum=(r,k)=>r.reduce((a,x)=>a+(x[k]||0),0);
async function dash(){const dr=await api('/api/dashboard?b='+bz.id);if(dr.type=='rental')return rdash(dr);let {type,rows:all}=dr;const ph=type=='pharmacy';
 if(!ph){const Y={};all.forEach(r=>{const o=Y[r.m.slice(0,4)]??={m:r.m.slice(0,4),income:0,expense:0,labor:0};o.income+=r.income;o.expense+=r.expense;o.labor+=r.labor});all=Object.values(Y).sort((a,b)=>a.m<b.m?-1:1)}
 all.forEach(r=>r.p=(r.income||0)-(r.expense||0)-(r.labor||0));
 // Nhà thuốc: chọn 1 tháng cụ thể (ưu tiên) hoặc 1 khoảng (tất cả / 6 / 3 tháng gần nhất)
 if(ph&&mo&&!all.some(r=>r.m==mo))mo=all.at(-1)?.m||'';
 const rows=ph?(mo?all.filter(r=>r.m==mo):range?all.slice(-range):all):all,h=new Date().getHours(),sel=all.find(r=>r.m==yr)||all.at(-1),prv=all[all.indexOf(sel)-1],cl=rows.at(-1),pv=all[all.indexOf(cl)-1],dl2=k=>cl&&pv?.[k]?(cl[k]-pv[k])/Math.abs(pv[k])*100:0;
 const kp=ph?[['Doanh thu tiền mặt','revenue',1,'₫','teal'],['Lợi nhuận tiền mặt','profit',1,'▲','blue'],['LN ròng tiền mặt','net',1,'◎','org'],['Vốn tiền mặt (tháng cuối)','capital',0,'▤','ind']]
  :[['Tổng thu','income',1,'₫','teal'],['Tổng chi','expense',1,'▼','red',1],['Tiền công','labor',1,'◎','org',1],['Lợi nhuận','p',1,'▲','blue']];
 const kh=kp.map(([l,k,s,i,c,inv])=>{const v=ph?(s?sum(rows,k):rows.at(-1)?.[k]):sel?.[k],d=ph?dl2(k):(prv?.[k]?(sel[k]-prv[k])/Math.abs(prv[k])*100:0),good=inv?d<=0:d>=0;
  return `<div class="card kpi"><div><small>${l}</small><b>${K(v)} ₫</b><span class="${good?'up':'dn'}">${d>=0?'↗':'↘'} ${Math.abs(d).toFixed(1)}%</span> <span style="color:var(--mut)">so với ${ph?'tháng':'năm'} trước</span></div><div class="ib" style="background:color-mix(in srgb,var(--${c}) 18%,transparent);color:var(--${c})">${i}</div></div>`}).join('');
 const n=rows.length||1,rv=ph?sum(rows,'revenue'):sum(rows,'income');
 const sts=ph?[['Số tháng',n],['TB doanh thu/tháng',K(rv/n)],['Biên lợi nhuận',(rv?sum(rows,'profit')/rv*100:0).toFixed(1)+'%'],['Chi cá nhân',K(sum(rows,'personal'))]]
  :[['Năm đang xem',esc(sel?.m||'-')],['Chi / Thu',pc(sel?.expense,sel?.income)],['Công / Thu',pc(sel?.labor,sel?.income)],['Biên lợi nhuận',pc(sel?.p,sel?.income)]];
 const cols=ph?[['m','Tháng',1],['revenue','Doanh thu',1],['profit','Lợi nhuận'],['cost','Giá vốn'],['purchase','Nhập hàng'],['personal','Chi cá nhân'],['fixed','Chi cố định'],['net','LN ròng',1],['adj','Điều chỉnh vốn'],['ck_to_cash','Vốn từ CK'],['capital','Vốn thực',1]]:[['m','Năm',1],['income','Thu',1],['expense','Chi',1],['labor','Công',1],['p','Lợi nhuận',1]];
 // Chuyển khoản: hiển thị riêng, không cộng vào số liệu tiền mặt
 const ckr=rows.filter(r=>r.ck_in||r.ck_to_cash),cb=sum(rows,'ck_bal'),
  ckk=[['Tiền CK vào',sum(rows,'ck_in'),'Tổng tiền khách chuyển khoản','⇣','teal'],['Rút tiền đưa vào két',sum(rows,'ck_to_cash'),'Cộng vào vốn tiền mặt để nhập hàng','⇡','red'],
   ['Số dư CK (lợi nhuận CK)',cb,'Chuyển về tài khoản cá nhân cuối tháng','▣','ind'],['Tổng LN ròng (tiền mặt + CK)',sum(rows,'net')+cb,'LN ròng tiền mặt + số dư CK','▲','org']],
  ckc=[['m','Tháng'],['ck_in','Tiền CK vào'],['ck_to_cash','Rút tiền đưa vào két'],['ck_bal','Số dư CK (lợi nhuận)']],
  ckt=ph?`<p class="sec ck">Chuyển khoản · tính riêng, không nằm trong két tiền mặt</p><div class="g4">${ckk.map(([l,v,s,i,c])=>`<div class="card kpi ckb"><div><small>${l}</small><b>${K(v)} ₫</b><span class="mut">${s}</span></div><div class="ib" style="background:color-mix(in srgb,var(--${c}) 18%,transparent);color:var(--${c})">${i}</div></div>`).join('')}</div>`:'',
  ckh=ph?`<div class="card ckb" style="margin-top:20px"><div class="hd"><span>Tổng kết chuyển khoản theo tháng</span><span class="mut" style="font-weight:400">Số dư CK phải bằng số dư trên app ngân hàng trước khi chuyển về tài khoản cá nhân</span></div><div class="sc"><table><tr>${ckc.map(c=>`<th>${c[1]}</th>`).join('')}</tr>${ckr.map(r=>`<tr>${ckc.map(c=>`<td class="${c[0]!='m'&&r[c[0]]<0?'dn':''}">${c[0]=='m'?esc(dd(r.m)):f(r[c[0]])}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${ckc.length}">Chưa có khoản chuyển khoản nào trong khoảng thời gian này.</td></tr>`}</table></div>
  <div class="pad mut" style="border-top:1px solid var(--line)">Số dư CK của tháng = Tiền CK vào − Rút tiền đưa vào két, được tính là lợi nhuận chuyển khoản của tháng đó. Tiền rút đưa vào két được cộng vào vốn tiền mặt (cột "Vốn từ CK"); khoản nhập hàng trả bằng tiền đó vẫn ghi ở Sổ Chi.</div></div>`:'';
 const first=Object.keys(me.T).find(k=>me.T[k].b==bz.id),rec=first?(await api(`/api/data/${first}?b=${bz.id}`)).slice(0,6):[];
 $('#mn').innerHTML=`<div class="top"><div><h2>${h<12?'Chào buổi sáng':h<18?'Chào buổi chiều':'Chào buổi tối'}, ${esc(me.name)}!</h2><p>Tình hình ${esc(bz.name)} của bạn.</p></div>
 ${ph?`<div class="fl"><select id="rg" aria-label="Khoảng thời gian"><option value="0">Tất cả các tháng</option><option value="6">6 tháng gần nhất</option><option value="3">3 tháng gần nhất</option><option value="m" hidden>Theo tháng đã chọn</option></select>
  <select id="mo" aria-label="Chọn tháng"><option value="">Chọn tháng…</option>${all.map(r=>r.m).reverse().map(m=>`<option value="${esc(m)}">Tháng ${esc(dd(m))}</option>`).join('')}</select></div>`:`<select id="rg">${all.map(r=>`<option value="${esc(r.m)}">Năm ${esc(r.m)}</option>`).join('')}</select>`}</div>
 ${ph?'<p class="sec">Tiền mặt · khớp với tiền trong két</p>':''}<div class="g4">${kh}</div>${ckt}<div class="g2"><div class="card"><div class="hd">${ph?'Doanh thu & lợi nhuận tiền mặt':'Thu, chi & công'} theo ${ph?'tháng':'năm'}</div><div class="st">${sts.map(([l,v])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div><div class="cv"><canvas id="c1"></canvas></div></div>
 <div class="card"><div class="hd">${ph?'Cơ cấu chi':'Phân bổ thu nhập năm '+esc(sel?.m||'')}</div><div class="cv"><canvas id="c2"></canvas></div></div></div>
 <div class="g2"><div style="min-width:0"><div class="card"><div class="hd">Tổng kết ${ph?'tiền mặt theo tháng':'theo năm'}</div><div class="sc"><table><tr>${cols.map(c=>`<th class="${c[2]?'':'x'}">${c[1]}</th>`).join('')}</tr>${rows.map(r=>`<tr>${cols.map(c=>`<td class="${c[0]!='m'&&r[c[0]]<0?'dn':''} ${c[2]?'':'x'}">${c[0]=='m'?esc(dd(r.m)):f(r[c[0]])}</td>`).join('')}</tr>`).join('')}</table></div></div>${ckh}</div>
 <div class="card"><div class="hd">Gần đây · ${esc(first?me.T[first].label:'')}</div>${rec.map(r=>`<div class="rc"><div>${esc(r.note||r.description||r.name||r.source||r.team||me.T[first].label)}<span>${esc(dd(Object.values(r)[2]))}</span></div><b>${f(r.amount??r.revenue)}</b></div>`).join('')||'<p class="pad">Chưa có dữ liệu</p>'}</div></div>`;
 $('#rg').value=ph?(mo?'m':range):sel?.m;$('#rg').onchange=e=>{if(ph){range=+e.target.value;mo=''}else yr=e.target.value;dash()};
 if(ph){$('#mo').value=mo;$('#mo').onchange=e=>{mo=e.target.value;dash()}}
 ch.forEach(c=>c.destroy());Chart.defaults.color='#878a99';Chart.defaults.borderColor='#2e3338';
 const ds=ph?[['Doanh thu','revenue','#0ab39c','bar'],['Lợi nhuận','profit','#299cdb','line'],['LN ròng','net','#f7b84b','line']]:[['Thu','income','#0ab39c','bar'],['Chi','expense','#f06548','bar'],['Công','labor','#f7b84b','bar'],['Lợi nhuận','p','#299cdb','bar']];
 const o={maintainAspectRatio:false,scales:{y:{ticks:{callback:v=>K(v)}}},plugins:{legend:{labels:{sort:(a,b)=>a.datasetIndex-b.datasetIndex}}}};
 const pie=ph?[['Nhập hàng',sum(rows,'purchase')],['Chi cá nhân',sum(rows,'personal')],['Chi cố định',sum(rows,'fixed')]]:[['Chi vật tư',sel?.expense||0],['Tiền công',sel?.labor||0],['Lợi nhuận',Math.max(sel?.p||0,0)]];
 ch=[new Chart($('#c1'),{data:{labels:rows.map(r=>dd(r.m)),datasets:ds.map(d=>({type:d[3],label:d[0],data:rows.map(r=>r[d[1]]),backgroundColor:d[2],borderColor:d[2],tension:.3,order:d[3]=='line'?0:1,pointRadius:rows.length==1&&d[3]=='line'?6:3}))},options:o}),
  new Chart($('#c2'),{type:'doughnut',data:{labels:pie.map(p=>p[0]),datasets:[{data:pie.map(p=>p[1]),backgroundColor:['#405189','#f7b84b','#0ab39c'],borderWidth:0}]},options:{maintainAspectRatio:false,cutout:'65%',plugins:{legend:{position:'bottom'}}}})]}
async function tbl(n){const t=me.T[n],adm=bz.role=='admin',hs=t.cols.some(c=>c[1]=='season'),lb=n=='cafe_labor',hm=!hs&&['date','month'].includes(t.cols[0][1]),op={};
 if(hs&&!ss[bz.id])ss[bz.id]=(await api('/api/settings?b='+bz.id)).season||String(new Date().getFullYear());
 const se=ss[bz.id];if(hs)cy=(await api(`/api/options?b=${bz.id}&f=season.years`)).map(o=>o.value);let d=await api(`/api/data/${n}?b=${bz.id}`);if(hs)d=d.filter(r=>r.season==se);
 const k0=t.cols[0][0],mk=r=>String(r[k0]).slice(0,7),ms=hm?[...new Set([...d.map(mk),pm])].sort().reverse():[];if(hm)d=d.filter(r=>mk(r)==pm);
 for(const c of t.cols)if(c[1].startsWith('opt'))op[c[0]]=await api(`/api/options?b=${bz.id}&f=${n}.${c[0]}`);
 const lab=Object.fromEntries(t.cols.map(c=>[c[0],c[2]])),ks=d[0]?Object.keys(d[0]).filter(k=>k!='id'&&k!='business_id'):t.cols.map(c=>c[0]);
 const inp=c=>c[1].startsWith('opt')?`<select name="${c[0]}" class="opt" ${c[1]=='optnum'?'data-num="1" ':''}${c[3]?'':'required '}aria-label="${esc(c[2])}"><option value="">${esc(c[2])}${c[3]?' (không bắt buộc)':''}…</option>${op[c[0]].map(o=>`<option value="${esc(o.value)}">${c[1]=='optnum'?f(o.value):esc(o.value)}</option>`).join('')}<option value="__new">＋ Thêm lựa chọn mới…</option>${op[c[0]].length?'<option value="__del">✕ Xóa bớt lựa chọn…</option>':''}</select>`
  :c[1].startsWith('sel')?`<select name="${c[0]}">${so(c).map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select>`
  :c[1]=='date'||c[1]=='month'?`<span class="dw"><input name="${c[0]}" data-d="${c[1]}" type="text" inputmode="numeric" maxlength="${c[1]=='date'?10:7}" placeholder="${c[3]?esc(c[2]):c[1]=='date'?'dd/mm/yyyy':'mm/yyyy'}" value="${c[3]?'':td(c[1])}" aria-label="${esc(c[2])}"${c[3]?' data-o="1"':' required'}><span class="calw"><button type="button" class="cal" aria-label="Chọn ${esc(c[2])} từ lịch">📅</button><input type="${c[1]}" class="hid" tabindex="-1" aria-hidden="true"></span></span>`
  :c[1]=='num'?`<input name="${c[0]}" placeholder="${esc(c[2])}${c[3]?' (nếu có)':''}" aria-label="${esc(c[2])}" type="text" inputmode="${c[0]=='kg'?'decimal':'numeric'}" data-n="${c[0]=='kg'?'dec':'int'}" autocomplete="off"${c[3]?' data-o="1"':' required'}>`
  :`<input name="${c[0]}" placeholder="${esc(c[2])}${c[3]?' (nếu có)':''}" aria-label="${esc(c[2])}" type="text" maxlength="200"${c[3]?'':' required'}>`;
 const form=adm?`<form id="fm">${t.cols.filter(c=>c[1]!='season').map(inp).join('')}<button class="pri" id="sb">Thêm dòng</button><button type="button" id="cx" class="hide">Hủy sửa</button></form>`:'';
 const ssel=r=>`<select data-s="${r.id}" aria-label="Mùa vụ">${yrs(r.season).map(y=>`<option${y==r.season?' selected':''}>${y}</option>`).join('')}</select>`;
 const cell=(r,k)=>n=='rental_rooms'&&k=='tenant'&&!r[k]?'<span class="mut">Phòng trống</span>':typeof r[k]=='number'?f1(r[k]):adm&&k=='season'?ssel(r):esc(dd(vi(t,k,r[k])));
 const tot=(a,k)=>a.reduce((x,r)=>x+(r[k]||0),0);let body;
 if(lb){const sm=`<div class="sum">Tổng mùa vụ ${esc(se)}: <b>${f1(tot(d,'kg'))} kí</b> · <b>${f(tot(d,'amount'))} ₫</b></div>`,G={};d.forEach(r=>(G[r.team||'Chưa có đội']??=[]).push(r));
  body=`<div class="card" style="margin-bottom:20px">${form.replace('</form>',sm+'</form>')||`<div class="pad" style="display:flex">${sm}</div>`}</div>`+(Object.entries(G).map(([tm,a],i)=>`<div class="card" id="g${i}" style="margin-bottom:20px"><div class="hd"><span>Đội ${esc(tm)} · Mùa vụ ${esc(se)}</span><button class="shot noimg" data-i="${i}" data-t="${esc(tm)}">Lưu ảnh</button></div><div class="sc"><table><tr><th>Ngày</th><th>Số kí</th><th>Đơn giá</th><th>Thành tiền</th>${adm?'<th class="noimg"></th>':''}</tr>${a.map(r=>`<tr><td>${esc(dd(r.work_date))}</td><td>${f1(r.kg)}</td><td>${f(r.unit_price)}</td><td>${f(r.amount)}</td>${adm?`<td class="noimg"><button data-e="${r.id}">Sửa</button><button data-id="${r.id}">Xóa</button></td>`:''}</tr>`).join('')}<tr style="font-weight:700;color:var(--hd)"><td>Tổng</td><td>${f1(tot(a,'kg'))} kí</td><td></td><td>${f(tot(a,'amount'))} ₫</td>${adm?'<td class="noimg"></td>':''}</tr></table></div></div>`).join('')||'<div class="card pad">Mùa vụ này chưa có dữ liệu công.</div>')}
 else if(!d.length&&hs)body=`<div class="card" style="margin-bottom:20px">${form}</div><div class="card pad">Mùa vụ này chưa có dữ liệu.</div>`;
 else{const rk=n=='rental_rooms',kk=rk?ks.filter(k=>k!='area'):ks;// phòng trọ: chia bảng theo dãy, bỏ cột dãy
  const tb=rows=>`<div class="sc"><table><tr>${kk.map(k=>`<th>${esc(lab[k]||({cost:'Giá vốn',amount:'Thành tiền'}[k]||k))}</th>`).join('')}${adm?'<th></th>':''}</tr>${rows.map(r=>`<tr>${kk.map(k=>`<td>${cell(r,k)}</td>`).join('')}${adm?`<td>${rk&&r.tenant?`<button class="pri" data-co="${r.id}">Trả phòng</button>`:''}<button data-e="${r.id}">Sửa</button><button data-id="${r.id}">Xóa</button></td>`:''}</tr>`).join('')||'<tr><td>Chưa có dữ liệu'+(adm?', hãy thêm dòng đầu tiên.':'.')+'</td></tr>'}</table></div>`;
  if(rk){const G={};d.forEach(r=>(G[r.area||'']??=[]).push(r));const ga=Object.keys(G).sort((a,b)=>a.localeCompare(b,'vi'));if(ra&&!ga.includes(ra))ra='';
   body=`${form?`<div class="card" style="margin-bottom:20px">${form}</div>`:''}`+(ga.filter(a=>!ra||a==ra).map(a=>{const rs=G[a],o=rs.filter(r=>r.tenant).length;
    return `<div class="card" style="margin-bottom:20px"><div class="hd"><span>${esc(a||'(Chưa có dãy)')}</span><span class="mut" style="font-weight:400">${rs.length} phòng · <span class="up">${o} đang thuê</span> · ${rs.length-o} trống</span></div>${tb(rs)}</div>`}).join('')||'<div class="card pad">Chưa có phòng nào'+(adm?', hãy thêm phòng đầu tiên ở form phía trên.':'.')+'</div>');
   op.areas=ga}
  else body=`<div class="card">${form}${tb(d)}</div>`}
 $('#mn').innerHTML=`<div class="top"><div><h2>${esc(t.label)}</h2><p>${esc(bz.name)} · ${adm?'Bạn có thể thêm, sửa và xóa dòng':'Tài khoản chỉ có quyền xem'}${hs&&adm?' · dòng mới tự gán theo mùa vụ đang chọn':''}</p>${t.hint?`<p class="hint">ⓘ ${esc(t.hint)}</p>`:''}</div>${hs?`<label>Mùa vụ <select id="se">${yrs(se).map(y=>`<option${y==se?' selected':''}>${y}</option>`).join('')}${adm?'<option value="__new">＋ Thêm năm khác…</option>':''}</select></label>`:''}${n=='rental_rooms'&&op.areas?.length>1?`<label>Dãy / Khu <select id="rar">${['',...op.areas].map(a=>`<option value="${esc(a)}"${a==ra?' selected':''}>${a?esc(a):'Tất cả dãy'}</option>`).join('')}</select></label>`:''}${hm?`<label>Tháng <select id="pm">${ms.map(m=>`<option value="${esc(m)}"${m==pm?' selected':''}>${esc(dd(m))}</option>`).join('')}</select></label>`:''}</div>`+body;
 if(hs)$('#se').onchange=async e=>{let v=e.target.value;if(v=='__new'){v=await prm('Thêm năm mùa vụ','',{label:'Năm (4 chữ số, ví dụ 2029)',max:4,check:x=>/^\d{4}$/.test(x.trim())?'':'Năm phải gồm đúng 4 chữ số'});if(v==null){tbl(n);return}v=v.trim();try{await api('/api/options','POST',{b:bz.id,f:'season.years',value:v})}catch(x){msg(x.message);tbl(n);return}}ss[bz.id]=v;if(adm)try{await api('/api/settings','POST',{b:bz.id,season:v})}catch(x){msg(x.message)}tbl(n)};
 if(hm)$('#pm').onchange=e=>{pm=e.target.value;tbl(n)};if($('#rar'))$('#rar').onchange=e=>{ra=e.target.value;tbl(n)};
 $d.querySelectorAll('.shot').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const cv=await html2canvas($('#g'+b.dataset.i),{backgroundColor:'#212529',scale:2,ignoreElements:e=>e.classList?.contains('noimg')}),a=$d.createElement('a');a.download=`cong-${b.dataset.t}-${se}.png`;a.href=cv.toDataURL('image/png');a.click()}catch(x){msg('Không chụp được ảnh: '+x.message)}b.disabled=false});
 if(adm){$d.querySelectorAll('select[data-s]').forEach(x=>x.onchange=async()=>{try{await api(`/api/data/${n}/${x.dataset.s}?b=${bz.id}`,'PATCH',{season:x.value});tbl(n)}catch(e){msg(e.message)}});
  $d.querySelectorAll('select.opt').forEach(x=>{x.dataset.pv=x.value;x.onfocus=()=>x.dataset.pv=x.value;x.addEventListener('change',()=>{if(!x.value.startsWith('__'))x.dataset.pv=x.value})});
  $d.querySelectorAll('select.opt').forEach(x=>x.onchange=async()=>{if(x.value=='__del'){optDel(x,n);return}if(x.value!='__new')return;const lb=x.getAttribute('aria-label')||'';let v=((await prm('Thêm lựa chọn mới',lb?`Thêm vào danh sách "${lb}".`:'',{label:x.dataset.num?'Giá trị (số, ví dụ 1.400)':'Tên lựa chọn',num:!!x.dataset.num,check:y=>!y.trim()?'Vui lòng nhập giá trị':x.dataset.num&&isNaN(pn(y))?'Vui lòng nhập số hợp lệ':''}))||'').trim();if(x.dataset.num&&v)v=String(pn(v));if(!v||(x.dataset.num&&isNaN(+v))){x.selectedIndex=0;return}try{await api('/api/options','POST',{b:bz.id,f:`${n}.${x.name}`,value:v});if(![...x.options].some(o=>o.value==v))x.add(new Option(x.dataset.num?f(v):v,v),x.options.length-1);x.value=v}catch(e){msg(e.message);x.selectedIndex=0}});
  $d.querySelectorAll('.dw').forEach(w=>{const tx=w.querySelector('[data-d]'),h=w.querySelector('.hid'),dt=tx.dataset.d=='date';
   if(h.type=='text'){w.querySelector('.calw').hidden=true;return} // trình duyệt không có lịch cho kiểu này: chỉ nhập tay
   const sync=()=>{const m=tx.value.match(dt?/^(\d{2})\/(\d{2})\/(\d{4})$/:/^(\d{2})\/(\d{4})$/);if(m)h.value=dt?`${m[3]}-${m[2]}-${m[1]}`:`${m[2]}-${m[1]}`};
   // ô lịch thật nằm trong suốt đè lên nút 📅: chạm trên điện thoại mở thẳng lịch của máy; bàn phím (Tab tới nút) dùng showPicker
   w.querySelector('.cal').onclick=()=>{sync();try{h.showPicker()}catch{h.focus()}};
   h.onpointerdown=h.onfocus=sync;h.onclick=()=>{try{h.showPicker()}catch{}};
   h.onchange=h.oninput=()=>{if(h.value)tx.value=dd(h.value)}});
  $d.querySelectorAll('input[data-n]').forEach(x=>x.oninput=nIn);
  $d.querySelectorAll('input[data-d]').forEach(x=>x.oninput=()=>{const v=x.value.replace(/\D/g,'');x.value=(x.dataset.d=='date'?[v.slice(0,2),v.slice(2,4),v.slice(4,8)]:[v.slice(0,2),v.slice(2,6)]).filter(Boolean).join('/')});
  let eid=null;
  if(n=='rental_rooms'){const fm=$('#fm'),E=fm.elements,fill=()=>{if(eid)return;const a=E.area.value,rs=d.filter(r=>(r.area||'')==a);if(!rs.length||a.startsWith('__'))return;
    const top=k=>{const c={};rs.forEach(r=>{if(r[k]!=null&&r[k]!=='')c[r[k]]=(c[r[k]]||0)+1});return Object.entries(c).sort((x,y)=>y[1]-x[1])[0]?.[0]};
    for(const k of['elec_price','water_price']){const v=top(k);if(v!=null&&[...E[k].options].some(o=>o.value==String(v)))E[k].value=String(v)}
    for(const k of['rent','other_fee']){const v=top(k),x=E[k];if(v!=null&&(!x.value||x.value==x.dataset.auto))x.value=x.dataset.auto=nf(String(v))}};// chỉ ghi đè số do máy tự điền, không đè số bạn đã gõ
   if(ra&&[...E.area.options].some(o=>o.value==ra)){E.area.value=ra;E.area.dataset.pv=ra;fill()}E.area.addEventListener('change',fill)}
  $('#fm').onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));
   for(const x of e.target.querySelectorAll('input[data-d]')){if(!x.value&&x.dataset.o){o[x.name]='';continue}const dt=x.dataset.d=='date',m=x.value.match(dt?/^(\d{2})\/(\d{2})\/(\d{4})$/:/^(\d{2})\/(\d{4})$/);
    const ok=m&&(dt?(q=>q.getMonth()==+m[2]-1&&q.getDate()==+m[1])(new Date(+m[3],+m[2]-1,+m[1])):+m[1]>=1&&+m[1]<=12);
    if(!ok){await msg('Vui lòng nhập đúng dạng '+(dt?'dd/mm/yyyy, ví dụ 05/12/2026':'mm/yyyy, ví dụ 12/2026'),{title:'Ngày chưa đúng'});x.focus();return}
    o[x.name]=dt?`${m[3]}-${m[2]}-${m[1]}`:`${m[2]}-${m[1]}`}
   for(const x of e.target.querySelectorAll('input[data-n]')){if(!x.value.trim()&&x.dataset.o){o[x.name]=null;continue}const v=pn(x.value);if(isNaN(v)){await msg('Vui lòng nhập số hợp lệ, ví dụ 1.250.000'+(x.dataset.n=='dec'?' hoặc 800,5':''),{title:'Số chưa đúng'});x.focus();return}o[x.name]=v}
   try{await api(eid?`/api/data/${n}/${eid}?b=${bz.id}`:`/api/data/${n}?b=${bz.id}`,eid?'PUT':'POST',o);if(hm)pm=String(o[t.cols[0][0]]).slice(0,7);tbl(n)}catch(x){msg(x.message)}};
  // Sửa: điền dữ liệu của dòng vào form phía trên, bấm "Lưu thay đổi" để cập nhật
  $('#cx').onclick=()=>tbl(n);
  $d.querySelectorAll('button[data-e]').forEach(b=>b.onclick=()=>{const r=d.find(x=>x.id==b.dataset.e),fm=$('#fm');if(!r)return;eid=r.id;
   for(const c of t.cols){if(c[1]=='season')continue;const el=fm.elements[c[0]];if(!el)continue;let v=r[c[0]]??'';
    if(c[1]=='date'||c[1]=='month')v=dd(String(v));
    else if(c[1]=='num')v=nf(String(v).replace('.',','));
    else if(c[1].startsWith('opt')){v=String(v);if(v&&![...el.options].some(o=>o.value==v))el.add(new Option(c[1]=='optnum'?f(v):v,v),el.options.length-1)}
    el.value=v}
   $('#sb').textContent='Lưu thay đổi';$('#cx').classList.remove('hide');$d.querySelectorAll('tr.ed').forEach(x=>x.classList.remove('ed'));b.closest('tr').classList.add('ed');fm.scrollIntoView({behavior:'smooth',block:'center'})});
  $d.querySelectorAll('[data-co]').forEach(b=>b.onclick=()=>checkout(+b.dataset.co));
  $d.querySelectorAll('button[data-id]').forEach(b=>b.onclick=async()=>{if(await ask('Xóa dòng này?','Dòng sẽ bị xóa vĩnh viễn, không khôi phục được.',{ok:'Xóa',danger:1})){try{await api(`/api/data/${n}/${b.dataset.id}?b=${bz.id}`,'DELETE');tbl(n)}catch(x){msg(x.message)}}})}}

// ================= PHÒNG TRỌ =================
let rm='',ra='';// tháng và dãy đang xem ở trang Hóa đơn tháng
const rsort=(a,b)=>String(a.area||'').localeCompare(String(b.area||''),'vi')||String(a.room).localeCompare(String(b.room),'vi',{numeric:true});
const nmo=m=>{const[y,x]=m.split('-').map(Number);return x==12?`${y+1}-01`:`${y}-${String(x+1).padStart(2,'0')}`};
const bAmt=x=>({e:x.elec_new-x.elec_old,w:x.water_new-x.water_old,ea:(x.elec_new-x.elec_old)*x.elec_price,wa:(x.water_new-x.water_old)*x.water_price,debt:x.total-x.paid,od:(x.old||[]).reduce((t,o)=>t+o.d,0),get due(){return this.debt+this.od}});// od = nợ các tháng trước, due = tổng còn nợ
const nInp=(name,ph,v='',o)=>`<input name="${name}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" type="text" inputmode="numeric" data-n="int" autocomplete="off" value="${esc(v)}"${o?'':' required'}>`;
async function bills(){const adm=bz.role=='admin';if(!rm)rm=curM();
 const R=await api(`/api/rental/bills?b=${bz.id}&m=${rm}`),areas=[...new Set(R.rooms.map(r=>r.area||''))].sort((a,b)=>a.localeCompare(b,'vi'));if(ra&&!areas.includes(ra))ra='';
 const inA=x=>!ra||(x.area||'')==ra,todo=R.rooms.filter(r=>r.tenant&&R.prev[r.id]&&inA(r)),B=R.bills.filter(inA).sort(rsort),ms=[...new Set([...R.months,curM(),nmo(curM()),rm])].sort().reverse();
 const tt=(k,L=B)=>L.reduce((a,x)=>a+(k=='debt'||k=='od'?bAmt(x)[k]:x[k]),0),nm=r=>`Phòng ${esc(r.room)}`;
 const tf=T=>T.map(r=>{const p=R.prev[r.id];return `<form class="rb" data-r="${r.id}"><div class="rbn"><b>${nm(r)}</b><span class="mut">${esc(r.tenant)}</span></div>
  ${nInp('elec_new',`Điện mới (cũ ${f(p.e)})`)}${nInp('water_new',`Nước mới (cũ ${f(p.w)})`)}${nInp('extra','Phát sinh ± (không bắt buộc)','',1)}<input name="note" placeholder="Ghi chú (không bắt buộc)" aria-label="Ghi chú" maxlength="200"><button class="pri">Lập hóa đơn</button></form>`}).join('');
 const tsum=L=>`Phải thu <b style="color:var(--hd)">${f(tt('total',L))}</b> · Đã thu <b class="up">${f(tt('paid',L))}</b> · Còn nợ tháng này <b class="dn">${f(tt('debt',L))}</b>${tt('od',L)?` · Nợ cũ <b class="dn">${f(tt('od',L))}</b>`:''}`;
 const TH='<tr><th>Phòng</th><th>Người thuê</th><th>Tiền tháng này</th><th>Nợ cũ</th><th>Đã thu</th><th>Còn nợ</th><th></th><th>Tiền phòng</th><th>Điện (số)</th><th>Tiền điện</th><th>Nước (khối)</th><th>Tiền nước</th><th>Phí khác</th><th>Phát sinh</th></tr>';
 // mỗi dãy một khung: phòng chưa lập hóa đơn (người có quyền sửa) + bảng hóa đơn của dãy
 const shown=areas.filter(a=>!ra||a==ra),card=a=>{const Bt=B.filter(x=>(x.area||'')==a),Tt=todo.filter(r=>(r.area||'')==a);if(!Bt.length&&!Tt.length)return '';
  return `<div class="card" style="margin-bottom:20px"><div class="hd"><span>${esc(a||'(Chưa có dãy)')} · ${Bt.length} hóa đơn</span>${Bt.length?`<span class="mut" style="font-weight:400">${tsum(Bt)}</span>`:''}</div>
  ${adm&&Tt.length?`<div class="rbh">Chưa lập hóa đơn · ${Tt.length} phòng</div>${tf(Tt)}`:''}${Bt.length?`<div class="sc"><table>${TH}${Bt.map(row).join('')}</table></div>`:''}</div>`};
 const row=x=>{const a=bAmt(x);return `<tr><td>${nm(x)}</td><td>${esc(x.tenant)}${x.final?' <span class="tag">Trả phòng</span>':''}</td><td><b>${f(x.total)}</b></td><td>${a.od?`<span class="dn" title="${esc(x.old.map(o=>dd(o.month)+': '+f(o.d)).join(', '))}">${f(a.od)}</span>`:'<span class="mut">0</span>'}</td><td>${f(x.paid)}</td><td>${a.due>0?`<b class="dn">${f(a.due)}</b>`:a.due<0?`<span class="up">Trả dư ${f(-a.due)}</span>`:'<span class="up">Đã đủ</span>'}</td>
  <td><button data-rc="${x.id}">Phiếu báo</button>${adm?`<button data-rp="${x.id}"${a.due>0?' class="pri"':''}>Thu tiền</button><button data-re="${x.id}">Sửa</button><button data-rd="${x.id}">Xóa</button>`:''}</td>
  <td>${f(x.rent)}</td><td>${f(x.elec_old)} → ${f(x.elec_new)} <span class="mut">(${f(a.e)})</span></td><td>${f(a.ea)}</td><td>${f(x.water_old)} → ${f(x.water_new)} <span class="mut">(${f(a.w)})</span></td><td>${f(a.wa)}</td><td>${f(x.other_fee)}</td><td${x.note?` title="${esc(x.note)}"`:''}>${f(x.extra)}</td></tr>`};
 const L=[['rent','Tiền phòng'],['elec_old','Điện cũ'],['elec_new','Điện mới'],['elec_price','Giá điện / số'],['water_old','Nước cũ'],['water_new','Nước mới'],['water_price','Giá nước / khối'],['other_fee','Phí khác'],['extra','Phát sinh ± (âm = giảm trừ)'],['paid','Đã thu']];
 $('#mn').innerHTML=`<div class="top"><div><h2>Hóa đơn tháng</h2><p>${esc(bz.name)} · ${adm?'Nhập chỉ số điện nước mới, hệ thống tự tính tiền':'Tài khoản chỉ có quyền xem'}</p><p class="hint">ⓘ Chỉ số cũ tự lấy từ hóa đơn tháng trước. Giá thuê, giá điện nước lấy từ Danh sách phòng lúc lập hóa đơn.</p></div>
 <div class="fl"><select id="rmo" aria-label="Tháng">${ms.map(m=>`<option value="${m}"${m==rm?' selected':''}>Tháng ${dd(m)}</option>`).join('')}</select>${areas.length>1?`<select id="rar" aria-label="Dãy"><option value="">Tất cả dãy</option>${areas.map(a=>`<option value="${esc(a)}"${a==ra?' selected':''}>${esc(a||'(Chưa có dãy)')}</option>`).join('')}</select>`:''}</div></div>
 ${adm?`<div class="card hide" id="rebox" style="margin-bottom:20px"><div class="hd" id="ret"></div><form id="ref" class="uf pad"><div class="ug">${L.map(([k,l])=>`<label>${l}<input name="${k}" type="text" inputmode="numeric" data-n="int" autocomplete="off"${k=='extra'?' data-neg="1"':''}></label>`).join('')}<label>Ghi chú<input name="note" maxlength="200"></label></div><div><button class="pri">Lưu thay đổi</button> <button type="button" id="recx">Hủy</button></div></form></div>`:''}
 ${!R.rooms.length?`<div class="card pad" style="margin-bottom:20px">Chưa có phòng nào. Hãy thêm phòng ở mục <b>Danh sách phòng</b> trước.</div>`:''}
 ${shown.length>1&&B.length?`<div class="card pad rbt" style="margin-bottom:20px"><b>Tháng ${dd(rm)} · tất cả dãy</b><span class="mut">${tsum(B)}</span></div>`:''}
 ${shown.map(card).join('')||(R.rooms.length?'<div class="card pad">Tháng này chưa có hóa đơn nào.</div>':'')}`;
 $('#rmo').onchange=e=>{rm=e.target.value;bills()};if($('#rar'))$('#rar').onchange=e=>{ra=e.target.value;bills()};
 $d.querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>receipt(R.bills.find(x=>x.id==b.dataset.rc),b));
 if(!adm)return;
 $d.querySelectorAll('input[data-n]').forEach(x=>x.oninput=nIn);
 const val=(x,neg)=>{const v=pn(x.value);if(isNaN(v)||(!neg&&v<0)){x.focus();throw new Error('Vui lòng nhập số hợp lệ, ví dụ 1.250')}return v};
 $d.querySelectorAll('form.rb').forEach(fm=>fm.onsubmit=async e=>{e.preventDefault();const E=fm.elements;
  try{await api(`/api/rental/bills?b=${bz.id}`,'POST',{room_id:+fm.dataset.r,month:rm,elec_new:val(E.elec_new),water_new:val(E.water_new),extra:E.extra.value.trim()?val(E.extra,1):0,note:E.note.value});bills()}catch(x){msg(x.message)}});
 let eb=null;const ef=$('#ref');
 $('#recx').onclick=()=>{$('#rebox').classList.add('hide');eb=null};
 $d.querySelectorAll('[data-re]').forEach(b=>b.onclick=()=>{eb=R.bills.find(x=>x.id==b.dataset.re);$('#ret').textContent=`Sửa hóa đơn ${eb.area?eb.area+' · ':''}Phòng ${eb.room} · tháng ${dd(rm)}`;
  L.forEach(([k])=>ef.elements[k].value=nf(String(eb[k]??0)));ef.elements.note.value=eb.note||'';$('#rebox').classList.remove('hide');$('#rebox').scrollIntoView({behavior:'smooth',block:'start'})});
 ef.onsubmit=async e=>{e.preventDefault();try{const o={note:ef.elements.note.value};L.forEach(([k])=>o[k]=val(ef.elements[k],k=='extra'));await api(`/api/rental/bills/${eb.id}?b=${bz.id}`,'PUT',o);bills()}catch(x){msg(x.message)}};
 $d.querySelectorAll('[data-rp]').forEach(b=>b.onclick=async()=>{const x=R.bills.find(y=>y.id==b.dataset.rp),A2=bAmt(x),dbt=A2.due;
  const v=await dlg({title:`Thu tiền · ${x.area?x.area+' · ':''}Phòng ${x.room}`,kind:'money',cancel:'Hủy',ok:'Xác nhận thu',
   html:`<div class="dlr"><div><span>Người thuê</span><b>${esc(x.tenant)}</b></div><div><span>Tiền tháng ${dd(x.month)}</span><b>${f(x.total)} ₫</b></div><div><span>Đã thu tháng này</span><b>${f(x.paid)} ₫</b></div>
   ${x.old.map(o=>`<div><span>Nợ tháng ${dd(o.month)}</span><b class="dn">${f(o.d)} ₫</b></div>`).join('')}<div class="dlt"><span>Tổng còn nợ</span><b class="${dbt>0?'dn':'up'}">${f(dbt)} ₫</b></div></div>`,
   input:{label:'Số tiền thu (₫)',num:1,value:dbt>0?nf(String(dbt)):'',hint:(A2.od?'Tiền thu được trừ vào nợ tháng cũ nhất trước, phần còn lại trừ vào tháng này. ':'')+'Nhập số âm nếu cần trả lại tiền hoặc sửa khoản thu nhầm.'},check:y=>{const a=pn(y);return isNaN(a)||!a?'Vui lòng nhập số tiền khác 0':''}});
  if(v==null)return;const a=pn(v);try{await api(`/api/rental/bills/${x.id}/pay?b=${bz.id}`,'POST',{amount:a});bills()}catch(e){msg(e.message)}});
 $d.querySelectorAll('[data-rd]').forEach(b=>b.onclick=async()=>{const x=R.bills.find(y=>y.id==b.dataset.rd);if(!await ask('Xóa hóa đơn?',`Hóa đơn tháng ${dd(rm)} của phòng ${x.room} (${x.tenant}) sẽ bị xóa, kể cả số tiền đã thu.`,{ok:'Xóa hóa đơn',danger:1}))return;try{await api(`/api/rental/bills/${x.id}?b=${bz.id}`,'DELETE');bills()}catch(e){msg(e.message)}})}
// Phiếu báo tiền phòng: vẽ thành ảnh để gửi Zalo (điện thoại: mở bảng chia sẻ; máy tính: tải ảnh về)
async function receipt(x,btn){const a=bAmt(x),ln=(l,v,s='')=>`<tr><td>${l}${s?`<div class="rs">${s}</div>`:''}</td><td>${f(v)}</td></tr>`,el=$d.createElement('div');el.className='rcp';
 el.innerHTML=`<h3>PHIẾU BÁO TIỀN PHÒNG</h3><p class="rs">Tháng ${dd(x.month)}</p><p><b>${x.area?esc(x.area)+' · ':''}Phòng ${esc(x.room)}</b><br>${esc(x.tenant)}</p><table>
 ${ln('Tiền phòng',x.rent)}${ln('Tiền điện',a.ea,`${f(x.elec_old)} → ${f(x.elec_new)} = ${f(a.e)} số × ${f(x.elec_price)}`)}${ln('Tiền nước',a.wa,`${f(x.water_old)} → ${f(x.water_new)} = ${f(a.w)} khối × ${f(x.water_price)}`)}
 ${x.other_fee?ln('Phí khác',x.other_fee):''}${x.extra?ln(x.extra<0?'Giảm trừ':'Phát sinh',x.extra,esc(x.note||'')):''}<tr class="rt"><td>TIỀN THÁNG ${dd(x.month)}</td><td>${f(x.total)} ₫</td></tr>
 ${x.paid?ln('Đã trả tháng này',x.paid):''}${x.old.map(o=>ln('Nợ tháng '+dd(o.month),o.d)).join('')}${x.paid||a.od?`<tr class="rt rd"><td>TỔNG CẦN THANH TOÁN</td><td>${f(Math.max(a.due,0))} ₫</td></tr>`:''}</table>${!x.extra&&x.note?`<p class="rs">${esc(x.note)}</p>`:''}`;
 imgShow(el,`phieu-bao-${x.room}-${x.month}.png`,btn)}
// Vẽ phần tử thành ảnh rồi hiện xem trước + Chia sẻ / Tải ảnh (dùng cho phiếu báo và phiếu thanh lý)
async function imgShow(el,name,btn){btn.disabled=true;$d.body.appendChild(el);
 try{const cv=await html2canvas(el,{backgroundColor:'#ffffff',scale:2}),bl=await new Promise(r=>cv.toBlob(r,'image/png')),fn=name.replace(/[^\w.\-]+/g,'_'),fl=new File([bl],fn,{type:'image/png'});
  // xem trước + nút Chia sẻ: điện thoại chỉ cho mở bảng chia sẻ ngay khi người dùng chạm, nên không gọi share() sau lúc vẽ ảnh
  const u=URL.createObjectURL(bl),pv=$d.createElement('div'),sh=navigator.canShare?.({files:[fl]});pv.id='pv';
  pv.innerHTML=`<div class="card"><img src="${u}" alt="Ảnh phiếu"><p class="mut">${sh?'Bấm Chia sẻ để gửi qua Zalo':'Trên điện thoại có thể nhấn giữ ảnh để lưu'}</p><div class="fl">${sh?'<button class="pri" data-a="s">Chia sẻ</button>':''}<button${sh?'':' class="pri"'} data-a="d">Tải ảnh</button><button data-a="x">Đóng</button></div></div>`;
  const close=()=>{pv.remove();URL.revokeObjectURL(u)};pv.onclick=e=>{if(e.target==pv)close()};
  pv.querySelector('[data-a=x]').onclick=close;
  pv.querySelector('[data-a=d]').onclick=()=>{const l=$d.createElement('a');l.download=fn;l.href=u;l.click()};
  if(sh)pv.querySelector('[data-a=s]').onclick=async()=>{try{await navigator.share({files:[fl]})}catch(e){if(e.name!='AbortError')msg('Không chia sẻ được: '+e.message)}};
  $d.body.appendChild(pv)}
 catch(e){msg('Không tạo được ảnh: '+e.message)}el.remove();btn.disabled=false}
// Tổng quan phòng trọ: theo tháng đang chọn + công nợ mọi tháng
function rdash({rooms,bills:all}){const h=new Date().getHours(),ms=[...new Set([...all.map(x=>x.m),curM()])].sort();if(mo&&!ms.includes(mo))mo=curM();
 const sel=mo?[mo]:range?ms.slice(-range):ms,pl=mo?'tháng '+dd(mo):range?range+' tháng gần nhất':'tất cả các tháng',B=all.filter(x=>sel.includes(x.m)),s=(a,k)=>a.reduce((t,x)=>t+(k=='debt'?x.total-x.paid:x[k]||0),0),rent=rooms.filter(r=>r.tenant).length,debts=Object.values(all.filter(x=>x.total-x.paid>0).reduce((g,x)=>{const o=g[x.room_id+'|'+x.tenant]??={...x,ms:[],d:0};o.ms.push(dd(x.m));o.d+=x.total-x.paid;if(x.m>o.m)Object.assign(o,{m:x.m,tenant:x.tenant});return g},{})).sort((a,b)=>b.d-a.d);
 const M=ms.map(m=>{const a=all.filter(x=>x.m==m);return{m,n:a.length,rent:s(a,'rent'),elec:s(a,'elec'),water:s(a,'water'),total:s(a,'total'),paid:s(a,'paid'),debt:s(a,'debt')}}).filter(r=>(r.n||r.m==mo)&&(mo||sel.includes(r.m)));// xem 1 tháng: bảng tổng kết vẫn hiện các tháng khác để so sánh
 const A=[...new Set(rooms.map(r=>r.area||''))].sort((a,b)=>a.localeCompare(b,'vi')).map(ar=>{const b=B.filter(x=>(x.area||'')==ar),rr=rooms.filter(r=>(r.area||'')==ar);return{ar,occ:`${rr.filter(r=>r.tenant).length}/${rr.length}`,total:s(b,'total'),paid:s(b,'paid'),debt:s(b,'debt')}});
 const kp=[['Phải thu '+pl,f(s(B,'total'))+' ₫','₫','teal'],['Đã thu',f(s(B,'paid'))+' ₫','✓','blue'],[mo?'Còn nợ tháng này':'Còn nợ '+pl,f(s(B,'debt'))+' ₫','!','red'],['Phòng đang thuê',`${rent} / ${rooms.length}`,'⌂','ind']];
 const sub=['',`${s(B,'total')?(s(B,'paid')/s(B,'total')*100).toFixed(0):0}% số phải thu`,`${B.filter(x=>x.total-x.paid>0).length} phòng chưa đóng đủ`,`${rooms.length-rent} phòng trống`];
 const tb=(cs,rows)=>`<div class="sc"><table><tr>${cs.map(c=>`<th>${c[1]}</th>`).join('')}</tr>${rows}</table></div>`;
 $('#mn').innerHTML=`<div class="top"><div><h2>${h<12?'Chào buổi sáng':h<18?'Chào buổi chiều':'Chào buổi tối'}, ${esc(me.name)}!</h2><p>Tình hình ${esc(bz.name)} của bạn.</p></div><div class="fl"><select id="rg" aria-label="Khoảng thời gian"><option value="0">Tất cả các tháng</option><option value="6">6 tháng gần nhất</option><option value="3">3 tháng gần nhất</option><option value="m" hidden>Theo tháng đã chọn</option></select><select id="mo" aria-label="Chọn tháng"><option value="">Chọn tháng…</option>${[...ms].reverse().map(m=>`<option value="${m}"${m==mo?' selected':''}>Tháng ${dd(m)}</option>`).join('')}</select></div></div>
 <div class="g4">${kp.map(([l,v,i,c],k)=>`<div class="card kpi"><div><small>${l}</small><b>${v}</b><span class="mut">${sub[k]}</span></div><div class="ib" style="background:color-mix(in srgb,var(--${c}) 18%,transparent);color:var(--${c})">${i}</div></div>`).join('')}</div>
 <div class="g2"><div class="card"><div class="hd">Phải thu & đã thu theo tháng</div><div class="cv"><canvas id="c1"></canvas></div></div>
 <div class="card"><div class="hd">Theo dãy · ${pl}</div>${tb([[0,'Dãy'],[0,'Đang thuê'],[0,'Phải thu'],[0,'Đã thu'],[0,'Còn nợ']],A.map(r=>`<tr><td>${esc(r.ar||'(Chưa có dãy)')}</td><td>${r.occ}</td><td>${f(r.total)}</td><td>${f(r.paid)}</td><td class="${r.debt>0?'dn':''}">${f(r.debt)}</td></tr>`).join('')||'<tr><td colspan="5">Chưa có phòng nào.</td></tr>')}</div></div>
 <div class="g2"><div class="card"><div class="hd">Tổng kết theo tháng</div>${tb([[0,'Tháng'],[0,'Số HĐ'],[0,'Tiền phòng'],[0,'Tiền điện'],[0,'Tiền nước'],[0,'Phải thu'],[0,'Đã thu'],[0,'Còn nợ']],[...M].reverse().map(r=>`<tr><td>${dd(r.m)}</td><td>${r.n}</td><td>${f(r.rent)}</td><td>${f(r.elec)}</td><td>${f(r.water)}</td><td>${f(r.total)}</td><td>${f(r.paid)}</td><td class="${r.debt>0?'dn':''}">${f(r.debt)}</td></tr>`).join(''))}</div>
 <div class="card"><div class="hd"><span>Còn nợ · mọi tháng</span><b class="dn">${f(s(debts,'d'))} ₫</b></div>${debts.map(x=>`<div class="rc"><div>${x.area?esc(x.area)+' · ':''}Phòng ${esc(x.room)} · ${esc(x.tenant)}<span>${x.ms.length>1?x.ms.length+' tháng: ':'Tháng '}${x.ms.join(', ')}</span></div><b class="dn">${f(x.d)}</b></div>`).join('')||'<p class="pad mut">Không có phòng nào còn nợ.</p>'}</div></div>`;
 $('#rg').value=mo?'m':range;$('#rg').onchange=e=>{range=+e.target.value;mo='';dash()};$('#mo').onchange=e=>{mo=e.target.value;dash()};
 ch.forEach(c=>c.destroy());Chart.defaults.color='#878a99';Chart.defaults.borderColor='#2e3338';const G=M.slice(-12);
 ch=[new Chart($('#c1'),{type:'bar',data:{labels:G.map(r=>dd(r.m)),datasets:[['Phải thu','total','#0ab39c'],['Đã thu','paid','#299cdb'],['Còn nợ','debt','#f06548']].map(([l,k,c])=>({label:l,data:G.map(r=>r[k]),backgroundColor:c}))},options:{maintainAspectRatio:false,scales:{y:{ticks:{callback:v=>K(v)}}}}})]}

// Xóa bớt lựa chọn của 1 ô chọn: liệt kê kèm số dòng đang dùng, xóa từng cái
async function optDel(x,n){const fld=`${n}.${x.name}`,lb=x.getAttribute('aria-label')||'',num=!!x.dataset.num,back=()=>{x.value=[...x.options].some(o=>o.value==x.dataset.pv)?x.dataset.pv:'';if(x.value.startsWith('__'))x.selectedIndex=0};
 let L;try{L=await api(`/api/options?b=${bz.id}&f=${encodeURIComponent(fld)}&use=1`)}catch(e){back();msg(e.message);return}
 const row=o=>`<div class="opr" data-v="${esc(o.value)}"><div><b>${num?f(o.value):esc(o.value)}</b><small>${o.n?`Đang dùng ở ${o.n} dòng`:'Chưa dùng'}</small></div><button type="button" class="dng sm">Xóa</button></div>`;
 await dlg({title:'Xóa bớt lựa chọn',kind:'warn',ok:'Xong',text:`Danh sách "${lb}". Xóa lựa chọn chỉ bỏ nó khỏi danh sách để chọn, các dòng đã ghi trước đó vẫn giữ nguyên.`,
  html:`<div class="opl">${L.map(row).join('')||'<p class="mut">Chưa có lựa chọn nào.</p>'}</div>`,
  init:o=>o.querySelectorAll('.opr button').forEach(b=>b.onclick=async()=>{const r=b.closest('.opr'),v=r.dataset.v,it=L.find(y=>y.value==v);
   if(!await ask('Xóa lựa chọn này?',`"${num?f(v):v}"${it.n?` đang dùng ở ${it.n} dòng; các dòng đó vẫn giữ nguyên, chỉ không chọn được nữa`:''}.`,{ok:'Xóa',danger:1}))return;
   try{await api('/api/options','DELETE',{b:bz.id,f:fld,value:v});r.remove();[...x.options].find(y=>y.value==v)?.remove();if(x.dataset.pv==v)x.dataset.pv=''}catch(e){msg(e.message)}})});
 if(![...x.options].some(y=>y.value&&!y.value.startsWith('__')))x.querySelector('option[value="__del"]')?.remove();back()}
// ================= TRẢ PHÒNG =================
const isoD=t=>{const m=String(t).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);return m&&(d=>d.getMonth()==+m[2]-1&&d.getDate()==+m[1])(new Date(+m[3],+m[2]-1,+m[1]))?`${m[3]}-${m[2]}-${m[1]}`:''};
async function checkout(id){const S=await api(`/api/rental/rooms/${id}/settle?b=${bz.id}`),r=S.room,dep=r.deposit||0,nm=`${r.area?r.area+' · ':''}Phòng ${r.room}`;
 const ni=(n,v='')=>`<input name="${n}" type="text" inputmode="numeric" data-n="int" autocomplete="off" value="${esc(v)}">`;
 const html=`<div class="dlr"><div><span>Người thuê</span><b>${esc(r.tenant)}</b></div>${r.move_in?`<div><span>Ngày vào</span><b>${dd(r.move_in)}</b></div>`:''}<div><span>Tiền cọc</span><b>${dep?f(dep)+' ₫':'Không có'}</b></div></div>
 <div class="dg"><label class="dll">Ngày trả phòng<input name="date" type="text" inputmode="numeric" maxlength="10" placeholder="dd/mm/yyyy" value="${td('date')}"></label>
 <label class="dck"><input type="checkbox" name="bill" checked> Lập hóa đơn tháng cuối (điện nước, tiền phòng đến ngày trả)</label>
 <div class="dg2" id="cob"><label class="dll">Điện cuối <small id="coe"></small>${ni('elec_new')}</label><label class="dll">Nước cuối <small id="cow"></small>${ni('water_new')}</label>
  <label class="dll"><span>Tiền phòng tháng cuối <button type="button" class="lnk" id="cop">Tính theo ngày ở</button></span>${ni('rent',nf(String(r.rent||0)))}</label><label class="dll">Phí khác${ni('other_fee',nf(String(r.other_fee||0)))}</label>
  <label class="dll s2">Khấu trừ / phát sinh ± <small>hư hỏng, vệ sinh… (số âm = giảm cho khách)</small>${ni('extra')}</label><p class="mut s2" id="con"></p></div>
 ${dep?`<label class="dck"><input type="checkbox" name="dep" checked> Trừ tiền cọc ${f(dep)} ₫ vào số phải trả</label>`:''}
 <label class="dll">Ghi chú<input name="note" maxlength="180" autocomplete="off"></label></div><div class="dlr dsum" id="cos"></div>`;
 let P={e:0,w:0},hasReg=false;
 const res=await dlg({title:'Trả phòng · '+nm,kind:'warn',html,wide:1,cancel:'Hủy',ok:'Xác nhận trả phòng',danger:1,
  init:o=>{const E=n=>o.querySelector(`[name=${n}]`),v=n=>{const x=E(n);return x&&x.value.trim()?pn(x.value):0};
   o.querySelectorAll('input[data-n]').forEach(x=>x.addEventListener('input',nIn));
   const sum=()=>{const bl=E('bill').checked,us=(k,o)=>E(k).value.trim()?Math.max(v(k)-o,0):0,bad=bl&&[['elec_new',P.e],['water_new',P.w]].some(([k,o])=>E(k).value.trim()&&v(k)<o),fin=bl?v('rent')+us('elec_new',P.e)*(r.elec_price||0)+us('water_new',P.w)*(r.water_price||0)+v('other_fee')+v('extra'):0,
     old=S.bills.reduce((t,x)=>t+Math.max(x.total-x.paid,0),0),due=(isNaN(fin)?0:fin)+old,use=E('dep')?.checked?Math.min(dep,Math.max(due,0)):0,left=due-use,back=E('dep')?.checked?dep-use:0;
    o.querySelector('#cos').innerHTML=`${bad?`<div><span class="dn">Chỉ số cuối nhỏ hơn chỉ số cũ, hãy kiểm tra lại</span></div>`:''}${bl?`<div><span>Tiền tháng cuối</span><b>${f(fin)} ₫</b></div>`:''}${old?`<div><span>Nợ các tháng trước</span><b class="dn">${f(old)} ₫</b></div>`:''}<div><span>Tổng phải trả</span><b>${f(due)} ₫</b></div>
     ${use?`<div><span>Trừ tiền cọc</span><b>− ${f(use)} ₫</b></div>`:''}<div class="dlt"><span>${left>0?'Khách còn phải trả':back>0?'Trả lại khách':'Kết quả'}</span><b class="${left>0?'dn':'up'}">${left>0?f(left)+' ₫':back>0?f(back)+' ₫':'Đã đủ'}</b></div>`};
   // chỉ số cũ và hóa đơn đã có của tháng trả phòng
   const upd=()=>{const d=isoD(E('date').value),m=(d||curM()+'-01').slice(0,7),pb=S.meters.filter(x=>x.month<=m).at(-1);P=pb?{e:pb.e,w:pb.w}:{e:r.elec_start||0,w:r.water_start||0};
    o.querySelector('#coe').textContent=`(cũ ${f(P.e)})`;o.querySelector('#cow').textContent=`(cũ ${f(P.w)})`;
    const h=S.bills.some(x=>x.month==m&&!x.final);if(h!=hasReg){hasReg=h;E('rent').value=nf(String(h?0:r.rent||0));E('other_fee').value=nf(String(h?0:r.other_fee||0))}
    o.querySelector('#con').textContent=h?`Tháng ${dd(m)} đã có hóa đơn (đã tính đủ tiền phòng tháng này), nên tiền phòng và phí khác ở đây để 0, chỉ tính điện nước dùng thêm.`:'';sum()};
   E('date').oninput=()=>{const x=E('date'),d=x.value.replace(/\D/g,'');x.value=[d.slice(0,2),d.slice(2,4),d.slice(4,8)].filter(Boolean).join('/');upd()};
   E('bill').onchange=()=>{o.querySelector('#cob').classList.toggle('hide',!E('bill').checked);sum()};
   o.querySelectorAll('input').forEach(x=>x.addEventListener('input',sum));if(E('dep'))E('dep').onchange=sum;
   o.querySelector('#cop').onclick=()=>{const d=isoD(E('date').value);if(!d){E('date').focus();return}const[y,mm,dy]=d.split('-').map(Number),dim=new Date(y,mm,0).getDate(),st=r.move_in&&r.move_in.slice(0,7)==d.slice(0,7)?+r.move_in.slice(8):1,n=Math.max(dy-st+1,0);
    E('rent').value=nf(String(Math.round((r.rent||0)*n/dim/1000)*1000));o.querySelector('#con').textContent=`Tính ${n}/${dim} ngày × ${f(r.rent)} ₫, làm tròn nghìn.`;sum()};
   upd();setTimeout(()=>E('elec_new').focus(),50)},
  get:o=>{const E=n=>o.querySelector(`[name=${n}]`),d=isoD(E('date').value);if(!d)throw 'Ngày trả phòng chưa đúng dạng dd/mm/yyyy';
   const b={date:d,bill:E('bill').checked,use_deposit:!!E('dep')?.checked,note:E('note').value};
   if(b.bill){for(const[k,l,neg]of[['elec_new','Điện cuối'],['water_new','Nước cuối'],['rent','Tiền phòng tháng cuối'],['other_fee','Phí khác'],['extra','Khấu trừ',1]]){const x=E(k).value.trim(),n=x?pn(x):(k=='elec_new'||k=='water_new'?NaN:0);
     if(isNaN(n)||(!neg&&n<0))throw `${l}: vui lòng nhập số hợp lệ`;b[k]=n}
    if(b.elec_new<P.e)throw `Điện cuối (${f(b.elec_new)}) nhỏ hơn chỉ số cũ (${f(P.e)})`;if(b.water_new<P.w)throw `Nước cuối (${f(b.water_new)}) nhỏ hơn chỉ số cũ (${f(P.w)})`}
   return b}});
 if(!res)return;try{await api(`/api/rental/rooms/${id}/checkout?b=${bz.id}`,'POST',res);await msg(`${nm} đã trả phòng và chuyển thành phòng trống. Xem lại và lưu phiếu thanh lý ở mục Lịch sử trả phòng.`,{kind:'ok',title:'Đã trả phòng'});view='rco';nav();render()}catch(e){msg(e.message)}}
// Lịch sử trả phòng + phiếu thanh lý
async function rco(){const adm=bz.role=='admin',C=await api(`/api/rental/checkouts?b=${bz.id}`);
 const res=c=>c.remain>0?`<span class="dn">Khách còn nợ ${f(c.remain)}</span>`:c.refund>0?`<span class="up">Trả lại khách ${f(c.refund)}</span>`:'<span class="mut">Đã đủ</span>';
 $('#mn').innerHTML=`<div class="top"><div><h2>Lịch sử trả phòng</h2><p>${esc(bz.name)} · Bấm "Trả phòng" ở mục Danh sách phòng để thanh lý phòng đang thuê</p></div></div>
 <div class="card"><div class="sc"><table><tr><th>Ngày trả</th><th>Phòng</th><th>Người thuê</th><th>Kết quả</th><th></th><th>Ngày vào</th><th>Tổng phải trả</th><th>Tiền cọc</th><th>Trừ cọc</th></tr>
 ${C.map(c=>`<tr><td>${dd(c.out_date)}</td><td>${c.area?esc(c.area)+' · ':''}Phòng ${esc(c.room)}</td><td>${esc(c.tenant)}</td><td>${res(c)}</td><td><button data-cp="${c.id}">Phiếu thanh lý</button>${adm&&c.can_undo?`<button data-cu="${c.id}">Hoàn tác</button>`:''}</td><td>${esc(dd(c.move_in||''))}</td><td>${f(c.due)}</td><td>${f(c.deposit)}</td><td>${f(c.dep_used)}</td></tr>`).join('')||'<tr><td colspan="9">Chưa có lần trả phòng nào.</td></tr>'}</table></div></div>`;
 $d.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>{const c=C.find(x=>x.id==b.dataset.cp),ln=(l,v,s='',k='')=>`<tr${k?` class="${k}"`:''}><td>${l}${s?`<div class="rs">${s}</div>`:''}</td><td>${typeof v=='number'?f(v)+(k?' ₫':''):v}</td></tr>`,el=$d.createElement('div');el.className='rcp';
  const fin=c.bill_id?c.b_total:0,old=c.due-fin;
  el.innerHTML=`<h3>PHIẾU THANH LÝ TRẢ PHÒNG</h3><p class="rs">Ngày ${dd(c.out_date)}</p><p><b>${c.area?esc(c.area)+' · ':''}Phòng ${esc(c.room)}</b><br>${esc(c.tenant)}${c.move_in?`<br><span class="rs">Thuê từ ${dd(c.move_in)} đến ${dd(c.out_date)}</span>`:''}</p><table>
  ${c.bill_id?ln('Tiền phòng tháng cuối',c.b_rent)+ln('Tiền điện',(c.elec_new-c.elec_old)*c.elec_price,`${f(c.elec_old)} → ${f(c.elec_new)} = ${f(c.elec_new-c.elec_old)} số × ${f(c.elec_price)}`)+ln('Tiền nước',(c.water_new-c.water_old)*c.water_price,`${f(c.water_old)} → ${f(c.water_new)} = ${f(c.water_new-c.water_old)} khối × ${f(c.water_price)}`)+(c.other_fee?ln('Phí khác',c.other_fee):'')+(c.extra?ln(c.extra<0?'Giảm trừ':'Khấu trừ / phát sinh',c.extra,esc(c.note||'')):''):''}
  ${old>0.5?ln('Nợ các tháng trước',old):''}${ln('TỔNG PHẢI TRẢ',c.due,'','rt')}${c.deposit?ln('Tiền cọc',c.dep_used?c.deposit:f(c.deposit)+' (không trừ)')+(c.dep_used?ln('Trừ vào tiền cọc','− '+f(c.dep_used)):''):''}
  ${c.remain>0?ln('KHÁCH CÒN PHẢI TRẢ',c.remain,'','rt rd'):c.refund>0?ln('TRẢ LẠI KHÁCH',c.refund,'','rt rg'):ln('ĐÃ THANH TOÁN ĐỦ','','','rt')}</table>${c.note&&!c.extra?`<p class="rs">${esc(c.note)}</p>`:''}`;
  imgShow(el,`thanh-ly-${c.room}-${c.out_date}.png`,b)});
 $d.querySelectorAll('[data-cu]').forEach(b=>b.onclick=async()=>{const c=C.find(x=>x.id==b.dataset.cu);
  if(!await ask('Hoàn tác trả phòng?',`${c.tenant} sẽ quay lại phòng ${c.room}. Hóa đơn trả phòng bị xóa và tiền cọc đã trừ được hoàn lại như trước khi trả phòng.`,{ok:'Hoàn tác'}))return;
  try{await api(`/api/rental/checkouts/${c.id}/undo?b=${bz.id}`,'POST');rco()}catch(e){msg(e.message)}})}

// ================= ĐỔI MẬT KHẨU =================
function passPage(){$('#mn').innerHTML=`<div class="top"><div><h2>Đổi mật khẩu</h2><p>${esc(me.email)} · Sau khi đổi, các thiết bị khác đang đăng nhập tài khoản này sẽ bị đăng xuất.</p></div></div><div class="card pad" style="max-width:440px">${pwForm('p')}</div>`;
 bindPw('p',()=>{$('#pe').textContent='';msg('Các thiết bị khác đang đăng nhập tài khoản này đã được đăng xuất.',{kind:'ok',title:'Đã đổi mật khẩu'})})}

// ================= QUẢN LÝ NGƯỜI DÙNG (chỉ quản trị hệ thống) =================
const RL={admin:'Xem & sửa',viewer:'Chỉ xem'},ts=s=>s?s.replace(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2}).*$/,'$3/$2/$1 $4'):'';
const showPw=(email,pw)=>dlg({title:'Mật khẩu tạm',kind:'key',ok:'Đã lưu mật khẩu',text:`Mật khẩu tạm của ${email}. Mật khẩu chỉ hiện 1 lần: hãy sao chép và gửi riêng cho người dùng. Họ sẽ phải đổi mật khẩu ở lần đăng nhập đầu tiên.`,
 html:`<div class="dlpw"><code>${esc(pw)}</code><button type="button" class="cp">Sao chép</button></div>`,init:o=>o.querySelector('.cp').onclick=async e=>{try{await navigator.clipboard.writeText(pw);e.target.textContent='Đã chép ✓'}catch{getSelection().selectAllChildren(o.querySelector('code'))}}});
async function users(){const{me:my,businesses:B,users:U}=await api('/api/users');let eu=null;
 const perm=(u,b)=>u.is_admin?'<span class="mut">Toàn quyền</span>':u.roles[b.id]?`<span class="${u.roles[b.id]=='admin'?'up':''}">${RL[u.roles[b.id]]}</span>`:'<span class="mut">Không truy cập</span>';
 const row=u=>`<tr${u.is_active?'':' class="off"'}><td>${esc(u.name)}${u.id==my?' <span class="tag">bạn</span>':''}</td><td>${esc(u.email)}</td><td>${u.is_active?'<span class="up">Hoạt động</span>':'<span class="dn">Đã khóa</span>'}${u.must_change?'<br><small class="mut">Chờ đổi mật khẩu</small>':''}</td><td>${u.is_admin?'✔':''}</td>${B.map(b=>`<td>${perm(u,b)}</td>`).join('')}<td class="mut">${esc(ts(u.last_login))||'Chưa đăng nhập'}</td><td><button data-ue="${u.id}">Sửa</button>${u.id!=my?`<button data-ur="${u.id}">Đặt lại mật khẩu</button><button data-ud="${u.id}">Xóa</button>`:''}</td></tr>`;
 $('#mn').innerHTML=`<div class="top"><div><h2>Quản lý người dùng</h2><p>Tạo tài khoản, khóa / mở khóa và cấp quyền xem hoặc sửa cho từng mảng kinh doanh.</p></div><button class="pri" id="uadd">＋ Thêm người dùng</button></div>
 <div class="card hide" id="ubox" style="margin-bottom:20px"><div class="hd" id="ut">Thêm người dùng</div><form id="uf" class="uf">
  <div class="ug"><label>Họ tên<input name="name" maxlength="60" autocomplete="off" required></label><label>Email đăng nhập<input name="email" type="email" maxlength="120" autocomplete="off" required></label></div>
  <div class="ug"><label class="ck"><input type="checkbox" name="is_active" checked> Đang hoạt động (bỏ chọn để khóa tài khoản)</label><label class="ck"><input type="checkbox" name="is_admin"> Quản trị hệ thống: toàn quyền mọi mảng và quản lý người dùng</label></div>
  <div id="ur"><p class="mut" style="margin:4px 0 8px">Quyền theo mảng kinh doanh</p><div class="ug">${B.map(b=>`<label>${esc(b.name)}<select name="r${b.id}"><option value="">Không truy cập</option><option value="viewer">Chỉ xem</option><option value="admin">Xem & sửa</option></select></label>`).join('')}</div></div>
  <p class="mut" id="uhint" style="margin:10px 0">Mật khẩu tạm được tạo ngẫu nhiên và hiện 1 lần sau khi lưu. Người dùng phải đổi mật khẩu ở lần đăng nhập đầu tiên.</p>
  <div><button class="pri" id="usb">Tạo người dùng</button> <button type="button" id="ucx">Hủy</button></div></form></div>
 <div class="card"><div class="sc"><table class="ut"><tr><th>Họ tên</th><th>Email</th><th>Trạng thái</th><th>Quản trị</th>${B.map(b=>`<th>${esc(b.name)}</th>`).join('')}<th>Đăng nhập gần nhất</th><th></th></tr>${U.map(row).join('')}</table></div></div>`;
 const fm=$('#uf'),box=$('#ubox'),adm=()=>{const a=fm.elements.is_admin.checked;$('#ur').classList.toggle('dim',a);B.forEach(b=>fm.elements['r'+b.id].disabled=a)};
 fm.elements.is_admin.onchange=adm;
 const open=u=>{eu=u||null;fm.reset();$('#ut').textContent=u?'Sửa người dùng: '+u.name:'Thêm người dùng';$('#usb').textContent=u?'Lưu thay đổi':'Tạo người dùng';$('#uhint').classList.toggle('hide',!!u);
  if(u){fm.elements.name.value=u.name;fm.elements.email.value=u.email;fm.elements.is_active.checked=!!u.is_active;fm.elements.is_admin.checked=!!u.is_admin;B.forEach(b=>fm.elements['r'+b.id].value=u.roles[b.id]||'')}
  const self=u&&u.id==my;fm.elements.is_active.disabled=self;fm.elements.is_admin.disabled=self;
  adm();box.classList.remove('hide');$d.querySelectorAll('tr.ed').forEach(x=>x.classList.remove('ed'));box.scrollIntoView({behavior:'smooth',block:'start'});fm.elements.name.focus()};
 $('#uadd').onclick=()=>open();$('#ucx').onclick=()=>{box.classList.add('hide');eu=null};
 fm.onsubmit=async e=>{e.preventDefault();const E=fm.elements,body={name:E.name.value,email:E.email.value,is_active:E.is_active.checked,is_admin:E.is_admin.checked,roles:Object.fromEntries(B.map(b=>[b.id,E['r'+b.id].value]))};
  try{if(eu)await api('/api/users/'+eu.id,'PUT',body);else{const r=await api('/api/users','POST',body);await showPw(body.email,r.password)}
   if(eu&&eu.id==my){me=await api('/api/me');init();return}users()}catch(x){msg(x.message)}};
 $d.querySelectorAll('[data-ue]').forEach(b=>b.onclick=()=>{open(U.find(u=>u.id==b.dataset.ue));b.closest('tr').classList.add('ed')});
 $d.querySelectorAll('[data-ur]').forEach(b=>b.onclick=async()=>{const u=U.find(x=>x.id==b.dataset.ur);if(!await ask('Đặt lại mật khẩu?',`Đặt lại mật khẩu cho ${u.email}. Mật khẩu cũ sẽ hết hiệu lực và người dùng bị đăng xuất khỏi mọi thiết bị.`,{ok:'Đặt lại'}))return;
  try{const r=await api(`/api/users/${u.id}/reset`,'POST');await showPw(u.email,r.password);users()}catch(x){msg(x.message)}});
 $d.querySelectorAll('[data-ud]').forEach(b=>b.onclick=async()=>{const u=U.find(x=>x.id==b.dataset.ud);if(!await ask('Xóa tài khoản?',`Tài khoản ${u.email} sẽ bị xóa vĩnh viễn. Nếu chỉ muốn tạm ngưng, hãy bấm Sửa và bỏ chọn "Đang hoạt động".`,{ok:'Xóa tài khoản',danger:1}))return;
  try{await api('/api/users/'+u.id,'DELETE');users()}catch(x){msg(x.message)}})}
init();
