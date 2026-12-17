# RULES - Quy chuẩn Layout & Format cho Trang Sự cố & Lỗ hổng (`featured/`)

Tài liệu này mô tả cấu trúc layout, CSS, dàn bài và quy trình chuẩn khi tạo mới hoặc cập nhật các trang **Phân tích lỗ hổng** (`vulnerability`) và **Báo cáo sự cố** (`incident`) trong thư mục `featured/` của PiraGo Security News.

---

## 1. Cấu trúc thư mục & File song ngữ

Mỗi case đặt trong `featured/<type>/<case-slug>/` (`<type>` là `vulnerabilities` cho lỗ hổng, `incidents` cho sự cố) gồm các file sau:

- **Trang tiếng Việt** (mặc định, URL `/featured/<type>/<case-slug>/<page-name>/`):
  - Lỗ hổng: `featured/vulnerabilities/<case-slug>/analysis.html` (hoặc `advisory.html` với đợt vá tổng hợp)
  - Sự cố: `featured/incidents/<case-slug>/incident_report.html` (hoặc `<name>_security_incident_report.html`)
- **Trang tiếng Nhật** (bắt buộc có `lang: ja` và `permalink` tường minh):
  - `featured/<type>/<case-slug>/ja/analysis.html` (hoặc `ja/incident_report.html`)
- **Ảnh Open Graph (OG)** (dùng chung cho cả `vi` và `ja`):
  - `featured/<type>/<case-slug>/<name>-og.png` (kích thước `1200×630`)

---

## 2. Front Matter chuẩn

> **Quy tắc đặt tiêu đề (`title`, `<h1>`, `_data/featured.yml`):** Tiêu đề phải nêu rõ **đối tượng/thành phần bị ảnh hưởng**, **mã định danh** (CVE/GHSA/MAL nếu có) và **bản chất lỗ hổng / tác động thực tế** (ví dụ: RCE, thoát sandbox, đánh cắp token, thực thi mã lúc build...). Tránh dùng nguyên tiêu đề chung chung từ bài blog/tin nguồn (như *"… Today"*, *"Weekly Roundup"*); cả bản `vi` và `ja` phải thể hiện rõ rủi ro kỹ thuật ngay khi đọc tiêu đề.

### Bản tiếng Việt (`vi`)
```yaml
---
layout: default
title: "<Tên đối tượng / CVE> - <Tóm tắt ngắn tác động>"
description: "<Mô tả SEO 1–2 câu: phạm vi, nguyên nhân chính, bản vá / trạng thái>"
image: "/featured/<type>/<case-slug>/<name>-og.png"
category: "Phân tích lỗ hổng"   # hoặc "Sự cố an ninh" / "Sự cố vận hành"
---
```

### Bản tiếng Nhật (`ja`)
Bắt buộc thêm `lang: ja` và `permalink` giữ tiền tố `/ja/` để `_layouts/default.html` và `_includes/header.html` nhận diện đúng ngôn ngữ:
```yaml
---
layout: default
lang: ja
title: "<Tiêu đề tiếng Nhật>"
description: "<Mô tả SEO tiếng Nhật>"
image: "/featured/<type>/<case-slug>/<name>-og.png"
category: "脆弱性分析"          # hoặc "セキュリティインシデント" / "運用障害レポート"
permalink: /ja/featured/<type>/<case-slug>/<page-name>/
---
```

---

## 3. CSS dùng chung & Design Tokens

`_layouts/default.html` tự nạp `assets/css/featured.css` cho mọi trang có nguồn trong `featured/`, kể cả bản Nhật. Tệp này dùng các token từ `assets/css/pirago-theme.css` và định nghĩa chung `.an-nav`, `.an-sec`, `.kpi-grid`, `.kpi-card`, `.fig` cùng kiểu đánh số, bullet, bảng và khối lệnh. Không thêm `<style>` riêng vào từng bài hay sao chép CSS giữa hai ngôn ngữ; nếu cần biến thể, đặt trong cùng stylesheet và giới hạn selector theo class thành phần hoặc `data-featured-case`.

