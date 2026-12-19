const express=require('express'),D=require('better-sqlite3'),bc=require('bcryptjs'),cr=require('crypto');
const db=new D(process.env.DB||'data.db');
// Cấu hình bảng nhập liệu: [cột, kiểu, nhãn, không bắt buộc (1)]
const T={
pharmacy_daily_sales:{b:1,label:'Sổ Thu',hint:'Chỉ ghi tiền mặt. Tiền khách chuyển khoản ghi ở Sổ Chuyển Khoản',gen:'cost REAL GENERATED ALWAYS AS (revenue-profit) STORED',cols:[['sale_date','date','Ngày'],['revenue','num','Doanh thu'],['profit','num','Lợi nhuận']]},
pharmacy_expenses:{b:1,label:'Sổ Chi Linh Hoạt',hint:'Ghi mọi khoản chi bằng tiền mặt trong két, kể cả tiền chủ rút từ tài khoản đưa vào két để nhập hàng',cols:[['expense_date','date','Ngày'],['expense_type','sel:purchase=Nhập hàng,personal=Chi cá nhân','Loại'],['amount','num','Số tiền'],['note','opt','Nguồn / Mục đích']]},
pharmacy_fixed_expenses:{b:1,label:'Sổ Chi Cố Định',cols:[['month','month','Tháng'],['name','text','Khoản chi'],['amount','num','Số tiền']]},
pharmacy_capital_adjustments:{b:1,label:'Điều chỉnh vốn',cols:[['month','month','Tháng'],['amount','num','Số tiền (+ tăng, - giảm)'],['note','text','Lý do']]},
// Sổ Chuyển Khoản: tiền trong tài khoản ngân hàng, tính riêng, không cộng vào tiền mặt
pharmacy_transfers:{b:1,label:'Sổ Chuyển Khoản',hint:'Tính riêng với tiền mặt. "Rút tiền đưa vào két" được cộng vào vốn tiền mặt; khoản nhập hàng trả bằng số tiền đó vẫn ghi ở Sổ Chi. Số dư CK của tháng là lợi nhuận CK',cols:[['transfer_date','date','Ngày'],['kind','sel:in=Tiền CK,to_cash=Rút tiền đưa vào két','Loại'],['amount','num','Số tiền'],['note','opt','Ghi chú',1]]},
cafe_expenses:{b:2,label:'Sổ Chi',cols:[['expense_date','date','Ngày'],['amount','num','Số tiền'],['description','opt','Mục đích'],['vendor','opt','Nguồn'],['season','season','Mùa vụ']]},
cafe_labor:{b:2,label:'Tính Công',gen:'amount REAL GENERATED ALWAYS AS (ROUND(kg*unit_price)) STORED',cols:[['work_date','date','Ngày'],['kg','num','Số kí'],['unit_price','optnum','Đơn giá'],['team','opt','Đội'],['season','season','Mùa vụ']]},
cafe_sales:{b:2,label:'Sổ Thu',gen:'amount REAL GENERATED ALWAYS AS (ROUND(kg*unit_price)) STORED',cols:[['sale_date','date','Ngày'],['kg','num','Số kí'],['unit_price','num','Đơn giá'],['source','opt','Nguồn thu'],['season','season','Mùa vụ']]},
// Phòng trọ: phòng có tên người thuê = đang thuê, để trống = phòng trống. Hóa đơn tháng ở bảng rental_bills (trang riêng)
rental_rooms:{b:3,label:'Danh sách phòng',ord:'area,length(room),room',hint:'Phòng có tên người thuê là đang thuê; xóa tên người thuê khi phòng trống. Giá điện, giá nước, phí khác (rác, wifi… mỗi tháng) được dùng khi lập hóa đơn. Điện/nước ban đầu là chỉ số đồng hồ lúc bắt đầu, dùng cho hóa đơn đầu tiên của phòng.',
 cols:[['area','opt','Dãy / Khu'],['room','text','Phòng'],['rent','num','Giá thuê'],['tenant','text','Người thuê',1],['phone','text','SĐT',1],['move_in','date','Ngày vào',1],['deposit','num','Tiền cọc',1],['elec_price','optnum','Giá điện / số'],['water_price','optnum','Giá nước / khối'],['other_fee','num','Phí khác',1],['elec_start','num','Điện ban đầu',1],['water_start','num','Nước ban đầu',1]]}};
