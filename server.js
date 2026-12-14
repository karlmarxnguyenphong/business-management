const express=require('express'),D=require('better-sqlite3'),bc=require('bcryptjs'),cr=require('crypto');
const db=new D(process.env.DB||'data.db');
// Cấu hình bảng nhập liệu: [cột, kiểu, nhãn]
const T={
pharmacy_daily_sales:{b:1,label:'Sổ Thu',gen:'cost REAL GENERATED ALWAYS AS (revenue-profit) STORED',cols:[['sale_date','date','Ngày'],['revenue','num','Doanh thu'],['profit','num','Lợi nhuận']]},
pharmacy_expenses:{b:1,label:'Sổ Chi Linh Hoạt',cols:[['expense_date','date','Ngày'],['expense_type','sel:purchase=Nhập hàng,personal=Chi cá nhân','Loại'],['amount','num','Số tiền'],['note','opt','Nguồn / Mục đích']]},
pharmacy_fixed_expenses:{b:1,label:'Sổ Chi Cố Định',cols:[['month','month','Tháng'],['name','text','Khoản chi'],['amount','num','Số tiền']]},
pharmacy_capital_adjustments:{b:1,label:'Điều chỉnh vốn',cols:[['month','month','Tháng'],['amount','num','Số tiền (+ tăng, - giảm)'],['note','text','Lý do']]},
cafe_expenses:{b:2,label:'Sổ Chi',cols:[['expense_date','date','Ngày'],['amount','num','Số tiền'],['description','opt','Mục đích'],['vendor','opt','Nguồn'],['season','season','Mùa vụ']]},
cafe_labor:{b:2,label:'Tính Công',gen:'amount REAL GENERATED ALWAYS AS (ROUND(kg*unit_price)) STORED',cols:[['work_date','date','Ngày'],['kg','num','Số kí'],['unit_price','optnum','Đơn giá'],['team','opt','Đội'],['season','season','Mùa vụ']]},
cafe_sales:{b:2,label:'Sổ Thu',gen:'amount REAL GENERATED ALWAYS AS (ROUND(kg*unit_price)) STORED',cols:[['sale_date','date','Ngày'],['kg','num','Số kí'],['unit_price','num','Đơn giá'],['source','opt','Nguồn thu'],['season','season','Mùa vụ']]}};
db.exec(`CREATE TABLE IF NOT EXISTS businesses(id INTEGER PRIMARY KEY,name TEXT,type TEXT);
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE,name TEXT,password_hash TEXT,is_active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS user_business_roles(user_id INT,business_id INT,role TEXT CHECK(role IN('admin','viewer')),PRIMARY KEY(user_id,business_id));CREATE TABLE IF NOT EXISTS options(id INTEGER PRIMARY KEY,business_id INT,field TEXT,value TEXT,UNIQUE(business_id,field,value));CREATE TABLE IF NOT EXISTS settings(business_id INT,key TEXT,value TEXT,PRIMARY KEY(business_id,key));`+
Object.entries(T).map(([n,t])=>`CREATE TABLE IF NOT EXISTS ${n}(id INTEGER PRIMARY KEY,business_id INTEGER NOT NULL,${t.cols.map(c=>c[0]+(c[1].endsWith('num')?' REAL':' TEXT')).join(',')}${t.gen?','+t.gen:''});`).join(''));
if(!db.prepare('SELECT 1 FROM users').get()){ // dữ liệu mẫu lấy từ ảnh của bạn
 db.exec("INSERT INTO businesses VALUES(1,'Nhà Thuốc','pharmacy'),(2,'Cafe','cafe')");
 const u=db.prepare('INSERT INTO users(email,name,password_hash) VALUES(?,?,?)');
 [['admin@local','Quản trị','admin123','admin'],['xem@local','Chỉ xem','xem123','viewer']].forEach(([e,n,p,r],i)=>{u.run(e,n,bc.hashSync(p,10));[1,2].forEach(b=>db.prepare('INSERT INTO user_business_roles VALUES(?,?,?)').run(i+1,b,r))});
 const ins=(t,rows)=>{const c=T[t].cols.map(x=>x[0]);const s=db.prepare(`INSERT INTO ${t}(business_id,${c}) VALUES(${T[t].b},${c.map(()=>'?')})`);rows.forEach(r=>s.run(...r,...Array(c.length-r.length).fill('')))};
 ins('pharmacy_daily_sales',[[1200,600],[1935,1000],[1790,900],[843,420],[1801,950],[702,350],[1140,570],[920,450],[954,500],[1816,900],[1655,850],[1840,950]].map(([r,p],i)=>['2026-12-'+String(i+1).padStart(2,'0'),r*1000,p*1000]));
 ins('pharmacy_expenses',[['2026-12-06','personal',140000,'Thiếu Hụt'],['2026-12-09','purchase',3491000,'Thuốc Sỉ'],['2026-12-09','personal',500000,'TMĐT'],['2026-12-10','purchase',3566000,'Thuốc Sài Gòn']]);
 ins('pharmacy_fixed_expenses',[['2026-12','Tiền Nhà',2500000],['2026-12','Tiền Lương',3000000],['2026-12','Tiền Huê',2000000]]);
 ins('cafe_expenses',[['2026-09-04',5775000,'Phân bỏ cafe','Quang Nông'],['2026-09-07',6500000,'Phân bỏ cafe','Anh Thành'],['2026-12-07',15000000,'Tiền Thuê Đất','Chuyển Khoản Chủ Đất']]);
 ins('cafe_labor',[['2026-10-11',800.5,1400,'Hẹ'],['2026-10-11',192.4,1400,'Mai'],['2026-11-10',329.2,1200,'Cảnh'],['2026-11-10',1328.4,1200,'Hẹ']]);
 ins('cafe_sales',[['2026-10-11',1541.4,17500,'Cafe'],['2026-10-12',643,17500,'Cafe'],['2026-11-10',992.9,17500,'Cafe'],['2026-12-03',78,67500,'Cari'],['2026-12-04',1657.6,15700,'Cafe'],['2026-12-05',1612.9,15700,'Cafe'],['2026-12-06',2074.6,15700,'Cafe'],['2026-12-07',2218.4,15700,'Cafe']]);
}
// Nâng cấp DB cũ: thêm cột Mùa vụ, mặc định = năm của ngày chi
// Nâng cấp DB cũ: thêm cột Mùa vụ cho 3 sổ cafe, mặc định = năm của ngày
for(const t of ['cafe_expenses','cafe_labor','cafe_sales']){if(!db.prepare(`SELECT 1 FROM pragma_table_info('${t}') WHERE name='season'`).get())db.exec(`ALTER TABLE ${t} ADD COLUMN season TEXT`);db.exec(`UPDATE ${t} SET season=substr(${T[t].cols[0][0]},1,4) WHERE season IS NULL OR season=''`)}
[['pharmacy_expenses','note','note'],['cafe_labor','team','team'],['cafe_expenses','description','description'],['cafe_expenses','vendor','vendor'],['cafe_sales','source','source'],['cafe_labor','unit_price','CAST(CAST(unit_price AS INTEGER) AS TEXT)']].forEach(([t,c,e])=>db.exec(`INSERT OR IGNORE INTO options(business_id,field,value) SELECT DISTINCT business_id,'${t}.${c}',${e} FROM ${t} WHERE ${c} IS NOT NULL AND ${c}<>''`));
// Khoản bỏ -686.000 của tháng 10 (theo Notion, ô Dư nợ vốn tháng 11 để trống): tự thêm 1 lần khi đã có dữ liệu nhà thuốc tháng 11
if(!db.prepare("SELECT 1 FROM settings WHERE business_id=1 AND key='seed_adj_2026_11'").get()&&db.prepare("SELECT 1 FROM pharmacy_daily_sales WHERE business_id=1 AND substr(sale_date,1,7)='2026-11'").get()){
 db.prepare("INSERT INTO pharmacy_capital_adjustments(business_id,month,amount,note) VALUES(1,'2026-11',686000,'Bỏ khoản -686.000 của tháng 10, tính lại vốn từ tháng 11')").run();db.prepare("INSERT INTO settings VALUES(1,'seed_adj_2026_11','1')").run()}