- Đối chiếu mỗi sơ đồ với một bài cùng loại: cam cho bước kiểm tra/cảnh báo, đỏ cho rủi ro, xanh cho bản vá/xác minh. Dùng nhãn chữ bên cạnh màu. Phân biệt bố cục chuỗi rủi ro, hàng trạng thái bản vá, nhánh Có/Không và quy trình vá có số bước/hộp tạm thời nét đứt.
- Dùng `<ul>` cho gạch đầu dòng và một `<ol class="featured-steps">` cho toàn bộ quy trình có thứ tự; đặt khối lệnh trong đúng `<li>`. Số và thứ tự bước phải khớp sơ đồ, dấu đầu dòng phải nhìn rõ và không bị cắt trên mobile.

> **Lưu ý CSS variables:** Luôn dùng biến trong `pirago-theme.css` (`--crit`, `--high`, `--med`, `--low`, `--text`, `--text-muted`, `--bg-subtle`, `--card`, `--line`, `--pirago-blue`, `--pirago-navy`, `--radius-md`, `--font-mono`) để hỗ trợ đồng thời Light/Dark mode.

---

## 4. Cấu trúc khung trang chung (Top-to-Bottom)

Mọi trang trong `featured/` đều tuân theo thứ tự các khối sau:

1. **Header báo cáo (`.report-header`)**:
   - `<h1>`: Tiêu đề đầy đủ của bài viết.
   - `<p class="sub">`: **Bắt buộc ghi rõ ngày công bố/xảy ra ban đầu** (`Công bố: <strong>DD/MM/YYYY</strong> · ` hoặc `Xảy ra / Công bố: <strong>DD/MM/YYYY</strong> · ` ở đầu dòng; bản `ja`: `公開日：<strong>YYYY年M月D日</strong> · ` / `発生・公開日：<strong>YYYY年M月D日</strong> · `), kèm ngày cập nhật (`Cập nhật đến <strong>DD/MM/YYYY</strong>` / `<strong>YYYY年M月D日</strong> 時点`), tóm tắt nguồn chính, link tới bản tin tháng tương ứng (`<a href="{{ '/monthly/YYYY-mm/' | relative_url }}">...</a>` hoặc `/ja/monthly/YYYY-mm/`), và badge mức độ `<span class="badge crit|high|med|low">...</span>` + điểm CVSS (nếu có).
   - **Định dạng ngày tháng bắt buộc:** Toàn bộ nội dung hiển thị tiếng Việt (`vi`) dùng **`DD/MM/YYYY`** (rút gọn `DD/MM`). Tiếng Nhật (`ja`) dùng phong cách Nhật có chữ kanji **`YYYY年M月D日`** (rút gọn `M月D日`, ví dụ `2026年12月5日`, `12月5日`) cho header, card, mô tả, văn bản và bảng (`<table>`); chỉ các sơ đồ SVG hoặc badge siêu hẹp mới dùng **`YYYY/MM/DD`** (`MM/DD` hoặc `M/D`) nếu cần tiết kiệm chỗ. Chỉ giữ `YYYY-MM-DD` / `YYYY-MM` cho slug, URL, metadata nội bộ (`# disclosed: YYYY-MM-DD`, `month: "YYYY-MM"`) và lệnh CLI trong `<pre>`/`<code>`.
2. **Hộp tóm tắt hành động / Đọc trước (`blockquote.callout`)**:
   - Với **Lỗ hổng**: `<strong>Đọc trước:</strong>` nêu bản vá triệt để, workaround tạm thời (nếu có), và lưu ý *"Trang này không chứa mã khai thác."* (`本ページには攻撃コードは含まれません。`).
   - Với **Sự cố**: `<strong>TL;DR (dễ hiểu):</strong>` tóm tắt ngắn gọn chuyện gì đã xảy ra, quy mô, nguyên nhân gốc và trạng thái hiện tại. **Viết phù hợp cho cả người non-tech** (PM, quản lý, nhân sự không chuyên kỹ thuật): giải thích dễ hiểu bằng ngôn ngữ phổ thông, tránh thuật ngữ chuyên sâu chưa được diễn giải, nêu rõ tác động thực tế và việc cần làm.
   - **Định dạng bắt buộc: gạch đầu dòng, không viết một đoạn văn dài.** Dùng 1 câu dẫn `<p><strong>TL;DR (dễ hiểu):</strong> …</p>` rồi `<ul>` gồm 3–5 `<li>`, mỗi ý ngắn 1–2 câu, mở đầu bằng nhãn in đậm: *Chuyện gì xảy ra / Quy mô / Nguyên nhân / Hiện trạng / Cần làm gì?* (`ja`: `何が起きた？ / 規模 / 原因 / 現状 / やること`).
