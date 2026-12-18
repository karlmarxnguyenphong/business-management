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
 $('#bs').innerHTML=me.businesses.map(b=>`<option value="${b.id}">${esc(b.name)} · ${b.role=='admin'?'xem & sửa':'chỉ xem'}</option>`).join('');$('#bs').classList.toggle('hide',!me.businesses.length);
 if(bz&&me.businesses.some(b=>b.id==bz.id))$('#bs').value=bz.id;pick()}
$('#lf').onsubmit=async e=>{e.preventDefault();$('#le').textContent='';const btn=$('#go');btn.disabled=true;
 try{await api('/api/login','POST',{email:$('#em').value,password:$('#pw').value});$('#pw').value='';view='dash';init()}catch(x){$('#le').textContent=x.message}btn.disabled=false};
const logout=async()=>{try{await api('/api/logout','POST')}catch{}location.reload()};
$('#out').onclick=logout;
$('#bs').onchange=()=>{view='dash';pick()};
$('#mb').onclick=()=>$d.body.classList.toggle(innerWidth<992?'open':'col');$('#ov').onclick=()=>$d.body.classList.remove('open');
function pick(){bz=me.businesses.find(b=>b.id==$('#bs').value)||null;nav();render()}
function nav(){const ts=bz?Object.entries(me.T).filter(([,t])=>t.b==bz.id):[];
 $('#nv').innerHTML=(bz?`<p>MENU</p><a data-v="dash">◔ Tổng quan</a>${ts.length?'<p>SỔ SÁCH</p>':''}`+ts.map(([n,t])=>`<a data-v="${n}">▤ ${esc(t.label)}</a>`).join(''):'')
  +(me.is_admin?'<p>QUẢN TRỊ</p><a data-v="users">👥 Người dùng</a>':'')+'<p>TÀI KHOẢN</p><a data-v="pass">🔑 Đổi mật khẩu</a>';
 $d.querySelectorAll('#nv a').forEach(a=>{a.classList.toggle('on',a.dataset.v==view);a.tabIndex=0;a.onkeydown=e=>{if(e.key=='Enter')a.click()};a.onclick=()=>{view=a.dataset.v;$d.body.classList.remove('open');nav();render()}})}