db.exec(`CREATE TABLE IF NOT EXISTS businesses(id INTEGER PRIMARY KEY,name TEXT,type TEXT);
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE,name TEXT,password_hash TEXT,is_active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS user_business_roles(user_id INT,business_id INT,role TEXT CHECK(role IN('admin','viewer')),PRIMARY KEY(user_id,business_id));CREATE TABLE IF NOT EXISTS options(id INTEGER PRIMARY KEY,business_id INT,field TEXT,value TEXT,UNIQUE(business_id,field,value));CREATE TABLE IF NOT EXISTS settings(business_id INT,key TEXT,value TEXT,PRIMARY KEY(business_id,key));
CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,user_id INT NOT NULL,created INT,seen INT,ip TEXT,ua TEXT);`+
Object.entries(T).map(([n,t])=>`CREATE TABLE IF NOT EXISTS ${n}(id INTEGER PRIMARY KEY,business_id INTEGER NOT NULL,${t.cols.map(c=>c[0]+(c[1].endsWith('num')?' REAL':' TEXT')).join(',')}${t.gen?','+t.gen:''});`).join(''));
// Nâng cấp bảng users cũ: quản trị hệ thống, bắt buộc đổi mật khẩu, lần đăng nhập gần nhất
const addCol=(t,c,d)=>{if(!db.prepare(`SELECT 1 FROM pragma_table_info('${t}') WHERE name=?`).get(c))db.exec(`ALTER TABLE ${t} ADD COLUMN ${c} ${d}`)};
addCol('users','is_admin','INTEGER DEFAULT 0');addCol('users','must_change','INTEGER DEFAULT 0');addCol('users','last_login','TEXT');
const COST=12;
if(!db.prepare('SELECT 1 FROM users').get()){ // dữ liệu mẫu lấy từ ảnh của bạn
 db.exec("INSERT INTO businesses VALUES(1,'Nhà Thuốc','pharmacy'),(2,'Cafe','cafe')");
 const u=db.prepare('INSERT INTO users(email,name,password_hash,is_admin,must_change) VALUES(?,?,?,?,1)');
 [['admin@local','Quản trị','admin123','admin'],['xem@local','Chỉ xem','xem123','viewer']].forEach(([e,n,p,r],i)=>{u.run(e,n,bc.hashSync(p,COST),r=='admin'?1:0);[1,2].forEach(b=>db.prepare('INSERT INTO user_business_roles VALUES(?,?,?)').run(i+1,b,r))});
 const ins=(t,rows)=>{const c=T[t].cols.map(x=>x[0]);const s=db.prepare(`INSERT INTO ${t}(business_id,${c}) VALUES(${T[t].b},${c.map(()=>'?')})`);rows.forEach(r=>s.run(...r,...Array(c.length-r.length).fill('')))};
 ins('pharmacy_daily_sales',[[1200,600],[1935,1000],[1790,900],[843,420],[1801,950],[702,350],[1140,570],[920,450],[954,500],[1816,900],[1655,850],[1840,950]].map(([r,p],i)=>['2026-12-'+String(i+1).padStart(2,'0'),r*1000,p*1000]));
 ins('pharmacy_expenses',[['2026-12-06','personal',140000,'Thiếu Hụt'],['2026-12-09','purchase',3491000,'Thuốc Sỉ'],['2026-12-09','personal',500000,'TMĐT'],['2026-12-10','purchase',3566000,'Thuốc Sài Gòn']]);
 ins('pharmacy_fixed_expenses',[['2026-12','Tiền Nhà',2500000],['2026-12','Tiền Lương',3000000],['2026-12','Tiền Huê',2000000]]);
 ins('cafe_expenses',[['2026-09-04',5775000,'Phân bỏ cafe','Quang Nông'],['2026-09-07',6500000,'Phân bỏ cafe','Anh Thành'],['2026-12-07',15000000,'Tiền Thuê Đất','Chuyển Khoản Chủ Đất']]);
 ins('cafe_labor',[['2026-10-11',800.5,1400,'Hẹ'],['2026-10-11',192.4,1400,'Mai'],['2026-11-10',329.2,1200,'Cảnh'],['2026-11-10',1328.4,1200,'Hẹ']]);
 ins('cafe_sales',[['2026-10-11',1541.4,17500,'Cafe'],['2026-10-12',643,17500,'Cafe'],['2026-11-10',992.9,17500,'Cafe'],['2026-12-03',78,67500,'Cari'],['2026-12-04',1657.6,15700,'Cafe'],['2026-12-05',1612.9,15700,'Cafe'],['2026-12-06',2074.6,15700,'Cafe'],['2026-12-07',2218.4,15700,'Cafe']]);
}
// DB cũ chưa có quản trị hệ thống: người có quyền admin ở mọi cơ sở trở thành quản trị (nếu không có thì lấy tài khoản đầu tiên)
if(!db.prepare('SELECT 1 FROM users WHERE is_admin=1 AND is_active=1').get()){
 const nb=db.prepare('SELECT COUNT(*) n FROM businesses').get().n;
 const ids=db.prepare("SELECT user_id FROM user_business_roles WHERE role='admin' GROUP BY user_id HAVING COUNT(*)=?").all(nb).map(r=>r.user_id);
 if(ids.length)ids.forEach(i=>db.prepare('UPDATE users SET is_admin=1 WHERE id=?').run(i));else db.exec('UPDATE users SET is_admin=1 WHERE id=(SELECT MIN(id) FROM users)')}
// Tài khoản còn dùng mật khẩu mặc định thì bắt buộc đổi ở lần đăng nhập tới
[['admin@local','admin123'],['xem@local','xem123']].forEach(([e,p])=>{const u=db.prepare('SELECT id,password_hash FROM users WHERE email=? AND must_change=0').get(e);if(u&&bc.compareSync(p,u.password_hash))db.prepare('UPDATE users SET must_change=1 WHERE id=?').run(u.id)});
// Nâng cấp DB cũ: thêm cột Mùa vụ cho 3 sổ cafe, mặc định = năm của ngày
for(const t of ['cafe_expenses','cafe_labor','cafe_sales']){addCol(t,'season','TEXT');db.exec(`UPDATE ${t} SET season=substr(${T[t].cols[0][0]},1,4) WHERE season IS NULL OR season=''`)}
const seedOpt=(key,list)=>{if(db.prepare("SELECT 1 FROM settings WHERE business_id=0 AND key=?").get(key))return;
 db.transaction(()=>{list.forEach(([t,c,e])=>db.exec(`INSERT OR IGNORE INTO options(business_id,field,value) SELECT DISTINCT business_id,'${t}.${c}',${e} FROM ${t} WHERE ${c} IS NOT NULL AND ${c}<>''`));db.prepare("INSERT INTO settings VALUES(0,?,'1')").run(key)})()};
seedOpt('seed_opts_v1',[['pharmacy_expenses','note','note'],['cafe_labor','team','team'],['cafe_expenses','description','description'],['cafe_expenses','vendor','vendor'],['cafe_sales','source','source'],['cafe_labor','unit_price','CAST(CAST(unit_price AS INTEGER) AS TEXT)']]);
// Sổ Chuyển Khoản bản cũ chia tay phần vốn/lợi nhuận: gộp về "Tiền CK" (lợi nhuận nay tự tính)
db.exec("UPDATE pharmacy_transfers SET kind='in' WHERE kind IN('in_cost','in_profit')");
// "Nhập hàng bằng CK" đổi thành "Rút tiền đưa vào két" (chủ rút tiền tài khoản đưa nhân viên trả tiền hàng)
db.exec("UPDATE pharmacy_transfers SET kind='to_cash' WHERE kind='purchase'");
seedOpt('seed_opts_rental_price',[['rental_rooms','elec_price','CAST(CAST(elec_price AS INTEGER) AS TEXT)'],['rental_rooms','water_price','CAST(CAST(water_price AS INTEGER) AS TEXT)']]);
// Phòng trọ: mảng kinh doanh thứ 3 + bảng hóa đơn tháng. Hóa đơn lưu lại thông tin phòng lúc lập (xóa/sửa phòng không làm đổi hóa đơn cũ)
db.exec(`INSERT OR IGNORE INTO businesses VALUES(3,'Phòng Trọ','rental');
CREATE TABLE IF NOT EXISTS rental_bills(id INTEGER PRIMARY KEY,business_id INT NOT NULL,month TEXT NOT NULL,room_id INT NOT NULL,area TEXT,room TEXT,tenant TEXT,
 rent REAL DEFAULT 0,elec_old REAL DEFAULT 0,elec_new REAL DEFAULT 0,elec_price REAL DEFAULT 0,water_old REAL DEFAULT 0,water_new REAL DEFAULT 0,water_price REAL DEFAULT 0,
 other_fee REAL DEFAULT 0,extra REAL DEFAULT 0,note TEXT,paid REAL DEFAULT 0,paid_date TEXT,
 final INTEGER DEFAULT 0,total REAL GENERATED ALWAYS AS (rent+(elec_new-elec_old)*elec_price+(water_new-water_old)*water_price+other_fee+extra) STORED,UNIQUE(room_id,month,final));
CREATE TABLE IF NOT EXISTS rental_checkouts(id INTEGER PRIMARY KEY,business_id INT NOT NULL,room_id INT,area TEXT,room TEXT,tenant TEXT,phone TEXT,move_in TEXT,out_date TEXT,
 deposit REAL DEFAULT 0,dep_used REAL DEFAULT 0,refund REAL DEFAULT 0,due REAL DEFAULT 0,remain REAL DEFAULT 0,bill_id INT,alloc TEXT,room_json TEXT,note TEXT,created TEXT);`);