3. **KPI Grid (`.kpi-grid`)** *(dành cho trang Sự cố, hoặc lỗ hổng có nhiều số liệu nổi bật)*:
   - 3–4 `.kpi-card` hiển thị các con số chốt (thời gian gián đoạn, số tài khoản/quốc gia ảnh hưởng, thiệt hại, mã sự cố / trạng thái).
4. **Thanh điều hướng nhanh (`nav.an-nav`)**:
   - Các pill link `<a href="#section-id">...</a>` trỏ tới từng `h2[id]` bên dưới.
   - **ID neo (`id` / `#`) bắt buộc dùng tiếng Anh** (ví dụ `#tldr`, `#summary`, `#scope`, `#remediation`, `#sources`) và dùng thống nhất cho cả bản `vi` và `ja`.
5. **Các phân đoạn nội dung (`<section class="an-sec">`)**:
   - Mỗi section bắt đầu bằng `<h2 id="...">...</h2>`, bên trong dùng danh sách `<ul>`/`<ol>`, bảng bọc trong `<div class="table-wrap"><table>...</table></div>`, khối lệnh `<pre><code class="language-bash">...</code></pre>` (tự động highlight bởi `Shiki` trong `_layouts/default.html`), và sơ đồ `<figure class="fig">`.
   - **Không dịch các từ ngữ kỹ thuật:** Giữ nguyên tiếng Anh đối với thuật ngữ kỹ thuật chuyên ngành (như RCE, XSS, SSRF, UAF, OAuth, API, webhook, payload, endpoint, container, sandbox, token, secret, inject, advisory...) ở cả bản `vi` và `ja` (riêng phần `TL;DR (dễ hiểu)` ưu tiên diễn giải bằng ngôn ngữ phổ thông cho người non-tech).

---

## 5. Dàn bài chuẩn theo từng loại trang

### A. Trang Phân tích Lỗ hổng (`category: vulnerability`)

Tham khảo chuẩn: `featured/vulnerabilities/ruby-ghsa-34m4-m9fh-gqp5/analysis.html`, `featured/vulnerabilities/nginx-cve-2026-123007/analysis.html`, `featured/vulnerabilities/linux-cve-2026-99312/analysis.html`.

> **Nguyên tắc viết ngắn gọn & ưu tiên sơ đồ:**
> - **Lấy sơ đồ và KPI card làm trung tâm:** Mở đầu bằng `.kpi-grid` (4 thẻ) và dẫn dắt các mục chính bằng sơ đồ SVG (`<figure class="fig">`: chuỗi tấn công, cơ chế, tổng quan trạng thái bản vá, cây quyết định, quy trình xử lý 4 bước) để người đọc nắm bức tranh tổng thể ngay khi lướt qua.
> - **Giảm độ khó & tránh dàn trải:** Mỗi mục giải thích chỉ giữ **3–4 gạch đầu dòng ngắn** (1–2 câu dễ hiểu mỗi ý); tránh nhồi chuỗi vector CVSS thô, chi tiết cấp phát bộ nhớ/ASLR quá sâu hay liệt kê hàng chục link rời rạc.
> - **Gộp bảng phạm vi:** Nhóm các distro/sản phẩm thành **~6–8 dòng tóm tắt** thay vì tách bảng quá dài.

