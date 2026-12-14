QUẢN LÝ KINH DOANH (quan-ly-dashboard)
======================================

Web app nhỏ để ghi sổ thu chi và xem báo cáo tổng quan cho 2 mảng kinh doanh:
Nhà Thuốc và Cafe. Chạy bằng Node.js + Express, dữ liệu lưu trong 1 file SQLite
(data.db), giao diện là 1 trang HTML duy nhất (public/index.html).


TÍNH NĂNG
---------
- Đăng nhập, phân quyền theo từng mảng kinh doanh (Nhà Thuốc, Cafe, và các mảng
  thêm sau này):
    + Không truy cập : không thấy mảng đó trên menu
    + Chỉ xem        : xem tổng quan và sổ sách
    + Xem & sửa      : thêm, sửa, xóa dữ liệu
- Quản trị hệ thống: toàn quyền mọi mảng, có thêm trang "Người dùng" để
  tạo tài khoản, khóa / mở khóa, đặt lại mật khẩu, xóa, và cấp quyền cho từng
  người theo từng mảng. Quyền thay đổi có hiệu lực ngay, không cần đăng nhập lại.
- Mọi người dùng có trang "Đổi mật khẩu".
- Trang Tổng quan: chỉ số chính, biểu đồ, bảng tổng kết.
    + Nhà Thuốc: tổng hợp theo tháng (doanh thu, lợi nhuận, giá vốn, nhập hàng,
      chi cá nhân, chi cố định, lợi nhuận ròng, vốn thực).
    + Cafe: tổng hợp theo năm / mùa vụ (thu, chi, tiền công, lợi nhuận).
- Các sổ nhập liệu:
    + Nhà Thuốc: Sổ Thu, Sổ Chi Linh Hoạt, Sổ Chi Cố Định, Điều chỉnh vốn
    + Cafe     : Sổ Chi, Tính Công, Sổ Thu
- Thêm / Sửa / Xóa từng dòng. Bấm "Sửa" để đưa dữ liệu của dòng lên form,
  chỉnh xong bấm "Lưu thay đổi".
- Ô nhập số tự thêm dấu chấm ngăn hàng nghìn (1.250.000). Ô "Số kí" dùng dấu
  phẩy cho phần lẻ (800,5).
- Ngày nhập theo dạng dd/mm/yyyy, tháng theo dạng mm/yyyy (có nút chọn lịch).
- Sổ nhà thuốc lọc theo tháng; sổ cafe lọc theo mùa vụ. Dòng mới tự gán theo
  mùa vụ đang chọn, có thể đổi mùa vụ của từng dòng ngay trong bảng.
- Các ô chọn (Nguồn, Đội, Đơn giá...) do admin tự thêm lựa chọn mới.
- Trang Tính Công: chia bảng theo đội, có nút "Lưu ảnh" để xuất bảng công ra PNG.


YÊU CẦU
-------
- Node.js 20 trở lên (https://nodejs.org)


CÀI ĐẶT VÀ CHẠY
---------------
1) Mở terminal tại thư mục dự án và cài thư viện:
       npm install
2) Chạy server:
       npm start
3) Mở trình duyệt: http://localhost:3000

Lần chạy đầu tiên, nếu chưa có data.db, server tự tạo database kèm dữ liệu mẫu
và 2 tài khoản:
    admin@local / admin123   (quản trị hệ thống)
    xem@local   / xem123     (chỉ xem)
Tài khoản nào còn dùng mật khẩu mặc định sẽ BẮT BUỘC đổi mật khẩu ngay khi
đăng nhập, trước khi dùng được bất kỳ chức năng nào.

