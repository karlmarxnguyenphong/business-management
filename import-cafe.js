// XÓA TOÀN BỘ dữ liệu cafe (sổ chi, tính công, sổ thu) rồi nhập lại từ ảnh Notion.
// Tự sao lưu data.db trước khi xóa. Chỉ chạy 1 lần:  npm run import-cafe
// Không đụng tới dữ liệu nhà thuốc. Nếu số liệu không khớp tổng trong ảnh, script dừng lại và không xóa gì.
const D=require('better-sqlite3'),fs=require('fs'),file=process.env.DB||'data.db',db=new D(file);
// Sổ chi: [ngày, số tiền, mục đích, nguồn, mùa vụ (bỏ trống = năm của ngày)]
const E=[['2026-02-04',340000,'Vipac Kích Rể','Shopee'],['2026-02-08',900000,'Mua Humic Bỏ Cafe','Anh Thành'],['2026-03-01',7700000,'25-5-5 phân cafe','Anh Thành'],['2026-05-06',465000,'Humic Canada','Shopee'],['2026-05-07',2790000,'Phan Bỏ Cafe','Quang Nông'],['2026-05-17',445000,'Humic Canada','Shopee'],['2026-05-27',7935000,'Phân Bỏ cafe','Anh Thành'],['2026-06-01',4000000,'Dầu tưới cafe','Cây Xăng'],['2026-06-15',8100000,'Cắt cành cafe',''],['2026-06-24',1270000,'Thuốc cỏ cafe','FaceBook'],['2026-07-06',454000,'Humic Canada','Shopee'],['2026-07-13',10775000,'Phan bỏ cafe','Quang Nông'],['2026-09-04',5775000,'Phan bỏ cafe','Quang Nông'],['2026-09-07',6500000,'Phân bỏ cafe','Anh Thành'],['2026-12-07',15000000,'Tiền Thuê Đất','Chuyển Khoản Chủ Đất'],['2026-12-08',2070000,'Phân Lân Cút Sau Thu Hoạch','Quang Nông','2027']];
// Công: [số kí, đơn giá, đội]. Ảnh không có cột ngày nên dùng ngày tạm (giá 1.400 = 11/10, giá 1.200 = 10/11), mùa vụ 2026
const L=[[800.5,1400,'Hẹ'],[192.4,1400,'Mai'],[1249.3,1400,'Hẹ'],[292.1,1400,'Mai'],[525.7,1400,'Hẹ'],[117.7,1400,'Mai'],[329.2,1200,'Cảnh'],[1328.4,1200,'Hẹ'],[315.1,1200,'Cảnh'],[1297.8,1200,'Hẹ'],[412.2,1200,'Cảnh'],[1662.4,1200,'Hẹ'],[418.6,1200,'Cảnh'],[1799.8,1200,'Hẹ']];
// Sổ thu: [ngày, số kí, đơn giá, nguồn thu]
const S=[['2026-10-11',1541.4,17500,'Cafe'],['2026-10-12',643,17500,'Cafe'],['2026-11-10',992.9,17500,'Cafe'],['2026-12-03',78,67500,'Cari'],['2026-12-04',1657.6,15700,'Cafe'],['2026-12-05',1612.9,15700,'Cafe'],['2026-12-06',2074.6,15700,'Cafe'],['2026-12-07',2218.4,15700,'Cafe']];
// Kiểm tra với tổng trong ảnh
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0),r1=x=>Math.round(x*10)/10,amt=x=>Math.round(x[0]*x[1]);
const got=[sum(E.filter(e=>(e[4]||e[0].slice(0,4))=='2026'),e=>e[1]),sum(E.filter(e=>e[4]=='2027'),e=>e[1]),sum(L,amt),r1(sum(L,x=>x[0])),sum(S,s=>Math.round(s[1]*s[2])),r1(sum(S,s=>s[1]))],
 want=[72449000,2070000,13524980,10741.2,179614700,10818.8];
if(got.join()!=want.join())throw new Error(`Số liệu không khớp tổng trong ảnh: ${got} khác ${want}. Chưa xóa gì.`);
const bak=`${file}.backup-${Date.now()}`;fs.copyFileSync(file,bak);console.log('Đã sao lưu:',bak);
db.transaction(()=>{
 ['cafe_expenses','cafe_labor','cafe_sales'].forEach(t=>db.exec(`DELETE FROM ${t}`));
 db.exec("DELETE FROM options WHERE field IN ('cafe_expenses.description','cafe_expenses.vendor','cafe_labor.team','cafe_labor.unit_price','cafe_sales.source')");
 const e=db.prepare('INSERT INTO cafe_expenses(business_id,expense_date,amount,description,vendor,season) VALUES(2,?,?,?,?,?)'),
  l=db.prepare('INSERT INTO cafe_labor(business_id,work_date,kg,unit_price,team,season) VALUES(2,?,?,?,?,?)'),
  s=db.prepare('INSERT INTO cafe_sales(business_id,sale_date,kg,unit_price,source,season) VALUES(2,?,?,?,?,?)'),
  o=db.prepare('INSERT OR IGNORE INTO options(business_id,field,value) VALUES(2,?,?)'),op=(f,v)=>v&&o.run(f,String(v));
 E.forEach(([d,a,p,v,se])=>{e.run(d,a,p,v,se||d.slice(0,4));op('cafe_expenses.description',p);op('cafe_expenses.vendor',v)});
 L.forEach(([kg,pr,t])=>{l.run(pr==1400?'2026-10-11':'2026-11-10',kg,pr,t,'2026');op('cafe_labor.team',t);op('cafe_labor.unit_price',pr)});
 S.forEach(([d,kg,pr,src])=>{s.run(d,kg,pr,src,d.slice(0,4));op('cafe_sales.source',src)});
})();
console.log('Xong: cafe đã được nhập lại (16 dòng chi, 14 dòng công, 8 dòng thu). Dữ liệu nhà thuốc giữ nguyên.');