| Thứ tự | ID neo (`#`) | Tiêu đề mục | Nội dung bắt buộc |
| :--- | :--- | :--- | :--- |
| 0 | `#tldr` | **TL;DR (dễ hiểu)** | **Viết cho cả người non-tech** (PM, quản lý, khách hàng): giải thích công nghệ là gì bằng ngôn ngữ đời thường, nguy hiểm ra sao, dự án có bị ảnh hưởng không, PM/Quản lý cần làm gì (tránh thuật ngữ kỹ thuật nặng). **Định dạng: `<ul>` 3–5 gạch đầu dòng ngắn, mỗi ý mở đầu bằng nhãn in đậm** (*Là gì? / Nguy hiểm thế nào? / Dự án có bị ảnh hưởng không? / PM cần làm gì?*), không viết đoạn văn dài. Tiêu đề mục cố định `TL;DR (dễ hiểu)` / `TL;DR（かんたん解説）`. |
| 1 | `#summary` | **1. Tóm tắt kỹ thuật** | SVG chuỗi tấn công + (nếu có) SVG cơ chế lỗi/bản vá; bản chất lỗ hổng (CVE/GHSA/CWE), điều kiện khai thác, CVSS theo các nguồn, commit/phiên bản vá. |
| 2 | `#scope` | **2. Phạm vi ảnh hưởng & Trạng thái bản vá** | SVG biểu đồ phạm vi phiên bản hoặc ma trận trạng thái theo distro/vendor + bảng chi tiết (`Thành phần`, `Phạm vi bị ảnh hưởng`, `Phiên bản đã vá`, `Ghi chú triển khai`). |
| 3 | `#check` | **3. Kiểm tra nhanh trên máy chủ** | SVG cây quyết định nhanh + các lệnh CLI kiểm tra phiên bản/cấu hình (VM/bare-metal và container: Docker, K8s, ECS nếu áp dụng). |
| 4 | `#remediation` | **4. Khắc phục triệt để & Biện pháp tạm thời** | SVG quy trình xử lý 4 bước + Cách 1 (Nâng cấp/Vá, rebuild image & rolling update/restart) + Cách 2 (Workaround tạm thời khi chưa vá được). |
| 5 | `#confidence` | **5. Độ tin cậy thông tin & Trạng thái khai thác** | Trạng thái PoC / khai thác thực tế, CISA KEV, chênh lệch CVSS hoặc thông tin chưa xác minh giữa các nguồn. |
| 6 | `#sources` | **6. Nguồn tham khảo** | Danh sách link chính thức (advisory vendor, CVE/NVD, commit, tracker distro, bài phân tích uy tín) với `target="_blank" rel="noopener noreferrer"`. |

### B. Trang Báo cáo Sự cố (`category: incident`)

Tham khảo chuẩn: `featured/microsoft-365-outage-2026-11/incident_report.html`, `featured/rakuten-sec/rakuten_securities_security_incident_report.html`, `featured/binance/binance_security_incident_report.html`.

| Thứ tự | ID neo (`#`) | Tiêu đề mục | Nội dung bắt buộc |
| :--- | :--- | :--- | :--- |
| 1 | `#summary` | **1. Tóm tắt & Phạm vi ảnh hưởng** | Bản chất sự cố (tấn công mạng vs. lỗi vận hành/cấu hình), mã theo dõi chính thức, dịch vụ/dữ liệu/khu vực bị tác động. |
| 2 | `#root-cause` | **2. Nguyên nhân kỹ thuật / Cơ chế** | SVG sơ đồ nguyên nhân/chuỗi xâm nhập + phân tích từng yếu tố kỹ thuật hoặc quản trị (tách bạch rõ phần đã xác nhận và phần phân tích bên thứ ba). |
| 3 | `#timeline` | **3. Diễn biến & Khôi phục** | SVG dòng thời gian (timeline) + bảng mốc thời gian chi tiết (`Thời điểm`, `Diễn biến chính`, kèm cột `Độ tin cậy` nếu nhiều nguồn chưa thống nhất) + giải thích lý do kéo dài (nếu có). |
| 4 | `#impact` / `#secondary-risk` | **4. Tác động / Rủi ro thứ cấp** *(tùy sự cố)* | Thiệt hại tài chính, lệnh cơ quan quản lý (FSA, PPC, tòa án...), hoặc rủi ro ăn theo (ví dụ: chiến dịch phishing giả mạo sự cố, IoCs). |
| 5 | `#recommendations` | **5. Khuyến nghị** | SVG tóm tắt các trụ cột phòng ngừa/ứng phó + checklist hành động cụ thể cho đội ngũ kỹ thuật, vận hành và người dùng. |
| 6 | `#sources` | **6. Nguồn tham khảo** | Tổng hợp nguồn chính thức (PIR, thông cáo báo chí, cơ quan quản lý) và nguồn thứ cấp; ghi chú rõ độ tin cậy bằng badge (`<span class="badge low|med|high">`) khi cần. |

