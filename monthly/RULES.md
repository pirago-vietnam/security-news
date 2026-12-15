# RULES - Quy chuẩn viết Báo cáo An ninh Mạng PiraGo

## 1. Quy định chung về file & template
- Mỗi tháng gồm **1 file dữ liệu song ngữ** và **2 file stub** (không viết HTML bảng bằng tay):
  - `_data/monthly/YYYY-mm.yml`: toàn bộ nội dung Việt + Nhật (sao chép từ `_templates/monthly-data.yml`).
  - `monthly/YYYY-mm.html`: stub tiếng Việt (sao chép từ `_templates/monthly-stub.html`).
  - `monthly/ja/YYYY-mm.html`: stub tiếng Nhật (sao chép từ `_templates/monthly-stub-ja.html`, đã có `lang: ja` và `permalink: /ja/monthly/YYYY-mm/`).
- Stub chỉ chứa Front Matter và một dòng `{% include monthly-report.html %}`:
```yaml
---
layout: default
monthly: "2026-11"
redirect_from:
  - /monthly/2026-11.html
---
```
- Tiêu đề, mô tả, breadcrumb, bảng, thanh tìm kiếm, badge mức độ và nhãn cột đều do `_includes/monthly-report.html`, `_layouts/default.html` và `_data/i18n.yml` dựng từ file dữ liệu, nên không cần khai báo lại.
- Header, Footer, thẻ tóm tắt ở `index.html` / `ja/index.html` tự lặp theo `_data/monthly/*`: **không cần sửa tay** khi thêm tháng mới. Tháng mới nhất tự nhận badge "Mới".

## 2. Tiêu chuẩn nội dung
- Nội dung trình bày dạng bảng rõ ràng, tóm tắt dễ hiểu cho kỹ sư và quản lý dự án. **Mỗi dòng bảng (`task`, `summary`, `impact`, `fix`) phải viết ngắn gọn, súc tích, tối đa khoảng 3 dòng hiển thị** (khoảng 180-260 ký tự cho `summary`/`task`, 80-130 ký tự cho `impact`/`fix`); nếu một nhóm có quá nhiều mục lớn, tách thành 2 dòng riêng thay vì dồn vào một ô dài, vẫn giữ đủ mã CVE/KEV, phiên bản vá, hạn xử lý và link phân tích.
- Section `type: actions | component | provider` tạo bảng với các cột **Mức độ** (`sev`: `crit`, `high`, `med`, `low`), **Ảnh hưởng tới hệ thống nào** (`impact`), **Cách xử lý / Cần làm gì** (`fix`). Section `type: list` tạo danh sách (ghi chú độ tin cậy, nguồn tham khảo).
- Cột **Hạn đề xuất** (`due`) trong bảng `type: actions` phải ghi cụ thể thời điểm cần làm (ví dụ: `Ngay lập tức`, `Trước DD/MM/YYYY`, `Trước khi deploy...`, `Sau khi có bản vá...`; bản `ja`: `即時`, `YYYY年M月D日 まで`, ...); tránh ghi chung chung như `Trong tuần` hay `Trong tháng`.
- **Định dạng ngày tháng:** Tiếng Việt (`vi`) luôn dùng `DD/MM/YYYY` (rút gọn `DD/MM`, ví dụ `15/12/2026`, `15/12`). Tiếng Nhật (`ja`) dùng phong cách Nhật có chữ kanji `YYYY年M月D日` (rút gọn `M月D日`, ví dụ `2026年12月15日`, `12月5日`) cho mọi nội dung hiển thị (header, card, mô tả, văn bản và bảng bao gồm cột `due`). Chỉ giữ định dạng ISO (`YYYY-MM-DD` / `YYYY-MM`) cho tên file, slug, URL, metadata nội bộ và lệnh CLI.
- Mọi trường văn bản phải có đủ cả `vi` và `ja` (riêng `name` có thể là chuỗi dùng chung). Cho phép HTML trong nội dung; link nội bộ dùng tiền tố `@home@`, ví dụ `<a href="@home@monthly/2026-10/">`.
- **Không dịch các từ ngữ kỹ thuật:** Giữ nguyên tiếng Anh đối với thuật ngữ kỹ thuật chuyên ngành (ví dụ: RCE, XSS, SSRF, UAF, OAuth, API, webhook, payload, endpoint, container, sandbox, token, secret, inject, advisory, patch...) ở cả bản `vi` và `ja`, không dịch nghĩa sang tiếng Việt hay tiếng Nhật.
- Thanh tìm kiếm nhanh `#tableFilterInput` được include dựng sẵn ở đầu trang.

## 3. Các thành phần trọng tâm cần rà soát
- **Hạ tầng (Infrastructure):** AWS, GCP
- **Ngôn ngữ & Runtime:** NodeJS, PHP, Java, Ruby (RoR), JavaScript
- **Framework:** Next.js, Nuxt, Quasar, Laravel, Spring Boot
- **Trình duyệt & Package:** Chrome/V8, npm, Composer, Maven

## 4. Xuất bản lên GitHub Pages
- Hệ thống sử dụng thuần **Jekyll** tích hợp sẵn của GitHub Pages, **không cần chạy lệnh build nào**.
- Khi tạo báo cáo mới: thêm đủ 3 file ở mục 1 (dữ liệu + 2 stub), bao gồm cả khối `card` cho thẻ tóm tắt trên trang chủ.
- Kiểm tra cục bộ: `mise exec -- bundle exec jekyll build` (hoặc `jekyll serve`), mở cả bản `/` và `/ja/`.
- Chỉ cần `git commit` và `git push` lên branch `main`, GitHub Pages sẽ tự động biên dịch và áp dụng layout chung (Header, Footer, CSS).
