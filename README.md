# Spec-Driven Workflow (tiết kiệm token)

Bộ workflow tách **tư duy** (model mạnh) khỏi **thực thi** (model rẻ) cho Claude Code.

## Ý tưởng

| Tầng | Chạy bằng | Vai trò | Output |
|---|---|---|---|
| `grill-me-spec` (skill) | Opus (mạnh) | Brainstorm relentless, chốt thiết kế | `specs/<feature>/spec.md` + `plan.md` |
| `implement-from-spec` (skill) | Opus orchestrator (context mỏng) | Điều phối, chia task | giao việc cho subagent |
| `code-implementer` (subagent) | **Sonnet (rẻ)** | Viết code theo task | code thật |
| `code-reviewer` (subagent) | **Sonnet (rẻ)** | Soát code vs spec | báo cáo review |

File spec/plan là "khớp nối": hội thoại brainstorm dài KHÔNG bị kéo vào lúc implement → tiết kiệm token.

## Cài đặt

Copy thư mục `.claude/` vào gốc repo của bạn (hoặc merge nếu đã có):

```
your-repo/
└── .claude/
    ├── skills/
    │   ├── grill-me-spec/
    │   └── implement-from-spec/
    └── agents/
        ├── code-implementer.md
        └── code-reviewer.md
```

> Lưu ý: subagent đặt trong `.claude/agents/` (per-project) sẽ tự được Claude Code nhận. Muốn dùng cho mọi project thì đặt ở `~/.claude/agents/`.

## Cách dùng

1. **Brainstorm:** trong Claude Code (đang chạy Opus), gõ
   `grill me về tính năng X` hoặc `brainstorm và tạo spec cho X`.
   → Claude phỏng vấn từng câu, rồi ghi `specs/x/spec.md` + `plan.md`.

2. **Implement:** gõ
   `implement theo specs/x/plan.md`.
   → Orchestrator đọc plan, spawn subagent Sonnet code từng task, review, tổng hợp.

## Mẹo tối ưu token thêm
- Có thể **bắt đầu phiên implement bằng `/clear`** sau khi đã có file spec — vì subagent đọc file, không cần hội thoại cũ.
- Càng chốt kỹ ở tầng grill, subagent càng ít phải hỏi lại → càng rẻ.
- Mỗi task trong `plan.md` phải tự chứa; đây là điều kiện để tầng implement chạy độc lập.