### C. Hướng dẫn xử lý cho hệ thống dùng container (Docker, Kubernetes, Amazon ECS, ...)

Khi lỗ hổng hoặc sự cố liên quan đến runtime, library, OS package, web server, database hoặc kernel trên môi trường chạy `container`, bắt buộc bổ sung hướng dẫn kiểm tra và xử lý riêng cho hệ thống `container` (thay vì chỉ ghi lệnh cho VM/bare-metal):

1. **Trong mục `#check` (Kiểm tra nhanh):**
   - **Docker / Docker Compose:** liệt kê `container` và `image` đang chạy (`docker ps --format ...`), kiểm tra phiên bản bên trong `container` (`docker exec <container> ...`) hoặc quét `image` (`trivy image` / `grype`).
   - **Kubernetes (K8s):** liệt kê `pod`/`image` đang chạy trên `cluster` (`kubectl get pods -A -o ...`), kiểm tra phiên bản trong `pod` (`kubectl exec ...`), hoặc kiểm tra phiên bản `kernel`/OS của `node` (`kubectl get nodes -o wide`) nếu là lỗ hổng tầng host.
   - **Amazon ECS:** kiểm tra `service` và `task definition` đang active (`aws ecs list-services`, `aws ecs describe-services`, `aws ecs describe-task-definition`), hoặc kiểm tra qua ECS Exec (`aws ecs execute-command`) và kết quả scan trên ECR.

2. **Trong mục `#remediation` (Khắc phục triệt để & Biện pháp tạm thời):**
   - **Nguyên tắc bất biến (Immutable Image):** Không hướng dẫn SSH/`exec` vào `container` đang chạy để chạy `apt/apk/yum upgrade` hay vá thủ công (vì thay đổi sẽ mất khi `container` restart hoặc scale). Luôn yêu cầu cập nhật `Dockerfile`/dependency và build lại `image`.
   - **Quy trình vá & triển khai theo nền tảng:**
     - **Build & Push `image` mới:** cập nhật `base image` hoặc package lên `tag`/`digest` đã vá trong `Dockerfile`, build với `docker build --pull --no-cache` rồi push lên registry (ECR, GHCR, Docker Hub).
     - **Docker / Docker Compose:** kéo `image` mới và tạo lại `container` (`docker compose pull && docker compose up -d --force-recreate`, hoặc `docker stop && docker rm && docker run` với `image` mới).
     - **Kubernetes (K8s):** cập nhật `image` `tag`/`digest` trong Deployment/StatefulSet/DaemonSet (`kubectl set image ...` hoặc qua Helm/GitOps) và kiểm tra `kubectl rollout status ...`. Nếu lỗ hổng nằm ở **host/kernel**, phải `kubectl cordon` + `kubectl drain --ignore-daemonsets --delete-emptydir-data`, cập nhật AMI/kernel của `node` và reboot, rồi `kubectl uncordon`.
     - **Amazon ECS:** đăng ký revision mới của `task definition` trỏ tới `image` đã vá và cập nhật service (`aws ecs update-service --cluster <cluster> --service <service> --task-definition <family>:<rev> --force-new-deployment`); với Fargate, dùng `--force-new-deployment` để kéo bản vá platform/runtime mới nhất; với ECS on EC2 bị lỗi tầng host/kernel, cập nhật ECS-optimized AMI trong Auto Scaling Group và thay thế instance.
     - **Xác minh sau deploy:** kiểm tra `image` `digest`/phiên bản thực tế trên `container`/`pod`/`task` mới đang chạy.
   - **Biện pháp tạm thời (Interim Mitigation) cho `container`:** khi chưa thể rebuild/redeploy ngay, ưu tiên chặn ở tầng ingress/WAF/ALB/Ingress Controller/Security Group, hoặc siết runtime `container` (chạy non-root, `readOnlyRootFilesystem: true`, `cap_drop: ALL`, `seccompProfile: RuntimeDefault`, tắt module/tính năng không dùng ở host/DaemonSet).
   - **Quy chuẩn trình bày:** đặt các lệnh trong `<ol class="featured-steps">` theo đúng `<li>`, nhóm rõ `Docker` / `Kubernetes` / `Amazon ECS`, giữ nguyên thuật ngữ kỹ thuật tiếng Anh (`container`, `image`, `tag`, `digest`, `pod`, `node`, `cluster`, `task definition`, `rolling update`, `drain`, `cordon`, `base image`, `seccomp`) ở cả bản `vi` và `ja`, không dùng emdash (`—`).

