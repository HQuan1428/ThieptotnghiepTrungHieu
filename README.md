# thiep-tot-nghiep

Thiệp mời tốt nghiệp của Ngô Trung Hiếu: kéo ruy băng, cuộn giấy mở ra. HTML tĩnh, không cần build.

## Sửa nội dung

- Ngày giờ, địa điểm, lời mời: sửa trong `invite.js`.
- Liên hệ: điền `phone` trong `invite.js`. Một số dùng chung cho gọi điện, nhắn tin và Zalo.
- Điểm hẹn trong trường: sửa `meetAt` trong `invite.js`, chọn `"sanh"` hoặc `"hoi-truong"`. Bản đồ khuôn viên tự đổi đường đi.
- Link bản đồ: mở Google Maps, chọn địa điểm, bấm "Chia sẻ", dán link vào `mapUrl`.
- Ảnh: chép ảnh dọc 3:4 vào `assets/`, rồi sửa `portrait` trong `invite.js`.

## Chạy thử

```
python -m http.server 8000
```

Mở http://localhost:8000.

## Nguồn bản đồ

`assets/campus.js` dựng theo dữ liệu © [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL, 12/2026), phải giữ dòng ghi nguồn trên bản đồ. Hội trường lớn, khu A, vài khối giữa trường và các bãi cỏ bên trong đặt theo bản đồ hiện trạng 1/500 của trường, lệch 1-7 m. Độ cao các khối là ước lượng. Cây, xe, cửa sổ và đồ trên mái là vẽ thêm.

## Nguồn ảnh

`assets/hcmute-*.webp` cắt từ banner trên https://hcmute.edu.vn (10/2026), đã bỏ chữ kỷ niệm và logo, nối thêm bầu trời. Bản quyền thuộc Trường Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh. Xin phép trường hoặc thay ảnh khác trước khi đưa thiệp lên mạng.