const app=express(),S=new Map(),q=(s,...a)=>db.prepare(s).all(...a);
app.use(express.json());app.use(express.static('public'));
const auth=(req,res,next)=>{const u=S.get((req.headers.cookie||'').match(/sid=(\w+)/)?.[1]);if(!u)return res.status(401).json({error:'Chưa đăng nhập'});req.u=u;next()};
const role=(req,b)=>q('SELECT role FROM user_business_roles WHERE user_id=? AND business_id=?',req.u.id,b)[0]?.role;
app.post('/api/login',(req,res)=>{const u=q('SELECT * FROM users WHERE email=? AND is_active=1',req.body.email)[0];
 if(!u||!bc.compareSync(req.body.password||'',u.password_hash))return res.status(401).json({error:'Sai email hoặc mật khẩu'});
 const sid=cr.randomBytes(24).toString('hex');S.set(sid,{id:u.id});res.setHeader('Set-Cookie',`sid=${sid}; HttpOnly; SameSite=Lax; Path=/`);res.json({ok:1})});
app.post('/api/logout',(req,res)=>{S.delete((req.headers.cookie||'').match(/sid=(\w+)/)?.[1]);res.json({ok:1})});
app.get('/api/me',auth,(req,res)=>res.json({name:q('SELECT name FROM users WHERE id=?',req.u.id)[0].name,T,
 businesses:q('SELECT b.id,b.name,b.type,r.role FROM businesses b JOIN user_business_roles r ON r.business_id=b.id WHERE r.user_id=?',req.u.id)}));