---

## 6. Quy chuẩn Sơ đồ SVG (`<figure class="fig">`)

- Đặt trong `<figure class="fig"><svg viewBox="0 0 740 <height>" role="img" aria-label="...">...</svg><figcaption>...</figcaption></figure>`.
- **Chiều rộng `viewBox` cố định `740`**, chiều cao linh hoạt theo nội dung.
- **ID marker duy nhất:** Mỗi `<marker id="...">` cho mũi tên phải có `id` riêng không trùng giữa các SVG trong cùng một trang (ví dụ: `m365-ah1`, `k1`, `k2`, `n1`).
- **Màu sắc tương thích Dark/Light mode:**
  - Dùng `fill="currentColor"` cho chữ chính, `class="mut"` cho chữ phụ, `class="box"` cho khung nền.
  - Dùng `var(--crit)`, `var(--high)`, `var(--med)`, `var(--low)`, `var(--pirago-blue)`, `var(--line)`, `var(--text-muted)` cho stroke/accent.
- **Tránh tràn khung & đè chữ trong hộp:**
  - Chừa lề trong tối thiểu `8–10px` mỗi bên của `<rect>` (đặc biệt ở các hộp hẹp `width="124–126"` trong cây quyết định hoặc `width="220"` trong sơ đồ cơ chế); không nhồi tên hàm dài hoặc nhiều nhánh phiên bản trên một dòng.
  - Khi nhãn dài hơn khung: ưu tiên **tách thành 2 dòng** (`<text>` cách nhau `15–16px` theo trục `y`), rút gọn ký hiệu (ví dụ `Kernel ≥ 5.5?` / `hoặc ≥ 5.4.208`), hoặc giảm `font-size` xuống `9.5–10.5px` cho dòng phụ.
  - Nhãn nhánh (`Có` / `Không`, `はい` / `いいえ`) đặt lệch khỏi trục mũi tên tối thiểu `12–16px` để không chạm đầu mũi tên hoặc viền hộp.
- **Kiểm tra hiển thị:** Sau khi viết xong, build Jekyll (`bundle exec jekyll build`) và chụp ảnh các khối `<figure>` qua HTTP cục bộ từ `_site` bằng headless Chrome (để nạp đủ `pirago-theme.css` và font thực tế, cả light và dark mode nếu cần), rà kỹ từng sơ đồ ở cả bản `vi` và `ja` để đảm bảo chữ không tràn khung hoặc đè lên nhau.

---

## 7. Ảnh Open Graph (`-og.png`) & Kiểm tra trực quan

Mỗi case cần 1 ảnh `1200×630` đặt tại `featured/<case-slug>/<name>-og.png` và khai báo ở `image:` trong Front Matter của cả bản `vi` và `ja`.