// Bảng hóa đơn bản đầu (chỉ 1 hóa đơn / phòng / tháng): dựng lại để thêm cột final (hóa đơn trả phòng), cho phép khách mới vào cùng tháng
if(!db.prepare("SELECT 1 FROM pragma_table_info('rental_bills') WHERE name='final'").get())db.transaction(()=>{const c='id,business_id,month,room_id,area,room,tenant,rent,elec_old,elec_new,elec_price,water_old,water_new,water_price,other_fee,extra,note,paid,paid_date';
 db.exec(`ALTER TABLE rental_bills RENAME TO rental_bills_v1;
 CREATE TABLE rental_bills(id INTEGER PRIMARY KEY,business_id INT NOT NULL,month TEXT NOT NULL,room_id INT NOT NULL,area TEXT,room TEXT,tenant TEXT,rent REAL DEFAULT 0,elec_old REAL DEFAULT 0,elec_new REAL DEFAULT 0,elec_price REAL DEFAULT 0,water_old REAL DEFAULT 0,water_new REAL DEFAULT 0,water_price REAL DEFAULT 0,other_fee REAL DEFAULT 0,extra REAL DEFAULT 0,note TEXT,paid REAL DEFAULT 0,paid_date TEXT,
  final INTEGER DEFAULT 0,total REAL GENERATED ALWAYS AS (rent+(elec_new-elec_old)*elec_price+(water_new-water_old)*water_price+other_fee+extra) STORED,UNIQUE(room_id,month,final));
 INSERT INTO rental_bills(${c}) SELECT ${c} FROM rental_bills_v1;DROP TABLE rental_bills_v1;`)})();
// Khoản bỏ -686.000 của tháng 10 (theo Notion, ô Dư nợ vốn tháng 11 để trống): tự thêm 1 lần khi đã có dữ liệu nhà thuốc tháng 11
if(!db.prepare("SELECT 1 FROM settings WHERE business_id=1 AND key='seed_adj_2026_11'").get()&&db.prepare("SELECT 1 FROM pharmacy_daily_sales WHERE business_id=1 AND substr(sale_date,1,7)='2026-11'").get()){
 db.prepare("INSERT INTO pharmacy_capital_adjustments(business_id,month,amount,note) VALUES(1,'2026-11',686000,'Bỏ khoản -686.000 của tháng 10, tính lại vốn từ tháng 11')").run();db.prepare("INSERT INTO settings VALUES(1,'seed_adj_2026_11','1')").run()}

const app=express(),q=(s,...a)=>db.prepare(s).all(...a);
// ================= BẢO MẬT =================
app.disable('x-powered-by');
if(process.env.TRUST_PROXY)app.set('trust proxy',+process.env.TRUST_PROXY||1); // chạy sau Nginx/Caddy/Cloudflare
const CSP="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'";
app.use((req,res,next)=>{res.set({'Content-Security-Policy':CSP,'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()','Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Resource-Policy':'same-origin'});
 if(req.secure)res.set('Strict-Transport-Security','max-age=31536000; includeSubDomains');
 if(req.path.startsWith('/api/'))res.set('Cache-Control','no-store');next()});
app.use(express.json({limit:'50kb'}));
// Chống CSRF: mọi yêu cầu thay đổi dữ liệu phải đến từ chính trang web (đúng Origin) và có header X-Requested-With
app.use('/api',(req,res,next)=>{if(req.method=='GET')return next();const o=req.get('origin');let bad=!req.get('x-requested-with');
 if(o)try{bad||=new URL(o).host!==req.get('host')}catch{bad=true}
 bad?res.status(403).json({error:'Yêu cầu không hợp lệ'}):next()});
app.use(express.static('public'));
// Phiên đăng nhập: lưu trong DB (chỉ lưu mã băm SHA-256 của mã phiên), hết hạn khi không dùng 12 giờ hoặc tối đa 7 ngày
const IDLE=12*3600e3,ABS=7*24*3600e3,sha=s=>cr.createHash('sha256').update(s).digest('hex');
const getSid=req=>(req.headers.cookie||'').match(/(?:^|;\s*)sid=([a-f0-9]{64})(?:;|$)/)?.[1];
const cookie=(req,res,v,age)=>res.setHeader('Set-Cookie',`sid=${v}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${req.secure||process.env.COOKIE_SECURE=='1'?'; Secure':''}`);
const auth=(req,res,next)=>{const sid=getSid(req),now=Date.now(),s=sid&&db.prepare('SELECT s.*,u.is_active,u.is_admin,u.must_change FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=?').get(sha(sid));
 if(!s||!s.is_active||now-s.seen>IDLE||now-s.created>ABS){if(s)db.prepare('DELETE FROM sessions WHERE id=?').run(s.id);return res.status(401).json({error:'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại'})}
 if(now-s.seen>60e3)db.prepare('UPDATE sessions SET seen=? WHERE id=?').run(now,s.id);
 req.u={id:s.user_id,admin:!!s.is_admin,must:!!s.must_change,sid:s.id};next()};
const ready=(req,res,next)=>req.u.must?res.status(403).json({error:'Bạn cần đổi mật khẩu trước khi tiếp tục',must_change:1}):next();
const sys=(req,res,next)=>req.u.admin?next():res.status(403).json({error:'Chỉ quản trị viên được thực hiện'});
const A=[auth,ready];
// Quyền theo cơ sở: quản trị hệ thống có toàn quyền mọi cơ sở; người khác theo bảng phân quyền ('admin' = xem & sửa, 'viewer' = chỉ xem)
const role=(req,b)=>req.u.admin?(db.prepare('SELECT 1 FROM businesses WHERE id=?').get(b)?'admin':undefined):q('SELECT role FROM user_business_roles WHERE user_id=? AND business_id=?',req.u.id,b)[0]?.role;
// Giới hạn đăng nhập sai: 5 lần / email hoặc 20 lần / IP thì khóa 15 phút
const F=new Map(),LOCK=15*60e3;
const locked=k=>{const r=F.get(k);return r?.until>Date.now()?Math.ceil((r.until-Date.now())/60e3):0};
const fail=(k,max)=>{const now=Date.now(),r=F.get(k);const x=r&&now-r.last<LOCK&&!(r.until&&r.until<=now)?r:{n:0,until:0};x.n++;x.last=now;if(x.n>=max)x.until=now+LOCK;F.set(k,x)};
setInterval(()=>{const now=Date.now();db.prepare('DELETE FROM sessions WHERE seen<? OR created<?').run(now-IDLE,now-ABS);for(const[k,r]of F)if(now-r.last>LOCK&&!(r.until>now))F.delete(k)},10*60e3).unref();
// Mật khẩu: 8–72 byte, có cả chữ và số, không phổ biến, không chứa tên email
const pwErr=(p,email)=>{if(typeof p!='string'||p.length<8)return 'Mật khẩu phải có ít nhất 8 ký tự';if(Buffer.byteLength(p)>72)return 'Mật khẩu quá dài (tối đa 72 byte)';
 if(!/\p{L}/u.test(p)||!/\d/.test(p))return 'Mật khẩu phải có cả chữ và số';
 if(['12345678','123456789','password','password1','admin123','xem123','abc12345','qwerty123','matkhau1','matkhau123'].includes(p.toLowerCase()))return 'Mật khẩu quá phổ biến, hãy chọn mật khẩu khác';
 const lp=String(email||'').split('@')[0].toLowerCase();if(lp.length>=4&&p.toLowerCase().includes(lp))return 'Mật khẩu không được chứa tên email';return ''};
