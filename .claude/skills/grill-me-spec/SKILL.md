---
name: grill-me-spec
description: Brainstorm và stress-test một ý tưởng/thiết kế tính năng bằng cách phỏng vấn người dùng relentless, đi qua từng nhánh của cây quyết định, rồi xuất ra spec.md + plan.md để tầng implement (subagent) dùng. Dùng skill này khi user nói "grill me", "brainstorm tính năng", "thiết kế trước khi code", "tạo spec", "tạo plan", "stress-test plan này", "lên kế hoạch implement", hoặc khi user mô tả một tính năng muốn xây nhưng chưa rõ chi tiết. Đây là TẦNG TƯ DUY chạy bằng model mạnh (Opus) — KHÔNG viết code ở bước này, chỉ tư duy và sinh tài liệu spec/plan.
---

# Grill Me → Spec

Đây là tầng tư duy của một workflow 2 tầng:

1. **Tầng tư duy (skill này, model mạnh):** phỏng vấn relentless → chốt mọi quyết định → ghi ra `specs/<feature>/spec.md` và `specs/<feature>/plan.md`.
2. **Tầng thực thi (`implement-from-spec`, model rẻ):** đọc file plan, spawn subagent code theo từng task.

Mục tiêu thiết kế: **mọi tư duy đắt tiền phải được "đóng băng" thành file**, để khi implement không cần kéo theo toàn bộ hội thoại brainstorm vào context → tiết kiệm token.

## Nguyên tắc tối quan trọng

- **KHÔNG viết code production trong skill này.** Tối đa là pseudo-code hoặc interface signature để minh hoạ quyết định. Code thật là việc của subagent.
- **Phỏng vấn từng câu một.** Không bắn một loạt câu hỏi. Mỗi câu kèm theo **đề xuất câu trả lời của bạn** (recommended answer) để user chỉ cần xác nhận hoặc sửa.
- **Nếu câu hỏi trả lời được bằng cách đọc codebase → đọc codebase, đừng hỏi user.** Chỉ hỏi những gì thật sự cần quyết định từ con người.
- Đi theo cây quyết định: giải quyết dependency giữa các quyết định một cách có thứ tự (quyết định gốc trước, nhánh con sau).

## Quy trình

### Bước 1 — Hiểu phạm vi & khảo sát codebase

Trước khi grill, tự khảo sát:
- Đọc cấu trúc thư mục, các file liên quan đến tính năng được nhắc tới.
- Tìm các pattern, convention, thư viện sẵn có (đọc `package.json`, `pom.xml`, `requirements.txt`, các module tương tự).
- Note lại những gì đã trả lời được từ codebase để KHÔNG hỏi lại user.

Nếu chưa rõ tính năng là gì, hỏi 1 câu mở đầu để xác định scope.

### Bước 2 — Grill relentless

Đi qua từng nhánh cây quyết định. Với mỗi câu hỏi:
- Hỏi **một câu**.
- Đưa ra **recommended answer** kèm lý do ngắn.
- Chờ user trả lời rồi mới sang câu tiếp.

Các nhóm quyết định cần phủ (tuỳ tính năng, bỏ nhóm không liên quan):

- **Mục tiêu & phạm vi:** Bài toán giải quyết là gì? Cái gì NẰM NGOÀI scope?
- **Data model:** Thực thể, trường, ràng buộc, quan hệ, nguồn dữ liệu.
- **Luồng & states:** Happy path, các nhánh lỗi, trạng thái, edge case.
- **Interface/contract:** API signature, input/output, error format.
- **Dependencies:** Module/service/thư viện nào bị đụng tới? Thứ tự build.
- **Phi chức năng:** Hiệu năng, bảo mật, i18n, logging — chỉ hỏi nếu liên quan.
- **Test:** Tiêu chí "done", cách verify từng task.

Khi một quyết định ảnh hưởng quyết định khác, nêu rõ dependency đó cho user thấy.

### Bước 3 — Chốt & xuất file

Khi đã reach shared understanding (không còn câu hỏi mở), xác nhận với user một lần cuối rồi tạo 2 file:

- `specs/<feature-slug>/spec.md` — theo template trong `references/spec-template.md`
- `specs/<feature-slug>/plan.md` — theo template trong `references/plan-template.md`

`<feature-slug>` là tên ngắn gọn, kebab-case, do bạn đề xuất.

**Yêu cầu chất lượng của plan.md:** mỗi task phải **đủ tự chứa để một subagent đọc-mới (không có context hội thoại) thực thi được**. Nghĩa là mỗi task ghi rõ: file cần sửa/tạo, mô tả việc cần làm, ràng buộc/convention, và tiêu chí done. Đây là điều kiện sống còn để tầng implement tiết kiệm token.

### Bước 4 — Bàn giao

Sau khi tạo file, thông báo đường dẫn và nói rõ:
> Spec & plan đã sẵn sàng. Để implement tiết kiệm token, hãy chạy `implement-from-spec` trỏ tới `specs/<feature-slug>/plan.md` — subagent (Sonnet) sẽ code theo plan mà không cần đọc lại hội thoại này.

Đọc `references/spec-template.md` và `references/plan-template.md` khi tới Bước 3.