Biến môi trường (không bắt buộc):
    PORT           cổng chạy server                         (mặc định 3000)
    HOST           địa chỉ lắng nghe; đặt 127.0.0.1 khi chạy sau
                   reverse proxy để không ai truy cập thẳng cổng 3000
                                                            (mặc định 0.0.0.0)
    DB             đường dẫn file database                  (mặc định data.db)
    TRUST_PROXY    đặt 1 khi chạy sau Nginx / Caddy / Cloudflare (để nhận
                   đúng HTTPS và IP thật của người dùng)
    COOKIE_SECURE  đặt 1 để luôn gắn cờ Secure cho cookie (chỉ gửi qua HTTPS)

Ví dụ trên Windows PowerShell:
    $env:PORT=8080; $env:DB="D:\du-lieu\data.db"; npm start

Lưu ý: sau khi sửa server.js phải tắt server (Ctrl + C) rồi chạy lại npm start.
Phiên đăng nhập lưu trong database nên khởi động lại server không làm mất phiên.


BẢO MẬT
-------
- Mật khẩu mã hóa một chiều bằng bcrypt (cost 12); mật khẩu cũ cost thấp hơn
  tự được nâng cấp ở lần đăng nhập kế tiếp.
- Quy định mật khẩu: 8–72 byte, có cả chữ và số, không nằm trong danh sách mật
  khẩu phổ biến, không chứa tên email.
- Mật khẩu tạm (khi tạo user / đặt lại mật khẩu) được tạo ngẫu nhiên 12 ký tự,
  chỉ hiện 1 lần cho quản trị viên; người dùng phải đổi ở lần đăng nhập đầu.
- Đăng nhập sai 5 lần cho cùng 1 email, hoặc 20 lần từ cùng 1 IP: khóa 15 phút.
  Thông báo lỗi không tiết lộ email có tồn tại hay không.
- Phiên đăng nhập: mã ngẫu nhiên 256 bit, database chỉ lưu bản băm SHA-256.
  Tự hết hạn sau 12 giờ không dùng hoặc tối đa 7 ngày.
  Đổi mật khẩu -> các thiết bị khác bị đăng xuất. Khóa tài khoản hoặc đặt lại
  mật khẩu -> người đó bị đăng xuất khỏi mọi thiết bị ngay lập tức.
- Cookie: HttpOnly, SameSite=Strict, thêm Secure khi chạy HTTPS.
- Chống CSRF: yêu cầu thay đổi dữ liệu phải có header X-Requested-With và
  Origin trùng với tên miền của web.
- Chống XSS: mọi dữ liệu người dùng nhập đều được mã hóa ký tự HTML trước khi
  hiển thị; Content-Security-Policy chỉ cho chạy script từ chính server
  (Chart.js và html2canvas để sẵn trong public/vendor, không tải từ CDN).
- Header bảo mật: CSP, X-Frame-Options (chống nhúng trang), nosniff,
  Referrer-Policy, Permissions-Policy, HSTS (khi chạy HTTPS).
- Kiểm tra dữ liệu phía server: đúng định dạng ngày / tháng / số, giá trị trong
  danh sách cho phép, giới hạn độ dài. Mọi câu SQL dùng tham số.
- Phân quyền kiểm tra ở server cho từng yêu cầu, không chỉ ẩn nút trên giao diện.
- Luôn còn ít nhất 1 quản trị viên: không thể tự khóa, tự bỏ quyền quản trị
  hay tự xóa tài khoản đang đăng nhập.

KHI ĐƯA LÊN INTERNET (bắt buộc HTTPS):
    Chạy app sau một reverse proxy có HTTPS, ví dụ Caddy (tự lấy chứng chỉ):
        ten-mien-cua-ban.com {
            reverse_proxy 127.0.0.1:3000
        }
    và chạy app với:  HOST=127.0.0.1  TRUST_PROXY=1  COOKIE_SECURE=1
    Nên sao lưu data.db định kỳ ra nơi khác.