const genPw=()=>{const a='abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';let p;do p=Array.from(cr.randomBytes(12),x=>a[x%a.length]).join('');while(!/\d/.test(p)||!/[a-z]/i.test(p));return p};
const DUMMY=bc.hashSync(cr.randomBytes(16).toString('hex'),COST); // so sánh giả khi email không tồn tại, tránh dò email qua thời gian phản hồi
const wrap=fn=>async(req,res)=>{try{await fn(req,res)}catch(e){if(typeof e=='string')return res.status(400).json({error:e});console.error(e);res.status(500).json({error:'Lỗi máy chủ'})}};

app.post('/api/login',wrap(async(req,res)=>{const email=String(req.body.email||'').trim().toLowerCase().slice(0,120),pw=String(req.body.password||'').slice(0,200),ke='e:'+email,ki='i:'+req.ip;
 const m=Math.max(locked(ke),locked(ki));if(m)return res.status(429).json({error:`Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau ${m} phút`});
 const u=db.prepare('SELECT * FROM users WHERE email=? COLLATE NOCASE').get(email),ok=await bc.compare(pw,u?.password_hash||DUMMY);
 if(!u||!ok){fail(ke,5);fail(ki,20);return res.status(401).json({error:'Sai email hoặc mật khẩu'})}
 if(!u.is_active)return res.status(403).json({error:'Tài khoản đã bị khóa, vui lòng liên hệ quản trị viên'});
 F.delete(ke);const sid=cr.randomBytes(32).toString('hex'),now=Date.now();
 db.prepare('INSERT INTO sessions VALUES(?,?,?,?,?,?)').run(sha(sid),u.id,now,now,req.ip,String(req.get('user-agent')||'').slice(0,200));
 db.prepare("UPDATE users SET last_login=datetime('now','localtime') WHERE id=?").run(u.id);
 if(bc.getRounds(u.password_hash)<COST)db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(await bc.hash(pw,COST),u.id); // nâng độ mạnh mã hóa cho mật khẩu cũ
 cookie(req,res,sid,ABS/1000);res.json({ok:1})}));
app.post('/api/logout',(req,res)=>{const sid=getSid(req);if(sid)db.prepare('DELETE FROM sessions WHERE id=?').run(sha(sid));cookie(req,res,'',0);res.json({ok:1})});
app.get('/api/me',auth,(req,res)=>{const u=db.prepare('SELECT name,email,is_admin,must_change FROM users WHERE id=?').get(req.u.id);
 res.json({...u,T,businesses:u.must_change?[]:u.is_admin?q("SELECT id,name,type,'admin' role FROM businesses ORDER BY id"):q('SELECT b.id,b.name,b.type,r.role FROM businesses b JOIN user_business_roles r ON r.business_id=b.id WHERE r.user_id=? ORDER BY b.id',req.u.id)})});
// Đổi mật khẩu của chính mình (đăng xuất mọi thiết bị khác)
app.post('/api/password',auth,wrap(async(req,res)=>{const k='p:'+req.u.id,m=locked(k);if(m)return res.status(429).json({error:`Nhập sai mật khẩu hiện tại quá nhiều lần. Thử lại sau ${m} phút`});
 const{current,password}=req.body,u=db.prepare('SELECT * FROM users WHERE id=?').get(req.u.id);
 if(!await bc.compare(String(current||''),u.password_hash)){fail(k,5);throw 'Mật khẩu hiện tại không đúng'}
 if(current===password)throw 'Mật khẩu mới phải khác mật khẩu hiện tại';const e=pwErr(password,u.email);if(e)throw e;
 db.prepare('UPDATE users SET password_hash=?,must_change=0 WHERE id=?').run(await bc.hash(password,COST),u.id);
 db.prepare('DELETE FROM sessions WHERE user_id=? AND id<>?').run(u.id,req.u.sid);F.delete(k);res.json({ok:1})}));

