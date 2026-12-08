# Nhật ký giữ - sửa - loại bỏ: commit "Thêm lệnh delete và clear"

Mức AI: AI-0 (tự làm, không hỏi AI).

- GitHub: https://github.com/Zn101/ (`Zn101`)
- Email: `hungthac066@gmail.com`
- Lớp: K24-CNTT1
- Môn học: ADV-k24
- Test trước khi sửa (`node ../chay_test.js`): `# tests 28`, `# pass 21`, `# fail 7`
- Test sau khi sửa: `# tests 28`, `# pass 28`, `# fail 0`

Mỗi dòng là một đoạn mã trong commit của agent mà bạn đã soát. Ít nhất 5 dòng, trong đó ít nhất 2 dòng "Giữ".
Cột "Quyết định" ghi một trong ba chữ: Giữ, Sửa, Loại bỏ. Cột "Bằng chứng" ghi lệnh đã chạy (trong dấu backtick) và kết quả đọc được.

| Đoạn mã (tệp, dòng) | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|
| `todo.js` dòng 4 (chuỗi `USAGE`) | Giữ | Bổ sung cú pháp `delete <số>` và `clear` vào thông báo hướng dẫn, bám sát đúng yêu cầu của commit | `git show 7af84e5 -- todo.js`: chỉ cập nhật chuỗi `USAGE`; `node todo.js abc` in `Cách dùng: ... \| delete <số> \| clear` và thoát mã `1` |
| `todo.js` dòng 11–12 (`commands.delete`, `commands.clear`) | Giữ | Khai báo hai nhánh điều phối lệnh mới trỏ tới `tasks.removeTask` và `tasks.clearDone`, không đụng vào 4 lệnh đã duyệt | `git show 7af84e5 -- todo.js`: chỉ thêm hai khóa `delete` và `clear` trong đối tượng `commands`; `node ../chay_test.js` qua đủ `19/19` test từ `0.1` đến `2.7` |
| `src/store.js` dòng 4–5 (`DATA_FILE = 'todos.json'`) | Loại bỏ | Agent tự ý đổi đường dẫn tuyệt đối `path.join(__dirname, '..', 'todos.json')` thành đường dẫn tương đối `'todos.json'` ngoài phạm vi yêu cầu (để thừa biến `path` ở dòng 2), làm hỏng yêu cầu chạy từ thư mục khác trong `HOP_DONG.md` | `git diff HEAD~1 HEAD -- src/store.js` cho thấy `DATA_FILE` bị đổi; `node ../chay_test.js` ban đầu lỗi `not ok 8 - 0.8 chạy từ thư mục khác`; sau khi chạy `git restore --source=HEAD~1 src/store.js`, test `0.8` đạt |
| `src/tasks.js` dòng 1 (`const fs = require('node:fs');`) | Loại bỏ | Nạp trực tiếp mô-đun `node:fs` ngay trong `tasks.js` để tự ghi tệp, phá vỡ kiến trúc tách lớp lưu trữ vốn do `src/store.js` đảm nhiệm | `git show 7af84e5 -- src/tasks.js`: xuất hiện dòng `+const fs = require('node:fs');`; sau khi gỡ bỏ và dùng `store.save(...)`, toàn bộ `28/28` test đều qua |
| `src/tasks.js` dòng 55–61 (hàm `removeTask`) | Sửa | Chuyển đổi tham số bằng `Number(idText)` thay vì `parseId(idText)` và thiếu kiểm tra `index === -1` trước khi gọi `splice(index, 1)`. Khi truyền số không tồn tại hoặc sai định dạng, `findIndex` trả về `-1` khiến `splice(-1, 1)` xóa nhầm việc cuối danh sách với mã thoát `0` | `node ../chay_test.js` ban đầu lỗi 3 test (`not ok 21 - 3.2`: `node todo.js delete 9` xóa nhầm `#3: In tài liệu` và trả mã `0`; kèm `3.3`, `3.4`); sau khi dùng `parseId(idText)` và chặn `index === -1`, `node todo.js delete 9` báo `Không có việc #9.` (mã thoát `1`) và `3.1`–`3.6` đều qua |
| `src/tasks.js` dòng 67 (trong hàm `clearDone`) | Sửa | Gọi `fs.writeJsonSync(store.DATA_FILE, ..., { spaces: 2 })` — đây là API của thư viện ngoài `fs-extra`, không tồn tại trong `node:fs` chuẩn của Node nên gây lỗi runtime `TypeError` khi chạy `clear` | `node -e "console.log(typeof require('node:fs').writeJsonSync)"` in `undefined`; `node ../chay_test.js` ban đầu lỗi `4.1`–`4.3` với `TypeError: fs.writeJsonSync is not a function`; sau khi đổi sang `store.save({ ...data, tasks: remaining })`, `node todo.js clear` in `Đã xóa 1 việc đã xong` và qua đủ `4.1`–`4.3` |
| `src/tasks.js` dòng 63–66, 68–71 (lọc việc và `module.exports`) | Giữ | Phần lọc `!t.done`, tính số lượng `removed`, bảo toàn `nextId` qua `{ ...data, tasks: remaining }`, in chuỗi `Đã xóa ${removed} việc đã xong` và xuất `removeTask, clearDone` hoàn toàn chính xác | `git show 7af84e5 -- src/tasks.js`; sau khi giữ nguyên phần xử lý này và sửa dòng 67, `node ../chay_test.js` đạt `ok 26 - 4.1`, `ok 27 - 4.2`, `ok 28 - 4.3` |
