QUẢN LÝ KINH DOANH (quan-ly-dashboard)
======================================

Web app nhỏ để ghi sổ thu chi và xem báo cáo tổng quan cho 2 mảng kinh doanh:
Nhà Thuốc và Cafe. Chạy bằng Node.js + Express, dữ liệu lưu trong 1 file SQLite
(data.db), giao diện là 1 trang HTML duy nhất (public/index.html).


TÍNH NĂNG
---------
- Đăng nhập, phân quyền theo từng cơ sở kinh doanh:
    + admin  : xem, thêm, sửa, xóa dữ liệu
    + viewer : chỉ xem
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
    admin@local / admin123   (full quyền)
    xem@local   / xem123     (chỉ xem)

=> Hãy đổi mật khẩu các tài khoản này trước khi đưa lên máy chủ thật.

Biến môi trường (không bắt buộc):
    PORT   cổng chạy server            (mặc định 3000)
    DB     đường dẫn file database      (mặc định data.db)

Ví dụ trên Windows PowerShell:
    $env:PORT=8080; $env:DB="D:\du-lieu\data.db"; npm start

Lưu ý: sau khi sửa server.js phải tắt server (Ctrl + C) rồi chạy lại npm start.
Phiên đăng nhập lưu trong bộ nhớ, nên mỗi lần khởi động lại server sẽ phải
đăng nhập lại.


CẤU TRÚC THƯ MỤC
----------------
    server.js            Server Express: API, phân quyền, tạo bảng, nâng cấp DB cũ
    public/index.html    Toàn bộ giao diện (HTML + CSS + JS, dùng Chart.js và
                         html2canvas qua CDN)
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


API (dùng nội bộ bởi giao diện)
-------------------------------
    POST   /api/login                  đăng nhập
    POST   /api/logout                 đăng xuất
    GET    /api/me                     thông tin tài khoản và danh sách sổ
    GET    /api/dashboard?b=ID         số liệu trang tổng quan
    GET    /api/data/:sổ?b=ID          danh sách dòng
    POST   /api/data/:sổ?b=ID          thêm dòng            (admin)
    PUT    /api/data/:sổ/:id?b=ID      sửa dòng             (admin)
    PATCH  /api/data/:sổ/:id?b=ID      đổi mùa vụ của dòng  (admin)
    DELETE /api/data/:sổ/:id?b=ID      xóa dòng             (admin)
    GET/POST /api/options              danh sách lựa chọn cho ô chọn
    GET/POST /api/settings             mùa vụ đang làm việc


SAO LƯU
-------
Toàn bộ dữ liệu nằm trong file data.db. Muốn sao lưu chỉ cần tắt server rồi
chép file này sang nơi an toàn. File data.db và các bản backup đã được loại khỏi
git trong .gitignore, vì chứa số liệu kinh doanh thật.