// ================= QUẢN LÝ NGƯỜI DÙNG (chỉ quản trị hệ thống) =================
const uIn=(b,id)=>{const name=String(b.name||'').trim(),email=String(b.email||'').trim().toLowerCase();
 if(!name||name.length>60)throw 'Họ tên phải từ 1 đến 60 ký tự';
 if(!/^[^\s@<>"']+@[^\s@<>"']+$/.test(email)||email.length>120)throw 'Email không hợp lệ';
 if(db.prepare('SELECT 1 FROM users WHERE email=? COLLATE NOCASE AND id<>?').get(email,id||0))throw 'Email này đã được dùng cho tài khoản khác';
 const bs=q('SELECT id FROM businesses').map(x=>x.id),roles={};
 for(const[k,v]of Object.entries(b.roles||{})){if(!bs.includes(+k))throw 'Mảng kinh doanh không tồn tại';if(v&&!['admin','viewer'].includes(v))throw 'Quyền không hợp lệ';if(v)roles[k]=v}
 return{name,email,roles,active:b.is_active?1:0,admin:b.is_admin?1:0}};
const setRoles=db.transaction((id,roles)=>{db.prepare('DELETE FROM user_business_roles WHERE user_id=?').run(id);for(const[b,r]of Object.entries(roles))db.prepare('INSERT INTO user_business_roles VALUES(?,?,?)').run(id,+b,r)});
const target=req=>{const u=db.prepare('SELECT * FROM users WHERE id=?').get(+req.params.id);if(!u)throw 'Không tìm thấy người dùng';return u};
app.get('/api/users',...A,sys,(req,res)=>res.json({me:req.u.id,businesses:q('SELECT id,name FROM businesses ORDER BY id'),
 users:q('SELECT id,email,name,is_active,is_admin,must_change,last_login FROM users ORDER BY id').map(u=>({...u,roles:Object.fromEntries(q('SELECT business_id,role FROM user_business_roles WHERE user_id=?',u.id).map(r=>[r.business_id,r.role]))}))}));
app.post('/api/users',...A,sys,wrap(async(req,res)=>{const v=uIn(req.body),pw=genPw();
 const id=db.prepare('INSERT INTO users(email,name,password_hash,is_active,is_admin,must_change) VALUES(?,?,?,?,?,1)').run(v.email,v.name,await bc.hash(pw,COST),v.active,v.admin).lastInsertRowid;
 setRoles(id,v.roles);res.json({ok:1,password:pw})}));
app.put('/api/users/:id',...A,sys,wrap(async(req,res)=>{const u=target(req),v=uIn(req.body,u.id);
 if(u.id==req.u.id&&(!v.active||!v.admin))throw 'Không thể tự khóa hoặc tự bỏ quyền quản trị của chính mình';
 db.prepare('UPDATE users SET name=?,email=?,is_active=?,is_admin=? WHERE id=?').run(v.name,v.email,v.active,v.admin,u.id);setRoles(u.id,v.roles);
 if(!v.active)db.prepare('DELETE FROM sessions WHERE user_id=?').run(u.id);res.json({ok:1})}));
app.post('/api/users/:id/reset',...A,sys,wrap(async(req,res)=>{const u=target(req);if(u.id==req.u.id)throw 'Hãy dùng trang Đổi mật khẩu cho tài khoản của bạn';
 const pw=genPw();db.prepare('UPDATE users SET password_hash=?,must_change=1 WHERE id=?').run(await bc.hash(pw,COST),u.id);db.prepare('DELETE FROM sessions WHERE user_id=?').run(u.id);res.json({ok:1,password:pw})}));
app.delete('/api/users/:id',...A,sys,wrap(async(req,res)=>{const u=target(req);if(u.id==req.u.id)throw 'Không thể xóa tài khoản đang đăng nhập';
 db.transaction(()=>{['sessions','user_business_roles'].forEach(t=>db.prepare(`DELETE FROM ${t} WHERE user_id=?`).run(u.id));db.prepare('DELETE FROM users WHERE id=?').run(u.id)})();res.json({ok:1})}));

// ================= SỔ SÁCH =================
app.get('/api/dashboard',...A,(req,res)=>{const b=+req.query.b;if(!role(req,b))return res.status(403).json({error:'Không có quyền'});
 const type=q('SELECT type FROM businesses WHERE id=?',b)[0].type,m={};
 if(type=='rental')return res.json({type,rooms:q('SELECT id,area,room,tenant FROM rental_rooms WHERE business_id=?',b),
  bills:q('SELECT id,room_id,month m,area,room,tenant,rent,(elec_new-elec_old)*elec_price elec,(water_new-water_old)*water_price water,total,paid FROM rental_bills WHERE business_id=? ORDER BY month,area,length(room),room',b)});
 if(type=='pharmacy'){const g=k=>m[k]??={m:k,revenue:0,profit:0,cost:0,purchase:0,personal:0,fixed:0,adj:0,ck_in:0,ck_to_cash:0};
  q("SELECT substr(sale_date,1,7) k,SUM(revenue) r,SUM(profit) p,SUM(cost) c FROM pharmacy_daily_sales WHERE business_id=? GROUP BY k",b).forEach(r=>Object.assign(g(r.k),{revenue:r.r,profit:r.p,cost:r.c}));
  q("SELECT substr(expense_date,1,7) k,expense_type t,SUM(amount) a FROM pharmacy_expenses WHERE business_id=? GROUP BY k,t",b).forEach(r=>g(r.k)[r.t]=r.a);
  q("SELECT month k,SUM(amount) a FROM pharmacy_fixed_expenses WHERE business_id=? GROUP BY k",b).forEach(r=>g(r.k).fixed=r.a);
  q("SELECT month k,SUM(amount) a FROM pharmacy_capital_adjustments WHERE business_id=? GROUP BY k",b).forEach(r=>g(r.k).adj=r.a);
  q("SELECT substr(transfer_date,1,7) k,kind t,SUM(amount) a FROM pharmacy_transfers WHERE business_id=? GROUP BY k,t",b).forEach(r=>g(r.k)['ck_'+r.t]=r.a);
  // Tiền mặt và chuyển khoản tính riêng. Tiền rút từ tài khoản đưa vào két = vốn bơm vào tiền mặt (khoản nhập hàng tương ứng đã ghi ở Sổ Chi).
  // Số dư CK của tháng = Tiền CK − Rút tiền đưa vào két = lợi nhuận CK (cuối tháng chủ chuyển về tài khoản cá nhân)
  let cap=0;return res.json({type,rows:Object.values(m).sort((x,y)=>x.m<y.m?-1:1).map(r=>({...r,net:r.profit-r.personal-r.fixed,capital:cap+=r.cost-r.purchase+r.adj+r.ck_to_cash,ck_bal:r.ck_in-r.ck_to_cash}))})}
 const g=k=>m[k]??={m:k,income:0,expense:0,labor:0};
 q("SELECT COALESCE(NULLIF(season,''),substr(sale_date,1,4)) k,SUM(amount) a FROM cafe_sales WHERE business_id=? GROUP BY k",b).forEach(r=>g(r.k).income=r.a);
 q("SELECT COALESCE(NULLIF(season,''),substr(expense_date,1,4)) k,SUM(amount) a FROM cafe_expenses WHERE business_id=? GROUP BY k",b).forEach(r=>g(r.k).expense=r.a);
 q("SELECT COALESCE(NULLIF(season,''),substr(work_date,1,4)) k,SUM(amount) a FROM cafe_labor WHERE business_id=? GROUP BY k",b).forEach(r=>g(r.k).labor=r.a);
 res.json({type,rows:Object.values(m).sort((x,y)=>x.m<y.m?-1:1)})});
// Danh sách lựa chọn (select) do người có quyền sửa tự thêm
const okf=f=>{const[t,c]=(f||'').split('.');return f=='season.years'||T[t]?.cols.some(x=>x[0]==c&&x[1].startsWith('opt'))};
// Số dòng sổ sách đang dùng 1 lựa chọn (để báo trước khi xóa)
const optUse=(b,f,v)=>{const[t,c]=f.split('.'),col=T[t]?.cols.find(x=>x[0]==c);if(!col)return 0;return db.prepare(`SELECT COUNT(*) n FROM ${t} WHERE business_id=? AND ${c}=?`).get(b,col[1]=='optnum'?+v:v).n};
app.get('/api/options',...A,(req,res)=>{const b=+req.query.b,f=req.query.f;if(!role(req,b)||!okf(f))return res.status(403).json({error:'Không có quyền'});
 res.json(q('SELECT value FROM options WHERE business_id=? AND field=? ORDER BY value',b,f).map(o=>req.query.use?{...o,n:optUse(b,f,o.value)}:o))});
// Xóa lựa chọn khỏi danh sách (dòng sổ sách đã ghi giữ nguyên giá trị)
app.delete('/api/options',...A,(req,res)=>{const{b,f,value}=req.body||{};if(role(req,b)!='admin'||!okf(f)||f=='season.years')return res.status(403).json({error:'Không có quyền'});
 const r=db.prepare('DELETE FROM options WHERE business_id=? AND field=? AND value=?').run(b,f,String(value??''));res.json({ok:1,deleted:r.changes})});
app.post('/api/options',...A,(req,res)=>{const{b,f,value}=req.body,v=String(value||'').trim();if(role(req,b)!='admin'||!okf(f)||!v||v.length>100||(f=='season.years'&&!/^\d{4}$/.test(v)))return res.status(403).json({error:'Không có quyền hoặc dữ liệu không hợp lệ'});db.prepare('INSERT OR IGNORE INTO options(business_id,field,value) VALUES(?,?,?)').run(b,f,v);res.json({ok:1})});
// Mùa vụ đang làm việc (chọn 1 lần, dòng mới tự gán theo mùa vụ này)
app.get('/api/settings',...A,(req,res)=>{const b=+req.query.b;if(!role(req,b))return res.status(403).json({error:'Không có quyền'});res.json({season:db.prepare("SELECT value FROM settings WHERE business_id=? AND key='season'").get(b)?.value||''})});
app.post('/api/settings',...A,(req,res)=>{const{b,season}=req.body;if(role(req,b)!='admin'||!/^\d{4}$/.test(season))return res.status(403).json({error:'Không có quyền hoặc mùa vụ không hợp lệ'});db.prepare("INSERT INTO settings VALUES(?,'season',?) ON CONFLICT(business_id,key) DO UPDATE SET value=excluded.value").run(b,season);res.json({ok:1})});
// Kiểm tra từng ô dữ liệu trước khi ghi
const val=([k,ty,l,opt],v)=>{const e=v==null||String(v).trim()=='';if(opt&&e)return ty.endsWith('num')?null:''; // ô không bắt buộc để trống
 if(ty.endsWith('num')){if(e)throw `${l}: không được để trống`;const n=typeof v=='number'?v:Number(String(v).trim());if(!Number.isFinite(n)||Math.abs(n)>1e13)throw `${l}: số không hợp lệ`;return n}
 v=String(v??'').trim();
 if(ty=='date'){if(!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v)||new Date(v+'T00:00:00Z').toISOString().slice(0,10)!=v)throw `${l}: ngày không hợp lệ`;return v}
 if(ty=='month'){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(v))throw `${l}: tháng không hợp lệ`;return v}
 if(ty.startsWith('sel')){if(!ty.slice(4).split(',').map(o=>o.split('=')[0]).includes(v))throw `${l}: giá trị không hợp lệ`;return v}
 if(v.length>200)throw `${l}: tối đa 200 ký tự`;if(ty=='text'&&!v)throw `${l}: không được để trống`;return v};