// Mở trang Tổng quan: mặc định xem tháng hiện tại
const curM=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const render=()=>view=='users'&&me.is_admin?users():view=='pass'?passPage():!bz?none():view!='dash'&&me.T[view]?.b==bz.id?tbl(view):(view!='dash'&&(view='dash',nav()),range=0,mo=curM(),dash());
const none=()=>{$('#mn').innerHTML='<div class="card pad">Tài khoản của bạn chưa được cấp quyền truy cập mảng kinh doanh nào. Vui lòng liên hệ quản trị viên.</div>'};
const sum=(r,k)=>r.reduce((a,x)=>a+(x[k]||0),0);
async function dash(){let {type,rows:all}=await api('/api/dashboard?b='+bz.id);const ph=type=='pharmacy';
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
  ckh=ph?`<div class="card ckb" style="margin-bottom:20px"><div class="hd"><span>Tổng kết chuyển khoản theo tháng</span><span class="mut" style="font-weight:400">Số dư CK phải bằng số dư trên app ngân hàng trước khi chuyển về tài khoản cá nhân</span></div><div class="sc"><table><tr>${ckc.map(c=>`<th>${c[1]}</th>`).join('')}</tr>${ckr.map(r=>`<tr>${ckc.map(c=>`<td class="${c[0]!='m'&&r[c[0]]<0?'dn':''}">${c[0]=='m'?esc(dd(r.m)):f(r[c[0]])}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${ckc.length}">Chưa có khoản chuyển khoản nào trong khoảng thời gian này.</td></tr>`}</table></div>
  <div class="pad mut" style="border-top:1px solid var(--line)">Số dư CK của tháng = Tiền CK vào − Rút tiền đưa vào két, được tính là lợi nhuận chuyển khoản của tháng đó. Tiền rút đưa vào két được cộng vào vốn tiền mặt (cột "Vốn từ CK"); khoản nhập hàng trả bằng tiền đó vẫn ghi ở Sổ Chi.</div></div>`:'';
 const first=Object.keys(me.T).find(k=>me.T[k].b==bz.id),rec=first?(await api(`/api/data/${first}?b=${bz.id}`)).slice(0,6):[];
 $('#mn').innerHTML=`<div class="top"><div><h2>${h<12?'Chào buổi sáng':h<18?'Chào buổi chiều':'Chào buổi tối'}, ${esc(me.name)}!</h2><p>Tình hình ${esc(bz.name)} của bạn.</p></div>
 ${ph?`<div class="fl"><select id="rg" aria-label="Khoảng thời gian"><option value="0">Tất cả các tháng</option><option value="6">6 tháng gần nhất</option><option value="3">3 tháng gần nhất</option><option value="m" hidden>Theo tháng đã chọn</option></select>
  <select id="mo" aria-label="Chọn tháng"><option value="">Chọn tháng…</option>${all.map(r=>r.m).reverse().map(m=>`<option value="${esc(m)}">Tháng ${esc(dd(m))}</option>`).join('')}</select></div>`:`<select id="rg">${all.map(r=>`<option value="${esc(r.m)}">Năm ${esc(r.m)}</option>`).join('')}</select>`}</div>
 ${ph?'<p class="sec">Tiền mặt · khớp với tiền trong két</p>':''}<div class="g4">${kh}</div>${ckt}<div class="g2"><div class="card"><div class="hd">${ph?'Doanh thu & lợi nhuận tiền mặt':'Thu, chi & công'} theo ${ph?'tháng':'năm'}</div><div class="st">${sts.map(([l,v])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div><div class="cv"><canvas id="c1"></canvas></div></div>
 <div class="card"><div class="hd">${ph?'Cơ cấu chi':'Phân bổ thu nhập năm '+esc(sel?.m||'')}</div><div class="cv"><canvas id="c2"></canvas></div></div></div>
 <div class="g2"><div class="card"><div class="hd">Tổng kết ${ph?'tiền mặt theo tháng':'theo năm'}</div><div class="sc"><table><tr>${cols.map(c=>`<th class="${c[2]?'':'x'}">${c[1]}</th>`).join('')}</tr>${rows.map(r=>`<tr>${cols.map(c=>`<td class="${c[0]!='m'&&r[c[0]]<0?'dn':''} ${c[2]?'':'x'}">${c[0]=='m'?esc(dd(r.m)):f(r[c[0]])}</td>`).join('')}</tr>`).join('')}</table></div></div>
 <div class="card"><div class="hd">Gần đây · ${esc(first?me.T[first].label:'')}</div>${rec.map(r=>`<div class="rc"><div>${esc(r.note||r.description||r.name||r.source||r.team||me.T[first].label)}<span>${esc(dd(Object.values(r)[2]))}</span></div><b>${f(r.amount??r.revenue)}</b></div>`).join('')||'<p class="pad">Chưa có dữ liệu</p>'}</div></div>${ckh}`;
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
 const inp=c=>c[1].startsWith('opt')?`<select name="${c[0]}" class="opt" ${c[1]=='optnum'?'data-num="1" ':''}${c[3]?'':'required '}aria-label="${esc(c[2])}"><option value="">${esc(c[2])}${c[3]?' (không bắt buộc)':''}…</option>${op[c[0]].map(o=>`<option value="${esc(o.value)}">${c[1]=='optnum'?f(o.value):esc(o.value)}</option>`).join('')}<option value="__new">＋ Thêm lựa chọn mới…</option></select>`
  :c[1].startsWith('sel')?`<select name="${c[0]}">${so(c).map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select>`
  :c[1]=='date'||c[1]=='month'?`<span class="dw"><input name="${c[0]}" data-d="${c[1]}" type="text" inputmode="numeric" maxlength="${c[1]=='date'?10:7}" placeholder="${c[1]=='date'?'dd/mm/yyyy':'mm/yyyy'}" value="${td(c[1])}" aria-label="${esc(c[2])}" required><span class="calw"><button type="button" class="cal" aria-label="Chọn ${esc(c[2])} từ lịch">📅</button><input type="${c[1]}" class="hid" tabindex="-1" aria-hidden="true"></span></span>`
  :c[1]=='num'?`<input name="${c[0]}" placeholder="${esc(c[2])}" aria-label="${esc(c[2])}" type="text" inputmode="${c[0]=='kg'?'decimal':'numeric'}" data-n="${c[0]=='kg'?'dec':'int'}" autocomplete="off" required>`
  :`<input name="${c[0]}" placeholder="${esc(c[2])}" aria-label="${esc(c[2])}" type="text" maxlength="200" required>`;
 const form=adm?`<form id="fm">${t.cols.filter(c=>c[1]!='season').map(inp).join('')}<button class="pri" id="sb">Thêm dòng</button><button type="button" id="cx" class="hide">Hủy sửa</button></form>`:'';
 const ssel=r=>`<select data-s="${r.id}" aria-label="Mùa vụ">${yrs(r.season).map(y=>`<option${y==r.season?' selected':''}>${y}</option>`).join('')}</select>`;
 const cell=(r,k)=>typeof r[k]=='number'?f1(r[k]):adm&&k=='season'?ssel(r):esc(dd(vi(t,k,r[k])));
 const tot=(a,k)=>a.reduce((x,r)=>x+(r[k]||0),0);let body;
 if(lb){const sm=`<div class="sum">Tổng mùa vụ ${esc(se)}: <b>${f1(tot(d,'kg'))} kí</b> · <b>${f(tot(d,'amount'))} ₫</b></div>`,G={};d.forEach(r=>(G[r.team||'Chưa có đội']??=[]).push(r));
  body=`<div class="card" style="margin-bottom:20px">${form.replace('</form>',sm+'</form>')||`<div class="pad" style="display:flex">${sm}</div>`}</div>`+(Object.entries(G).map(([tm,a],i)=>`<div class="card" id="g${i}" style="margin-bottom:20px"><div class="hd"><span>Đội ${esc(tm)} · Mùa vụ ${esc(se)}</span><button class="shot noimg" data-i="${i}" data-t="${esc(tm)}">Lưu ảnh</button></div><div class="sc"><table><tr><th>Ngày</th><th>Số kí</th><th>Đơn giá</th><th>Thành tiền</th>${adm?'<th class="noimg"></th>':''}</tr>${a.map(r=>`<tr><td>${esc(dd(r.work_date))}</td><td>${f1(r.kg)}</td><td>${f(r.unit_price)}</td><td>${f(r.amount)}</td>${adm?`<td class="noimg"><button data-e="${r.id}">Sửa</button><button data-id="${r.id}">Xóa</button></td>`:''}</tr>`).join('')}<tr style="font-weight:700;color:var(--hd)"><td>Tổng</td><td>${f1(tot(a,'kg'))} kí</td><td></td><td>${f(tot(a,'amount'))} ₫</td>${adm?'<td class="noimg"></td>':''}</tr></table></div></div>`).join('')||'<div class="card pad">Mùa vụ này chưa có dữ liệu công.</div>')}
 else if(!d.length&&hs)body=`<div class="card" style="margin-bottom:20px">${form}</div><div class="card pad">Mùa vụ này chưa có dữ liệu.</div>`;
 else body=`<div class="card">${form}<div class="sc"><table><tr>${ks.map(k=>`<th>${esc(lab[k]||({cost:'Giá vốn',amount:'Thành tiền'}[k]||k))}</th>`).join('')}${adm?'<th></th>':''}</tr>${d.map(r=>`<tr>${ks.map(k=>`<td>${cell(r,k)}</td>`).join('')}${adm?`<td><button data-e="${r.id}">Sửa</button><button data-id="${r.id}">Xóa</button></td>`:''}</tr>`).join('')||'<tr><td>Chưa có dữ liệu'+(adm?', hãy thêm dòng đầu tiên.':'.')+'</td></tr>'}</table></div></div>`;
 $('#mn').innerHTML=`<div class="top"><div><h2>${esc(t.label)}</h2><p>${esc(bz.name)} · ${adm?'Bạn có thể thêm, sửa và xóa dòng':'Tài khoản chỉ có quyền xem'}${hs&&adm?' · dòng mới tự gán theo mùa vụ đang chọn':''}</p>${t.hint?`<p class="hint">ⓘ ${esc(t.hint)}</p>`:''}</div>${hs?`<label>Mùa vụ <select id="se">${yrs(se).map(y=>`<option${y==se?' selected':''}>${y}</option>`).join('')}${adm?'<option value="__new">＋ Thêm năm khác…</option>':''}</select></label>`:''}${hm?`<label>Tháng <select id="pm">${ms.map(m=>`<option value="${esc(m)}"${m==pm?' selected':''}>${esc(dd(m))}</option>`).join('')}</select></label>`:''}</div>`+body;
 if(hs)$('#se').onchange=async e=>{let v=e.target.value;if(v=='__new'){v=(prompt('Nhập năm mùa vụ (4 chữ số, ví dụ 2029):')||'').trim();if(!/^\d{4}$/.test(v)){tbl(n);return}try{await api('/api/options','POST',{b:bz.id,f:'season.years',value:v})}catch(x){alert(x.message);tbl(n);return}}ss[bz.id]=v;if(adm)try{await api('/api/settings','POST',{b:bz.id,season:v})}catch(x){alert(x.message)}tbl(n)};
 if(hm)$('#pm').onchange=e=>{pm=e.target.value;tbl(n)};
 $d.querySelectorAll('.shot').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const cv=await html2canvas($('#g'+b.dataset.i),{backgroundColor:'#212529',scale:2,ignoreElements:e=>e.classList?.contains('noimg')}),a=$d.createElement('a');a.download=`cong-${b.dataset.t}-${se}.png`;a.href=cv.toDataURL('image/png');a.click()}catch(x){alert('Không chụp được ảnh: '+x.message)}b.disabled=false});
 if(adm){$d.querySelectorAll('select[data-s]').forEach(x=>x.onchange=async()=>{try{await api(`/api/data/${n}/${x.dataset.s}?b=${bz.id}`,'PATCH',{season:x.value});tbl(n)}catch(e){alert(e.message)}});
  $d.querySelectorAll('select.opt').forEach(x=>x.onchange=async()=>{if(x.value!='__new')return;let v=(prompt(x.dataset.num?'Nhập giá trị mới (số, ví dụ 1.400):':'Tên lựa chọn mới:')||'').trim();if(x.dataset.num&&v)v=String(pn(v));if(!v||(x.dataset.num&&isNaN(+v))){x.selectedIndex=0;return}try{await api('/api/options','POST',{b:bz.id,f:`${n}.${x.name}`,value:v});if(![...x.options].some(o=>o.value==v))x.add(new Option(x.dataset.num?f(v):v,v),x.options.length-1);x.value=v}catch(e){alert(e.message);x.selectedIndex=0}});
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
  $('#fm').onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));
   for(const x of e.target.querySelectorAll('input[data-d]')){const dt=x.dataset.d=='date',m=x.value.match(dt?/^(\d{2})\/(\d{2})\/(\d{4})$/:/^(\d{2})\/(\d{4})$/);
    const ok=m&&(dt?(q=>q.getMonth()==+m[2]-1&&q.getDate()==+m[1])(new Date(+m[3],+m[2]-1,+m[1])):+m[1]>=1&&+m[1]<=12);
    if(!ok){alert('Vui lòng nhập đúng dạng '+(dt?'dd/mm/yyyy':'mm/yyyy'));x.focus();return}
    o[x.name]=dt?`${m[3]}-${m[2]}-${m[1]}`:`${m[2]}-${m[1]}`}
   for(const x of e.target.querySelectorAll('input[data-n]')){const v=pn(x.value);if(isNaN(v)){alert('Vui lòng nhập số hợp lệ, ví dụ 1.250.000'+(x.dataset.n=='dec'?' hoặc 800,5':''));x.focus();return}o[x.name]=v}
   try{await api(eid?`/api/data/${n}/${eid}?b=${bz.id}`:`/api/data/${n}?b=${bz.id}`,eid?'PUT':'POST',o);if(hm)pm=String(o[t.cols[0][0]]).slice(0,7);tbl(n)}catch(x){alert(x.message)}};
  // Sửa: điền dữ liệu của dòng vào form phía trên, bấm "Lưu thay đổi" để cập nhật
  $('#cx').onclick=()=>tbl(n);
  $d.querySelectorAll('button[data-e]').forEach(b=>b.onclick=()=>{const r=d.find(x=>x.id==b.dataset.e),fm=$('#fm');if(!r)return;eid=r.id;
   for(const c of t.cols){if(c[1]=='season')continue;const el=fm.elements[c[0]];if(!el)continue;let v=r[c[0]]??'';
    if(c[1]=='date'||c[1]=='month')v=dd(String(v));
    else if(c[1]=='num')v=nf(String(v).replace('.',','));
    else if(c[1].startsWith('opt')){v=String(v);if(v&&![...el.options].some(o=>o.value==v))el.add(new Option(c[1]=='optnum'?f(v):v,v),el.options.length-1)}
    el.value=v}
   $('#sb').textContent='Lưu thay đổi';$('#cx').classList.remove('hide');$d.querySelectorAll('tr.ed').forEach(x=>x.classList.remove('ed'));b.closest('tr').classList.add('ed');fm.scrollIntoView({behavior:'smooth',block:'center'})});
  $d.querySelectorAll('button[data-id]').forEach(b=>b.onclick=async()=>{if(confirm('Xóa dòng này?')){try{await api(`/api/data/${n}/${b.dataset.id}?b=${bz.id}`,'DELETE');tbl(n)}catch(x){alert(x.message)}}})}}

// ================= ĐỔI MẬT KHẨU =================
function passPage(){$('#mn').innerHTML=`<div class="top"><div><h2>Đổi mật khẩu</h2><p>${esc(me.email)} · Sau khi đổi, các thiết bị khác đang đăng nhập tài khoản này sẽ bị đăng xuất.</p></div></div><div class="card pad" style="max-width:440px">${pwForm('p')}</div>`;
 bindPw('p',()=>{$('#pe').textContent='';alert('Đã đổi mật khẩu thành công.')})}

// ================= QUẢN LÝ NGƯỜI DÙNG (chỉ quản trị hệ thống) =================
const RL={admin:'Xem & sửa',viewer:'Chỉ xem'},ts=s=>s?s.replace(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2}).*$/,'$3/$2/$1 $4'):'';
const showPw=(email,pw)=>prompt(`Mật khẩu tạm của ${email} (chỉ hiện 1 lần — hãy sao chép và gửi riêng cho người dùng; họ sẽ phải đổi khi đăng nhập):`,pw);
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
  try{if(eu)await api('/api/users/'+eu.id,'PUT',body);else{const r=await api('/api/users','POST',body);showPw(body.email,r.password)}
   if(eu&&eu.id==my){me=await api('/api/me');init();return}users()}catch(x){alert(x.message)}};
 $d.querySelectorAll('[data-ue]').forEach(b=>b.onclick=()=>{open(U.find(u=>u.id==b.dataset.ue));b.closest('tr').classList.add('ed')});
 $d.querySelectorAll('[data-ur]').forEach(b=>b.onclick=async()=>{const u=U.find(x=>x.id==b.dataset.ur);if(!confirm(`Đặt lại mật khẩu cho ${u.email}?\nMật khẩu cũ sẽ hết hiệu lực và người dùng bị đăng xuất khỏi mọi thiết bị.`))return;
  try{const r=await api(`/api/users/${u.id}/reset`,'POST');showPw(u.email,r.password);users()}catch(x){alert(x.message)}});
 $d.querySelectorAll('[data-ud]').forEach(b=>b.onclick=async()=>{const u=U.find(x=>x.id==b.dataset.ud);if(!confirm(`Xóa vĩnh viễn tài khoản ${u.email}?\nNếu chỉ muốn tạm ngưng, hãy bấm Sửa và bỏ chọn "Đang hoạt động".`))return;
  try{await api('/api/users/'+u.id,'DELETE');users()}catch(x){alert(x.message)}})}
init();
