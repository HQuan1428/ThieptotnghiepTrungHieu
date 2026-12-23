# thiep-tot-nghiep

Thiệp mời tốt nghiệp của Ngô Trung Hiếu. HTML tĩnh, không cần build.

## Các phương án

Mỗi nhánh là một phương án và chỉ thêm `index.html`. Nội dung dùng chung nằm trên `main`.

| Nhánh | Ý tưởng |
|---|---|
| `tung-mu` | Tung mũ lên trời đêm, sao tụ thành tên |
| `cuon-bang` | Kéo ruy băng, cuộn giấy mở ra |
| `ve-may-bay` | Xé vé máy bay, bảng lật chữ hiện thông tin |

## Sửa nội dung

- Ngày giờ, địa điểm, lời mời: sửa trong `invite.js`.
- Link bản đồ: mở Google Maps, chọn địa điểm, bấm "Chia sẻ", dán link vào `mapUrl`.
- Ảnh: chép ảnh dọc 3:4 vào `assets/`, rồi sửa `portrait` trong `invite.js`.

## Chạy thử

```
python -m http.server 8000
```

Mở http://localhost:8000.