const tb=(req,res,edit)=>{const t=T[req.params.t],b=+req.query.b,r=role(req,b);if(!t||t.b!=b||!r||(edit&&r!='admin')){res.status(403).json({error:edit&&r?'Tài khoản chỉ có quyền xem':'Không có quyền'});return}return t};
app.get('/api/data/:t',...A,(req,res)=>{const t=tb(req,res);if(!t)return;
 res.json(q(`SELECT * FROM ${req.params.t} WHERE business_id=? ORDER BY ${t.ord||t.cols[0][0]+' DESC'},id DESC`,+req.query.b))});
app.post('/api/data/:t',...A,wrap((req,res)=>{const t=tb(req,res,1),b=+req.query.b;if(!t)return;
 const c=t.cols.map(x=>x[0]),v=t.cols.map(x=>x[1]=='season'?null:val(x,req.body[x[0]]));
 t.cols.forEach((x,i)=>{if(x[1]=='season')v[i]=db.prepare("SELECT value FROM settings WHERE business_id=? AND key='season'").get(b)?.value||String(v[0]).slice(0,4)});
 db.prepare(`INSERT INTO ${req.params.t}(business_id,${c}) VALUES(?,${c.map(()=>'?')})`).run(b,...v);res.json({ok:1})}));
// Sửa dòng: cập nhật mọi cột nhập liệu, trừ Mùa vụ (đổi riêng bằng PATCH)
app.put('/api/data/:t/:id',...A,wrap((req,res)=>{const t=tb(req,res,1),b=+req.query.b;if(!t)return;
 const cs=t.cols.filter(x=>x[1]!='season'),r=db.prepare(`UPDATE ${req.params.t} SET ${cs.map(x=>x[0]+'=?').join(',')} WHERE id=? AND business_id=?`).run(...cs.map(x=>val(x,req.body[x[0]])),+req.params.id,b);
 if(!r.changes)return res.status(404).json({error:'Không tìm thấy dòng cần sửa'});res.json({ok:1})}));
app.patch('/api/data/:t/:id',...A,(req,res)=>{const t=tb(req,res,1),b=+req.query.b,y=String(req.body.season||'');if(!t)return;if(!t.cols.some(c=>c[1]=='season')||!/^\d{4}$/.test(y))return res.status(400).json({error:'Mùa vụ không hợp lệ'});
 db.prepare(`UPDATE ${req.params.t} SET season=? WHERE id=? AND business_id=?`).run(y,+req.params.id,b);res.json({ok:1})});
app.delete('/api/data/:t/:id',...A,(req,res)=>{const t=tb(req,res,1),b=+req.query.b;if(!t)return;
 db.prepare(`DELETE FROM ${req.params.t} WHERE id=? AND business_id=?`).run(+req.params.id,b);res.json({ok:1})});

// ================= PHÒNG TRỌ: HÓA ĐƠN THÁNG =================
// Tiền hóa đơn = tiền phòng + (điện mới − cũ) × giá điện + (nước mới − cũ) × giá nước + phí khác + phát sinh (± , vd giảm trừ ngày ở lẻ)
const rb=(req,res,edit)=>{const b=+req.query.b,r=role(req,b);
 if(!r||q('SELECT type FROM businesses WHERE id=?',b)[0]?.type!='rental'||(edit&&r!='admin')){res.status(403).json({error:edit&&r?'Tài khoản chỉ có quyền xem':'Không có quyền'});return 0}return b};
const num=(v,l,{opt,neg}={})=>{if(v==null||String(v).trim()===''){if(opt)return 0;throw `${l}: không được để trống`}
 const n=+v;if(!Number.isFinite(n)||Math.abs(n)>1e13||(!neg&&n<0))throw `${l}: số không hợp lệ`;return n};