CẤU TRÚC THƯ MỤC
----------------
    server.js            Server Express: API, phân quyền, tạo bảng, nâng cấp DB cũ
    public/index.html    Khung giao diện + CSS
    public/app.js        Toàn bộ JavaScript của giao diện
    public/vendor/       Chart.js 4.4.1 và html2canvas 1.4.1 (để sẵn, không dùng CDN)
    import-nhathuoc.js   Script nhập lại dữ liệu nhà thuốc năm 2026
    import-cafe.js       Script nhập lại dữ liệu cafe
    package.json         Khai báo thư viện và lệnh npm
    data.db              Database SQLite (tự tạo, KHÔNG đưa lên git)


SCRIPT NHẬP DỮ LIỆU
-------------------
    npm run import-nhathuoc
    npm run import-cafe

Cảnh báo: mỗi script XÓA TOÀN BỘ dữ liệu của mảng tương ứng rồi nhập lại từ số
liệu ghi sẵn trong file. Script tự sao lưu data.db thành
data.db.backup-<thời gian> trước khi xóa, và dừng lại không xóa gì nếu số liệu
không khớp tổng đã kiểm tra. Chỉ chạy khi thật sự muốn nhập lại từ đầu.


THÊM MỘT SỔ NHẬP LIỆU MỚI
-------------------------
Các sổ được khai báo trong biến T ở đầu server.js. Mỗi sổ gồm:
    b      id cơ sở kinh doanh (1 = Nhà Thuốc, 2 = Cafe)
    label  tên hiển thị trên menu
    cols   danh sách cột [tên cột, kiểu, nhãn]
           kiểu: date, month, num, text,
                 opt (chọn từ danh sách, admin tự thêm), optnum (như opt nhưng là số),
                 sel:giatri=Nhãn,... (danh sách cố định),
                 season (mùa vụ)
    gen    (tùy chọn) cột tự tính, ví dụ thành tiền = số kí x đơn giá
Server tự tạo bảng khi khởi động; giao diện tự sinh form và bảng từ khai báo này.
Mảng kinh doanh mới cần thêm 1 dòng vào bảng businesses (id, tên, loại). Mảng
mới tự xuất hiện trong trang Người dùng để cấp quyền. Trang Tổng quan hiện
mới tính riêng cho loại 'pharmacy' và 'cafe'; loại mới cần thêm phần tính
toán trong /api/dashboard.


API (dùng nội bộ bởi giao diện)
-------------------------------
    POST   /api/login                  đăng nhập
    POST   /api/logout                 đăng xuất
    GET    /api/me                     thông tin tài khoản và danh sách sổ
    POST   /api/password               đổi mật khẩu của chính mình
    GET    /api/users                  danh sách người dùng       (quản trị)
    POST   /api/users                  tạo người dùng             (quản trị)
    PUT    /api/users/:id              sửa thông tin, khóa, quyền (quản trị)
    POST   /api/users/:id/reset        đặt lại mật khẩu tạm       (quản trị)
    DELETE /api/users/:id              xóa người dùng             (quản trị)
    GET    /api/dashboard?b=ID         số liệu trang tổng quan
    GET    /api/data/:sổ?b=ID          danh sách dòng
    POST   /api/data/:sổ?b=ID          thêm dòng            (quyền Xem & sửa)
    PUT    /api/data/:sổ/:id?b=ID      sửa dòng             (quyền Xem & sửa)
    PATCH  /api/data/:sổ/:id?b=ID      đổi mùa vụ của dòng  (quyền Xem & sửa)
    DELETE /api/data/:sổ/:id?b=ID      xóa dòng             (quyền Xem & sửa)
    GET/POST /api/options              danh sách lựa chọn cho ô chọn
    GET/POST /api/settings             mùa vụ đang làm việc


SAO LƯU
-------
Toàn bộ dữ liệu nằm trong file data.db. Muốn sao lưu chỉ cần tắt server rồi
chép file này sang nơi an toàn. File data.db và các bản backup đã được loại khỏi
git trong .gitignore, vì chứa số liệu kinh doanh thật.