app.get('/api/dashboard',auth,(req,res)=>{const b=+req.query.b;if(!role(req,b))return res.status(403).json({error:'Không có quyền'});
 const type=q('SELECT type FROM businesses WHERE id=?',b)[0].type,m={};
 if(type=='pharmacy'){const g=k=>m[k]??={m:k,revenue:0,profit:0,cost:0,purchase:0,personal:0,fixed:0,adj:0};
  q("SELECT substr(sale_date,1,7) k,SUM(revenue) r,SUM(profit) p,SUM(cost) c FROM pharmacy_daily_sales WHERE business_id=? GROUP BY k",b).forEach(r=>Object.assign(g(r.k),{revenue:r.r,profit:r.p,cost:r.c}));
  q("SELECT substr(expense_date,1,7) k,expense_type t,SUM(amount) a FROM pharmacy_expenses WHERE business_id=? GROUP BY k,t",b).forEach(r=>g(r.k)[r.t]=r.a);
  q("SELECT month k,SUM(amount) a FROM pharmacy_fixed_expenses WHERE business_id=? GROUP BY k",b).forEach(r=>g(r.k).fixed=r.a);
  q("SELECT month k,SUM(amount) a FROM pharmacy_capital_adjustments WHERE business_id=? GROUP BY k",b).forEach(r=>g(r.k).adj=r.a);
  let cap=0;return res.json({type,rows:Object.values(m).sort((x,y)=>x.m<y.m?-1:1).map(r=>({...r,net:r.profit-r.personal-r.fixed,capital:cap+=r.cost-r.purchase+r.adj}))})}
 const g=k=>m[k]??={m:k,income:0,expense:0,labor:0};
 q("SELECT COALESCE(NULLIF(season,''),substr(sale_date,1,4)) k,SUM(amount) a FROM cafe_sales WHERE business_id=? GROUP BY k",b).forEach(r=>g(r.k).income=r.a);
 q("SELECT COALESCE(NULLIF(season,''),substr(expense_date,1,4)) k,SUM(amount) a FROM cafe_expenses WHERE business_id=? GROUP BY k",b).forEach(r=>g(r.k).expense=r.a);
 q("SELECT COALESCE(NULLIF(season,''),substr(work_date,1,4)) k,SUM(amount) a FROM cafe_labor WHERE business_id=? GROUP BY k",b).forEach(r=>g(r.k).labor=r.a);
 res.json({type,rows:Object.values(m).sort((x,y)=>x.m<y.m?-1:1)})});
