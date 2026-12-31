# ThieptotnghiepTrungHieu

Thiệp mời tốt nghiệp của Ngô Trung Hiếu: kéo ruy băng, cuộn giấy mở ra. Trang khách xem là HTML tĩnh.

## Sửa nội dung, mời khách

```
python admin.py
```

Trang admin mở ở http://127.0.0.1:8011/admin, đăng nhập `admin`, mật khẩu ở file `admin-password.txt` (tự tạo lần chạy đầu). Sửa chữ, ảnh, ngày hẹn, điểm hẹn, thêm khách rồi bấm Lưu. Thiệp xem ở http://127.0.0.1:8011, thiệp của từng khách ở `/<slug>/`.

- Trang admin chạy trên máy này, không nằm trong bản đưa lên mạng.
- Đổi mật khẩu: sửa `admin-password.txt`. Để trống thì máy tự đặt mật khẩu mới. Đang mở tunnel thì nên đặt mật khẩu dài, vì ai có link cũng thử đăng nhập được. File này không được đưa lên GitHub.
- Cho người ở nơi khác vào: giữ `python admin.py` chạy, mở cửa sổ khác chạy `cloudflared tunnel --url http://127.0.0.1:8011`, gửi họ link `https://….trycloudflare.com/admin`. Tắt lệnh này là link hết dùng được, mỗi lần chạy lại là một link mới.
- Nội dung lưu ở `invite.js`, khách ở `guests.json`, ảnh ở `assets/portrait.jpg`. Repo công khai thì ba thứ này cũng công khai.
- Ảnh hành trình: mục "Ảnh hành trình" trong trang admin, tối đa 60 tấm, lưu ở `assets/journey/`. Chưa có ảnh thì thiệp không có màn này. Repo công khai nên ảnh đẩy lên là ai cũng xem được.
- Link gửi khách mở được sau khi commit và đẩy lên `main`. Đổi tên miền thì sửa `SITE` trong `admin.py`.

Kiểm tra: `python test_admin.py`.

## Nguồn bản đồ

`assets/campus.js` dựng theo dữ liệu © [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL, 12/2026), phải giữ dòng ghi nguồn trên bản đồ. Hội trường lớn, khu A, vài khối giữa trường và các bãi cỏ bên trong đặt theo bản đồ hiện trạng 1/500 của trường, lệch 1-7 m. Độ cao các khối là ước lượng. Cây, xe, cửa sổ và đồ trên mái là vẽ thêm.

## Nguồn ảnh

`assets/hcmute-*.webp` cắt từ banner trên https://hcmute.edu.vn (10/2026), đã bỏ chữ kỷ niệm và logo, nối thêm bầu trời. Bản quyền thuộc Trường Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh. Xin phép trường hoặc thay ảnh khác trước khi đưa thiệp lên mạng.