const okM=m=>/^\d{4}-(0[1-9]|1[0-2])$/.test(m||'');
// Chỉ số cũ = chỉ số mới của hóa đơn gần nhất trước tháng này; phòng chưa có hóa đơn thì lấy chỉ số ban đầu của phòng
const prevR=(r,m)=>db.prepare('SELECT elec_new e,water_new w FROM rental_bills WHERE room_id=? AND (month<? OR month=? AND final=1) ORDER BY month DESC,final,id DESC LIMIT 1').get(r.id,m,m)||{e:r.elec_start||0,w:r.water_start||0};
// Nợ cũ của phòng: các hóa đơn tháng trước chưa trả đủ (cũ nhất trước)
const oldD=(room,tn,m,b)=>q('SELECT id,month,total-paid d FROM rental_bills WHERE room_id=? AND tenant=? AND business_id=? AND month<? AND total-paid>0 ORDER BY month',room,tn,b,m);
const chkMeter=(o,n,l)=>{if(n<o)throw `Chỉ số ${l} mới (${n}) nhỏ hơn chỉ số cũ (${o})`};
app.get('/api/rental/bills',...A,(req,res)=>{const b=rb(req,res),m=String(req.query.m||'');if(!b)return;if(!okM(m))return res.status(400).json({error:'Tháng không hợp lệ'});
 const rooms=q(`SELECT * FROM rental_rooms WHERE business_id=? ORDER BY ${T.rental_rooms.ord}`,b),bills=q('SELECT * FROM rental_bills WHERE business_id=? AND month=? ORDER BY final DESC,id',b,m).map(x=>({...x,old:oldD(x.room_id,x.tenant,m,b)}));
 res.json({rooms,bills,prev:Object.fromEntries(rooms.filter(r=>r.tenant&&!bills.some(x=>x.room_id==r.id&&!x.final)).map(r=>[r.id,prevR(r,m)])),
  months:q('SELECT DISTINCT month FROM rental_bills WHERE business_id=? ORDER BY month DESC',b).map(x=>x.month)})});
app.post('/api/rental/bills',...A,wrap((req,res)=>{const b=rb(req,res,1);if(!b)return;const{room_id,month}=req.body;if(!okM(month))throw 'Tháng không hợp lệ';
 const r=db.prepare('SELECT * FROM rental_rooms WHERE id=? AND business_id=?').get(+room_id,b);if(!r)throw 'Không tìm thấy phòng';if(!r.tenant)throw 'Phòng đang trống, chưa có người thuê';
 if(db.prepare('SELECT 1 FROM rental_bills WHERE room_id=? AND month=? AND final=0').get(r.id,month))throw `Phòng ${r.room} đã có hóa đơn tháng này`;
 const p=prevR(r,month),en=num(req.body.elec_new,'Chỉ số điện mới'),wn=num(req.body.water_new,'Chỉ số nước mới');chkMeter(p.e,en,'điện');chkMeter(p.w,wn,'nước');
 db.prepare(`INSERT INTO rental_bills(business_id,month,room_id,area,room,tenant,rent,elec_old,elec_new,elec_price,water_old,water_new,water_price,other_fee,extra,note) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
  .run(b,month,r.id,r.area,r.room,r.tenant,r.rent||0,p.e,en,r.elec_price||0,p.w,wn,r.water_price||0,r.other_fee||0,num(req.body.extra,'Phát sinh',{opt:1,neg:1}),String(req.body.note||'').trim().slice(0,200));res.json({ok:1})}));
app.put('/api/rental/bills/:id',...A,wrap((req,res)=>{const b=rb(req,res,1);if(!b)return;const v=req.body,L={rent:'Tiền phòng',elec_old:'Điện cũ',elec_new:'Điện mới',elec_price:'Giá điện',water_old:'Nước cũ',water_new:'Nước mới',water_price:'Giá nước',other_fee:'Phí khác',paid:'Đã thu'};
 const o=Object.fromEntries(Object.entries(L).map(([k,l])=>[k,num(v[k],l,{opt:k=='other_fee'||k=='paid'})]));o.extra=num(v.extra,'Phát sinh',{opt:1,neg:1});chkMeter(o.elec_old,o.elec_new,'điện');chkMeter(o.water_old,o.water_new,'nước');
 const r=db.prepare(`UPDATE rental_bills SET ${Object.keys(o).map(k=>k+'=?').join(',')},note=? WHERE id=? AND business_id=?`).run(...Object.values(o),String(v.note||'').trim().slice(0,200),+req.params.id,b);
 if(!r.changes)throw 'Không tìm thấy hóa đơn';res.json({ok:1})}));
// Thu tiền: trừ vào nợ cũ nhất của phòng trước (các tháng trước, chưa trả đủ), phần còn lại vào hóa đơn này.
// Số âm (trả lại / sửa thu nhầm) chỉ trừ ở hóa đơn này
app.post('/api/rental/bills/:id/pay',...A,wrap((req,res)=>{const b=rb(req,res,1);if(!b)return;const a=num(req.body.amount,'Số tiền',{neg:1});if(!a)throw 'Số tiền phải khác 0';
 const x=db.prepare('SELECT * FROM rental_bills WHERE id=? AND business_id=?').get(+req.params.id,b);if(!x)throw 'Không tìm thấy hóa đơn';
 const up=db.prepare("UPDATE rental_bills SET paid=MAX(0,paid+?),paid_date=date('now','localtime') WHERE id=?");let rest=a;
 db.transaction(()=>{if(a>0)for(const o of oldD(x.room_id,x.tenant,x.month,b)){const p=Math.min(rest,o.d);up.run(p,o.id);rest-=p;if(rest<=0)break}if(rest)up.run(rest,x.id)})();
 res.json({ok:1,old:a-rest})}));
app.delete('/api/rental/bills/:id',...A,(req,res)=>{const b=rb(req,res,1);if(!b)return;db.prepare('DELETE FROM rental_bills WHERE id=? AND business_id=?').run(+req.params.id,b);res.json({ok:1})});

// ================= PHÒNG TRỌ: TRẢ PHÒNG =================
// Thông tin để thanh lý: phòng + các hóa đơn của người thuê hiện tại
app.get('/api/rental/rooms/:id/settle',...A,(req,res)=>{const b=rb(req,res);if(!b)return;const r=db.prepare('SELECT * FROM rental_rooms WHERE id=? AND business_id=?').get(+req.params.id,b);
 if(!r)return res.status(404).json({error:'Không tìm thấy phòng'});res.json({room:r,bills:q('SELECT id,month,final,total,paid FROM rental_bills WHERE room_id=? AND tenant=? ORDER BY month,final',r.id,r.tenant||''),
  meters:q('SELECT month,final,elec_new e,water_new w FROM rental_bills WHERE room_id=? ORDER BY month,final,id',r.id)})});
// Chỉ số cũ cho hóa đơn trả phòng: hóa đơn gần nhất đến hết tháng trả phòng (kể cả hóa đơn thường của chính tháng đó)
const prevF=(r,m)=>db.prepare('SELECT elec_new e,water_new w FROM rental_bills WHERE room_id=? AND month<=? ORDER BY month DESC,final DESC,id DESC LIMIT 1').get(r.id,m)||{e:r.elec_start||0,w:r.water_start||0};
const okD=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)==d;
// Trả phòng: (1) lập hóa đơn tháng cuối nếu chọn, (2) trừ tiền cọc vào nợ (cũ nhất trước), (3) lưu lịch sử, (4) làm trống phòng
app.post('/api/rental/rooms/:id/checkout',...A,wrap((req,res)=>{const b=rb(req,res,1);if(!b)return;const v=req.body,r=db.prepare('SELECT * FROM rental_rooms WHERE id=? AND business_id=?').get(+req.params.id,b);
 if(!r)throw 'Không tìm thấy phòng';if(!r.tenant)throw 'Phòng đang trống';if(!okD(v.date))throw 'Ngày trả phòng không hợp lệ';const m=v.date.slice(0,7);let bill=null;
 db.transaction(()=>{
  if(v.bill){if(db.prepare('SELECT 1 FROM rental_bills WHERE room_id=? AND month=? AND final=1').get(r.id,m))throw 'Phòng đã có hóa đơn trả phòng tháng này';
   const p=prevF(r,m),en=num(v.elec_new,'Chỉ số điện cuối'),wn=num(v.water_new,'Chỉ số nước cuối');chkMeter(p.e,en,'điện');chkMeter(p.w,wn,'nước');
   bill=db.prepare(`INSERT INTO rental_bills(business_id,month,room_id,area,room,tenant,rent,elec_old,elec_new,elec_price,water_old,water_new,water_price,other_fee,extra,note,final) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    .run(b,m,r.id,r.area,r.room,r.tenant,num(v.rent,'Tiền phòng tháng cuối'),p.e,en,r.elec_price||0,p.w,wn,r.water_price||0,num(v.other_fee,'Phí khác',{opt:1}),num(v.extra,'Khấu trừ / phát sinh',{opt:1,neg:1}),'Trả phòng'+(v.note?': '+String(v.note).trim().slice(0,180):'')).lastInsertRowid}
  const D=q('SELECT id,total-paid d FROM rental_bills WHERE room_id=? AND tenant=? AND total-paid>0 ORDER BY month,final',r.id,r.tenant),due=D.reduce((t,x)=>t+x.d,0),dep=r.deposit||0,alloc=[];
  let use=v.use_deposit?Math.min(dep,due):0,rest=use;for(const x of D){if(rest<=0)break;const p=Math.min(rest,x.d);db.prepare("UPDATE rental_bills SET paid=paid+?,paid_date=? WHERE id=?").run(p,v.date,x.id);alloc.push([x.id,p]);rest-=p}
  db.prepare(`INSERT INTO rental_checkouts(business_id,room_id,area,room,tenant,phone,move_in,out_date,deposit,dep_used,refund,due,remain,bill_id,alloc,room_json,note,created) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,datetime('now','localtime'))`)
   .run(b,r.id,r.area,r.room,r.tenant,r.phone,r.move_in,v.date,dep,use,v.use_deposit?dep-use:0,due,due-use,bill,JSON.stringify(alloc),JSON.stringify(r),String(v.note||'').trim().slice(0,200));
  // phòng trống; chỉ số cuối thành chỉ số ban đầu cho người thuê sau
  const e=bill?db.prepare('SELECT elec_new,water_new FROM rental_bills WHERE id=?').get(bill):null;
  db.prepare("UPDATE rental_rooms SET tenant='',phone='',move_in='',deposit=NULL,elec_start=COALESCE(?,elec_start),water_start=COALESCE(?,water_start) WHERE id=?").run(e?.elec_new??null,e?.water_new??null,r.id)})();
 res.json({ok:1})}));
