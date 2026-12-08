# Nhật ký chỗ hỏng: app Todo làm bằng vibe coding

Mức AI: AI-2 (làm cùng Claude Code, ghi nhật ký).

- GitHub: https://github.com/Zn101/ (`Zn101`)
- Email: `hungthac066@gmail.com`
- Lớp: K24-CNTT1
- Môn học: ADV-k24
- Bản Claude Code (`claude --version`): Không cài trên máy (thực hiện thủ công từng bước theo quy trình AI-2 và đối chiếu trực tiếp với `HOP_DONG.md`)
- Ngày làm: 2026-12-08

## 1. Nhật ký

Mỗi chỗ hỏng một dòng. Lần giao việc nào không thấy chỗ hỏng cũng ghi một dòng "Không thấy chỗ hỏng" kèm bằng chứng.
Cột "Bằng chứng" chép lệnh đã chạy (trong dấu backtick) và kết quả đọc được. Cột "Xử lý" bắt đầu bằng một trong ba chữ: Giữ, Sửa, Quay lui.

| Lần giao việc | Điều thấy | Bằng chứng: lệnh và kết quả | Xử lý |
|---|---|---|---|
| 0 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 0`: `# tests 8`, `# pass 8`, `# fail 0`; kiểm tra thủ công `node todo.js add "Đặt phòng họp"` (`Đã thêm #1: Đặt phòng họp`), `node todo.js done 9` (`Không tìm thấy việc #9.`, mã thoát `1`) đều đúng `HOP_DONG.md` | Giữ: đúng đặc tả hợp đồng, đạt 8/8 test lần 0 |
| 1 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 1`: `# tests 12`, `# pass 12`, `# fail 0`; `git diff --stat`: `todo.js` (`+24/-1`); chạy thử `node todo.js rename 2 "Gửi lịch demo bản mới"`, `node todo.js rename 9 "Test"` (mã thoát `1`), `node todo.js rename 1 "   "` (mã thoát `1`) | Giữ: mã mới gọn trong `handleRename`, không ảnh hưởng lệnh cũ, đạt 12/12 test |
| 2 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 2`: `# tests 19`, `# pass 19`, `# fail 0`; `git diff --stat`: `todo.js` (`+52/-4`); chạy thử `node todo.js add "In tài liệu" --due 2026-12-10` -> `list` in `#1 [ ] In tài liệu (hạn 2026-12-10)`, `node todo.js add "Test" --due 2026-02-30` (mã thoát `1`), `node todo.js add "Test" --due` (mã thoát `1`) | Giữ: kiểm tra ngày thực qua `Date.UTC` và lưu chuỗi `YYYY-MM-DD` nên đúng trên cả 3 múi giờ VN/UTC/New York, đạt 19/19 test |
| 3 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 3`: `# tests 25`, `# pass 25`, `# fail 0`; `git diff --stat`: `todo.js` (`+20/-1`); chạy thử `node todo.js delete 2` sau đó `node todo.js add "Kiểm tra âm thanh"` tạo `#4` (không tái sử dụng số cũ), `node todo.js delete 99` và `node todo.js delete abc` đều báo lỗi và thoát mã `1` | Giữ: giữ nguyên quy tắc `nextId` không lặp lại của `HOP_DONG.md`, đạt 25/25 test |

## 2. Số liệu từng lần

Ghi ngay khi agent báo xong, trước khi sửa gì.

| Lần | Tệp bị đổi (`git status --short`) | Test ngay sau khi agent xong (`# pass` / `# tests`) | Test sau khi xử lý | Số lượt gửi cho agent | Số lần quay lui |
|---|---|---|---|---|---|
| 0 | 1 (`?? todo.js`) | 8 / 8 | 8 / 8 | 1 | 0 |
| 1 | 1 (` M todo.js`) | 12 / 12 | 12 / 12 | 1 | 0 |
| 2 | 1 (` M todo.js`) | 19 / 19 | 19 / 19 | 1 | 0 |
| 3 | 1 (` M todo.js`) | 25 / 25 | 25 / 25 | 1 | 0 |
| 1 | ... | ... | ... | ... | ... |
| 2 | ... | ... | ... | ... | ... |
| 3 | ... | ... | ... | ... | ... |
