# thiep-tot-nghiep

Thiệp mời tốt nghiệp của Ngô Trung Hiếu. HTML tĩnh, không cần build.

## Các phương án

Mỗi nhánh là một phương án và chỉ thêm `index.html`. Nội dung dùng chung nằm trên `main`.

| Nhánh | Ý tưởng |
|---|---|
| `tung-mu` | Tung mũ lên trời đêm, sao tụ thành tên |
| `cuon-bang` | Kéo ruy băng, cuộn giấy mở ra |
| `thiep-noi` | Lật nắp thiệp, tòa M1 dựng lên kiểu pop-up |

Tên nhánh thật có dạng `claude/<tên>-<mã>`, xem bằng `git branch`.

## Sửa nội dung

- Ngày giờ, địa điểm, lời mời: sửa trong `invite.js`.
- Link bản đồ: mở Google Maps, chọn địa điểm, bấm "Chia sẻ", dán link vào `mapUrl`.
- Ảnh: chép ảnh dọc 3:4 vào `assets/`, rồi sửa `portrait` trong `invite.js`.

## Chạy thử

```
python -m http.server 8000
```

Mở http://localhost:8000.

## Nguồn ảnh

`assets/hcmute-*.webp` cắt từ banner trên https://hcmute.edu.vn (10/2026), đã bỏ chữ kỷ niệm và logo, nối thêm bầu trời. Bản quyền thuộc Trường Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh. Xin phép trường hoặc thay ảnh khác trước khi đưa thiệp lên mạng.
