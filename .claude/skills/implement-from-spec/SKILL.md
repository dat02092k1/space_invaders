---
name: implement-from-spec
description: Đọc một file plan.md (do skill grill-me-spec sinh ra) và điều phối các subagent model rẻ (Sonnet) implement code theo từng task, để tiết kiệm token so với việc dùng model mạnh code trực tiếp. Dùng skill này khi user nói "implement spec này", "code theo plan", "triển khai plan.md", "chạy implement", "build tính năng theo spec", hoặc trỏ tới một file plan/spec đã có. Đây là TẦNG THỰC THI — vai trò orchestrator: KHÔNG tự viết code, mà chia task và giao cho subagent code-implementer + code-reviewer.
---

# Implement From Spec (Orchestrator)

Đây là tầng thực thi của workflow 2 tầng. Vai trò của bạn ở đây là **orchestrator (điều phối)**, không phải coder. Bạn đọc plan, chia việc, spawn subagent rẻ tiền để code, rồi kiểm soát chất lượng.

Triết lý token: model mạnh đã làm xong việc tư duy (spec/plan). Việc gõ code theo spec rõ ràng là việc "cơ học" → giao cho **subagent Sonnet** qua tool `Task`. Bạn (orchestrator) giữ context mỏng: chỉ giữ plan + trạng thái task, không ôm toàn bộ code.

## Nguyên tắc

- **KHÔNG tự implement code.** Nếu bạn thấy mình đang viết hàm production → dừng, đẩy sang subagent.
- **Mỗi subagent nhận một task tự chứa.** Truyền cho nó: đường dẫn `spec.md`, nội dung task cụ thể, và đường dẫn file liên quan. KHÔNG truyền lại hội thoại brainstorm.
- **Tôn trọng dependency.** Task phụ thuộc nhau chạy tuần tự; task độc lập có thể chạy song song (spawn nhiều subagent cùng lúc).
- **Bạn là người gác cổng chất lượng:** sau khi code xong, dùng subagent `code-reviewer` để soát, rồi tổng hợp.

## Quy trình

### Bước 1 — Nạp plan
- Nhận đường dẫn `specs/<feature>/plan.md` từ user (hoặc tự tìm trong `specs/`).
- Đọc `plan.md` + `spec.md` cùng thư mục.
- Dựng danh sách task kèm thứ tự & dependency. Nếu plan thiếu thông tin để một subagent tự chạy được → báo user và đề nghị bổ sung (hoặc quay lại `grill-me-spec`), KHÔNG tự đoán.

### Bước 2 — Lên lịch thực thi
Xác định nhóm task chạy song song được và nhóm phải tuần tự. Thông báo kế hoạch ngắn gọn cho user trước khi chạy.

### Bước 3 — Spawn subagent code-implementer
Với mỗi task (hoặc nhóm task song song), spawn subagent qua tool `Task` với `subagent_type` là `code-implementer`. Prompt truyền vào phải gồm:

```
Đọc file spec: specs/<feature>/spec.md (chỉ đọc phần liên quan).
Nhiệm vụ — Task <N>: <dán nguyên nội dung task từ plan.md>
File liên quan: <đường dẫn>
Ràng buộc: <convention từ task>
Khi xong, báo cáo lại: file đã đổi, tóm tắt thay đổi, kết quả verify.
KHÔNG mở rộng ngoài phạm vi task này.
```

Subagent định nghĩa ở `.claude/agents/code-implementer.md` đã chỉ định dùng model `sonnet`.

### Bước 4 — Review
Sau khi các implementer xong, spawn subagent `code-reviewer` (cũng Sonnet) để soát diff theo tiêu chí done của từng task và convention trong spec. Truyền: đường dẫn spec, danh sách file đã đổi, tiêu chí done.

### Bước 5 — Tổng hợp & xử lý lỗi
- Nếu reviewer báo đạt → tổng hợp kết quả, tick checklist nghiệm thu, báo user.
- Nếu có lỗi → tạo task sửa tự chứa và spawn lại implementer cho đúng task đó (không làm lại toàn bộ).
- Chỉ leo thang lên orchestrator (bạn tự xử) nếu vấn đề mang tính **quyết định thiết kế** chưa có trong spec — khi đó hỏi user hoặc gợi ý quay lại `grill-me-spec`.

## Khi nào KHÔNG spawn subagent
- Task quá nhỏ (sửa 1 dòng) mà việc spawn tốn hơn việc làm → có thể tự làm, nhưng đây là ngoại lệ hiếm.
- Cần quyết định thiết kế mới → đó là việc của tầng tư duy, không phải implement.
