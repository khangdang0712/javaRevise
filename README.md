# Ôn tập Java

Trang web tĩnh để ôn phỏng vấn Java Core và Spring Boot: bài học có sơ đồ, trắc nghiệm có giải thích, câu hỏi tự luận. Không cần build, không cần backend; tiến độ lưu trong `localStorage` của trình duyệt.

## Cấu trúc

```
index.html              khung trang, nạp CSS và JS theo thứ tự
css/
  tokens.css            màu và font (sáng + tối) — đổi giao diện ở đây trước
  base.css              reset, chữ, tab, nút, chip
  learn.css             tab Kiến thức, trang bài học, thẻ câu hỏi
  quiz.css              làm bài và trang kết quả
  interview.css         câu hỏi phỏng vấn (flashcard)
  progress.css          tab Tiến độ
  figures.css           sơ đồ SVG và khung "Hình dung đời thường"
  picker.css            chọn nhóm khi làm bài
  responsive.css        màn hình hẹp, giảm chuyển động
js/
  data/questions.js     câu trắc nghiệm (Q) và mục kiến thức của từng câu (QSEC, QSEC2)
  data/lessons.js       bài học, mục, cách phân nhóm (GROUPS)
  data/cards.js         câu hỏi tự luận phỏng vấn
  data/analogies.js     ví dụ đời thường cho từng câu (VD)
  figures.js            sơ đồ minh họa
  app.js                logic giao diện
```

Thứ tự `<script>` trong `index.html` là bắt buộc: dữ liệu trước, `app.js` sau cùng.

## Thêm một câu hỏi

1. `js/data/questions.js`: thêm object vào `Q.push(...)`. Đáp án đúng đặt ở vị trí `a: 0`; trang tự xáo thứ tự khi hiển thị.
2. Cũng trong file đó: thêm `id: 'bài#mục'` vào `QSEC2` để câu hỏi gợi ý đúng phần kiến thức khi trả lời sai.
3. `js/data/analogies.js`: thêm ví dụ đời thường cho câu đó.

## Chạy thử trên máy

Mở thẳng `index.html` bằng trình duyệt là chạy được. Hoặc chạy một server tĩnh:

```bash
python3 -m http.server 8000
```

rồi mở http://localhost:8000.