// Danh sách lựa chọn (select) do admin tự thêm
const okf=f=>{const[t,c]=(f||'').split('.');return f=='season.years'||T[t]?.cols.some(x=>x[0]==c&&x[1].startsWith('opt'))};
app.get('/api/options',auth,(req,res)=>{const b=+req.query.b;if(!role(req,b)||!okf(req.query.f))return res.status(403).json({error:'Không có quyền'});res.json(q('SELECT value FROM options WHERE business_id=? AND field=? ORDER BY value',b,req.query.f))});
app.post('/api/options',auth,(req,res)=>{const{b,f,value}=req.body,v=(value||'').trim();if(role(req,b)!='admin'||!okf(f)||!v||(f=='season.years'&&!/^\d{4}$/.test(v)))return res.status(403).json({error:'Không có quyền hoặc dữ liệu không hợp lệ'});db.prepare('INSERT OR IGNORE INTO options(business_id,field,value) VALUES(?,?,?)').run(b,f,v);res.json({ok:1})});
// Mùa vụ đang làm việc (chọn 1 lần, dòng mới tự gán theo mùa vụ này)
app.get('/api/settings',auth,(req,res)=>{const b=+req.query.b;if(!role(req,b))return res.status(403).json({error:'Không có quyền'});res.json({season:db.prepare("SELECT value FROM settings WHERE business_id=? AND key='season'").get(b)?.value||''})});
app.post('/api/settings',auth,(req,res)=>{const{b,season}=req.body;if(role(req,b)!='admin'||!/^\d{4}$/.test(season))return res.status(403).json({error:'Không có quyền hoặc mùa vụ không hợp lệ'});db.prepare("INSERT INTO settings VALUES(?,'season',?) ON CONFLICT(business_id,key) DO UPDATE SET value=excluded.value").run(b,season);res.json({ok:1})});
// CRUD chung: xem = viewer/admin, thêm/xóa = chỉ admin
app.get('/api/data/:t',auth,(req,res)=>{const t=T[req.params.t],b=+req.query.b;if(!t||!role(req,b))return res.status(403).json({error:'Không có quyền'});
 res.json(q(`SELECT * FROM ${req.params.t} WHERE business_id=? ORDER BY ${t.cols[0][0]} DESC,id DESC`,b))});
app.post('/api/data/:t',auth,(req,res)=>{const t=T[req.params.t],b=+req.query.b;if(!t||role(req,b)!='admin')return res.status(403).json({error:'Tài khoản chỉ có quyền xem'});
 const c=t.cols.map(x=>x[0]);db.prepare(`INSERT INTO ${req.params.t}(business_id,${c}) VALUES(?,${c.map(()=>'?')})`).run(b,...c.map((k,i)=>t.cols[i][1].endsWith('num')?+req.body[k]||0:t.cols[i][1]=='season'?(db.prepare("SELECT value FROM settings WHERE business_id=? AND key='season'").get(b)?.value||String(req.body[c[0]]||'').slice(0,4)):req.body[k]||''));res.json({ok:1})});
app.patch('/api/data/:t/:id',auth,(req,res)=>{const t=T[req.params.t],b=+req.query.b,y=String(req.body.season||'');if(!t||role(req,b)!='admin'||!t.cols.some(c=>c[1]=='season')||!/^\d{4}$/.test(y))return res.status(403).json({error:'Không có quyền hoặc mùa vụ không hợp lệ'});
 db.prepare(`UPDATE ${req.params.t} SET season=? WHERE id=? AND business_id=?`).run(y,req.params.id,b);res.json({ok:1})});
// Sửa dòng (chỉ admin): cập nhật mọi cột nhập liệu, trừ Mùa vụ (đổi riêng bằng PATCH)
app.put('/api/data/:t/:id',auth,(req,res)=>{const t=T[req.params.t],b=+req.query.b;if(!t||role(req,b)!='admin')return res.status(403).json({error:'Tài khoản chỉ có quyền xem'});
 const cs=t.cols.filter(x=>x[1]!='season'),r=db.prepare(`UPDATE ${req.params.t} SET ${cs.map(x=>x[0]+'=?').join(',')} WHERE id=? AND business_id=?`).run(...cs.map(x=>x[1].endsWith('num')?+req.body[x[0]]||0:req.body[x[0]]||''),req.params.id,b);
 if(!r.changes)return res.status(404).json({error:'Không tìm thấy dòng cần sửa'});res.json({ok:1})});
app.delete('/api/data/:t/:id',auth,(req,res)=>{const t=T[req.params.t],b=+req.query.b;if(!t||role(req,b)!='admin')return res.status(403).json({error:'Tài khoản chỉ có quyền xem'});
 db.prepare(`DELETE FROM ${req.params.t} WHERE id=? AND business_id=?`).run(req.params.id,b);res.json({ok:1})});
app.listen(process.env.PORT||3000,()=>console.log('Chạy tại http://localhost:'+(process.env.PORT||3000)));
