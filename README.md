# homeguard-site

Trang web giới thiệu HomeGuard: HTML/CSS tĩnh, không framework, chạy trên GitHub Pages.

| Trang | Nội dung |
|---|---|
| `index.html` | Trang chủ: video, 6 tính năng, cách hoạt động, câu hỏi thường gặp |
| `bang-gia.html` | Bảng giá, đọc trực tiếp `plans.json` của repo keys (cùng nguồn với app) |
| `huong-dan.html` | Hướng dẫn cài từng bước |
| `lien-he.html` | Zalo, những gì cần gửi kèm |
| `bao-mat.html` | Chính sách bảo mật |

## Sửa thường gặp
- **Video YouTube:** đăng video xong, điền id video vào `youtubeId` ở đầu `assets/js/site.js`. Khi còn để trống, bấm
  vào ảnh video sẽ mở trang hướng dẫn.
- **Giá:** không sửa ở đây. Trang đọc `https://raw.githubusercontent.com/pjnjohn/homeguard-keys/main/plans.json`;
  không đọc được thì dùng bản dự phòng `FALLBACK_PLANS` trong `site.js` (giữ bằng `default_plans.py` của app). Trang
  không hiện thông tin tài khoản ngân hàng.
- **Menu và chân trang** lặp lại trong cả 5 file HTML: đổi một chỗ thì đổi cả 5.
- **Tiếng Anh:** nút VI/EN trên menu đổi chữ ngay trên trang (nhớ lựa chọn; link `?lang=en` mở thẳng bản tiếng Anh).
  Trang viết bằng tiếng Việt trong HTML; bản dịch nằm ở `assets/js/i18n-en.js` dạng `"câu tiếng Việt": "câu tiếng Anh"`.
  **Sửa hoặc thêm một câu tiếng Việt thì phải sửa/thêm dòng tương ứng trong file đó**, nếu không câu ấy vẫn hiện tiếng
  Việt ở bản tiếng Anh. Mở trang với `?lang=en&i18n=debug` để xem danh sách câu chưa dịch ở cuối trang.
- **Sáng/tối:** nút trên menu; mặc định theo cài đặt của máy người xem. Màu nằm ở đầu `assets/css/site.css`
  (`:root` và `:root[data-theme="dark"]`). `assets/js/early.js` áp lựa chọn trước khi trang hiện ra.

## Đưa lên mạng
1. Tạo repo public `homeguard-site` trên GitHub, đẩy thư mục này lên.
2. Repo → Settings → Pages → Source: *Deploy from a branch*, branch `main`, thư mục `/ (root)`.
3. Có tên miền: thêm file `CNAME` chứa tên miền (ví dụ `homeguard.vn`), rồi ở nhà cung cấp tên miền tạo bản ghi
   `CNAME www → pjnjohn.github.io` và 4 bản ghi `A` cho tên miền gốc theo hướng dẫn GitHub Pages. Bật *Enforce HTTPS*.