app.get('/api/rental/checkouts',...A,(req,res)=>{const b=rb(req,res);if(!b)return;
 res.json(q('SELECT c.*,x.month bm,x.rent b_rent,x.elec_old,x.elec_new,x.elec_price,x.water_old,x.water_new,x.water_price,x.other_fee,x.extra,x.total b_total FROM rental_checkouts c LEFT JOIN rental_bills x ON x.id=c.bill_id WHERE c.business_id=? ORDER BY c.out_date DESC,c.id DESC',b).map(c=>{const r=db.prepare('SELECT tenant FROM rental_rooms WHERE id=?').get(c.room_id);
  return{...c,room_json:undefined,alloc:undefined,can_undo:!!r&&!r.tenant&&!db.prepare('SELECT 1 FROM rental_checkouts WHERE room_id=? AND id>?').get(c.room_id,c.id)}}))});
// Hoàn tác trả phòng (bấm nhầm): chỉ khi phòng vẫn trống và đây là lần trả phòng gần nhất của phòng
app.post('/api/rental/checkouts/:id/undo',...A,wrap((req,res)=>{const b=rb(req,res,1);if(!b)return;const c=db.prepare('SELECT * FROM rental_checkouts WHERE id=? AND business_id=?').get(+req.params.id,b);if(!c)throw 'Không tìm thấy lần trả phòng';
 const r=db.prepare('SELECT * FROM rental_rooms WHERE id=? AND business_id=?').get(c.room_id,b);if(!r)throw 'Phòng này đã bị xóa, không hoàn tác được';if(r.tenant)throw `Phòng ${r.room} đã có người thuê mới (${r.tenant}), không hoàn tác được`;
 if(db.prepare('SELECT 1 FROM rental_checkouts WHERE room_id=? AND id>?').get(c.room_id,c.id))throw 'Chỉ hoàn tác được lần trả phòng gần nhất của phòng';
 const al=JSON.parse(c.alloc||'[]'),fb=c.bill_id&&db.prepare('SELECT paid FROM rental_bills WHERE id=?').get(c.bill_id);
 if(fb&&fb.paid-(al.find(x=>x[0]==c.bill_id)?.[1]||0)>0.5)throw 'Hóa đơn trả phòng đã được thu thêm tiền. Hãy sửa "Đã thu" của hóa đơn đó về 0 trước khi hoàn tác';
 const o=JSON.parse(c.room_json);
 db.transaction(()=>{for(const[id,p]of al)db.prepare('UPDATE rental_bills SET paid=MAX(0,paid-?) WHERE id=?').run(p,id);if(c.bill_id)db.prepare('DELETE FROM rental_bills WHERE id=?').run(c.bill_id);
  db.prepare('UPDATE rental_rooms SET tenant=?,phone=?,move_in=?,deposit=?,elec_start=?,water_start=? WHERE id=?').run(o.tenant,o.phone,o.move_in,o.deposit,o.elec_start,o.water_start,r.id);
  db.prepare('DELETE FROM rental_checkouts WHERE id=?').run(c.id)})();res.json({ok:1})}));
app.use('/api',(req,res)=>res.status(404).json({error:'Không tìm thấy'}));
app.use((err,req,res,next)=>{if(err.status!=400&&err.status!=413)console.error(err);res.status(err.status||500).json({error:err.status==413?'Dữ liệu gửi lên quá lớn':err.status==400?'Dữ liệu không hợp lệ':'Lỗi máy chủ'})});
const PORT=+process.env.PORT||3000,HOST=process.env.HOST||'0.0.0.0';app.listen(PORT,HOST,()=>console.log(`Chạy tại http://localhost:${PORT}`));