- **Ngôn ngữ bắt buộc:** Toàn bộ nội dung chữ trên ảnh OG **phải viết bằng tiếng Anh** (vì dùng chung cho cả bản tiếng Việt và tiếng Nhật khi chia sẻ lên mạng xã hội).
- **Thành phần trên ảnh OG:** nền gradient navy đậm, font `JetBrains Mono` / `Plus Jakarta Sans`, badge mức độ, tên sự cố/lỗ hổng, mã CVE/GHSA hoặc mã sự cố, tóm tắt 1 dòng, phiên bản ảnh hưởng → bản vá (hoặc KPI chính), logo `assets/images/logo_footer.webp` và `security-news.pirago.vn`.
- **Render bằng headless Chrome** (giữ file HTML tạm trong scratchpad, không commit vào repo):
  ```bash
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
    --headless --hide-scrollbars --window-size=1200,630 \
    --screenshot=featured/<case-slug>/<name>-og.png \
    file:///path/to/scratch/og.html
  ```

---

## 8. Đăng ký vào `_data/featured.yml`

Thêm entry mới vào `_data/featured.yml` để trang tự động hiển thị trên Trang chủ (`index.html`, `ja/index.html`), menu điều hướng (`_includes/header.html`) và trang lưu trữ (`/incidents/`, `/vulnerabilities/`):

- **Thứ tự sắp xếp (bắt buộc):** Sắp xếp theo **ngày công bố / xảy ra ban đầu** của lỗ hổng hoặc sự cố (**mới nhất xếp trên**), **không** xếp theo ngày tạo file hoặc ngày cập nhật bài viết. Luôn ghi chú `# disclosed: YYYY-MM-DD` ngay phía trên mỗi `- id:` để đối chiếu cho các lần cập nhật sau.
- **Cấu trúc entry:**
  ```yaml
  - id: <case-slug>
    category: vulnerability   # hoặc incident
    month: "YYYY-MM"          # tháng công bố/xảy ra ban đầu (dùng cho trang archive)
    path: "featured/<case-slug>/<page-name>/"
    icon: "🛡️"                # emoji đại diện
    accent: true
    badge: {sev: crit, text: "CRITICAL"}   # crit | high | med | low
    nav: {vi: "<Tên ngắn>", ja: "<Tên ngắn JA>"}
    title: {vi: "<Tiêu đề thẻ>", ja: "<Tiêu đề thẻ JA>"}
    date: {vi: "Cập nhật đến DD/MM/YYYY · ...", ja: "YYYY年M月D日 時点 · ..."}
    link: {vi: "Xem phân tích & hướng dẫn →", ja: "分析・対策ガイドを見る →"}
    items:
      - sev: crit
        label: {vi: "Nguy cơ", ja: "リスク"}   # hoặc Quy mô / Phạm vi / Nguyên nhân / Tạm thời / Triệt để
        text: {vi: "...", ja: "..."}
  ```
- Đặt `archived: true` cho các case cũ nếu muốn ẩn khỏi mục nổi bật trên trang chủ (vẫn giữ nguyên trong `/incidents/` và `/vulnerabilities/`).

---

## 9. Checklist trước khi commit

- [ ] Đủ 2 bản HTML (`vi` và `ja`, bản `ja` có `lang: ja` và `permalink: /ja/featured/...`).
- [ ] Front Matter `image:` trỏ đúng file `-og.png` (1200×630), nội dung trên ảnh **bằng tiếng Anh**.
- [ ] Tất cả `<figure class="fig">` hiển thị rõ, không tràn/chồng chữ, mỗi `<marker>` có `id` riêng.
- [ ] Nội dung ngắn gọn, dễ đọc, ưu tiên sơ đồ SVG + KPI card làm overview; mỗi mục không quá 3–4 gạch đầu dòng ngắn, bảng phạm vi gộp gọn (~6–8 dòng).
- [ ] Đã đăng ký vào `_data/featured.yml` đúng thứ tự ngày công bố/xảy ra ban đầu và đúng `month: "YYYY-MM"`.
- [ ] Nếu là lỗ hổng: tuyệt đối không chứa mã khai thác (exploit code).
- [ ] Kiểm tra build Jekyll cục bộ (`bundle exec jekyll build` hoặc `jekyll serve`) không báo lỗi.
