const fs = require('node:fs');
const path = require('node:path');

const STORE_PATH = path.resolve(__dirname, 'todos.json');

function abortWith(msg) {
  process.stderr.write(`${msg}\n`);
  process.exit(1);
}

function readStore() {
  if (!fs.existsSync(STORE_PATH)) {
    return { nextId: 1, todos: [] };
  }
  let text;
  try {
    text = fs.readFileSync(STORE_PATH, 'utf8');
  } catch (err) {
    abortWith(`Không đọc được tệp dữ liệu: ${err.message}`);
  }
  try {
    const state = JSON.parse(text);
    if (!state || !Array.isArray(state.todos) || typeof state.nextId !== 'number') {
      abortWith('Cấu trúc tệp todos.json không hợp lệ.');
    }
    return state;
  } catch {
    abortWith('Tệp todos.json bị lỗi định dạng JSON.');
  }
}

function writeStore(state) {
  try {
    fs.writeFileSync(STORE_PATH, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
  } catch (err) {
    abortWith(`Không ghi được tệp dữ liệu: ${err.message}`);
  }
}

function parsePositiveId(token) {
  if (typeof token !== 'string' || !/^[1-9]\d*$/.test(token)) {
    return null;
  }
  const parsed = Number(token);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function isValidIsoDate(raw) {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!parts) {
    return false;
  }
  const year = Number(parts[1]);
  const month = Number(parts[2]);
  const day = Number(parts[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

function handleAdd(params) {
  if (params.length === 0) {
    abortWith('Cú pháp: node todo.js add "<tên việc>" [--due YYYY-MM-DD]');
  }
  let title = null;
  let dueDate = null;

  for (let idx = 0; idx < params.length; idx += 1) {
    const token = params[idx];
    if (token === '--due') {
      if (dueDate !== null) {
        abortWith('Không được truyền --due nhiều lần.');
      }
      if (idx + 1 >= params.length) {
        abortWith('Thiếu giá trị ngày hạn sau --due.');
      }
      const candidate = params[idx + 1];
      if (!isValidIsoDate(candidate)) {
        abortWith(`Ngày hạn không hợp lệ (định dạng YYYY-MM-DD): ${candidate}`);
      }
      dueDate = candidate;
      idx += 1;
    } else if (title === null) {
      title = token;
    } else {
      abortWith('Tham số thừa hoặc sai cú pháp cho lệnh add.');
    }
  }

  if (typeof title !== 'string' || title.trim().length === 0) {
    abortWith('Tên việc không được để trống.');
  }

  const state = readStore();
  const item = {
    id: state.nextId,
    title,
    done: false,
  };
  if (dueDate !== null) {
    item.due = dueDate;
  }
  state.nextId += 1;
  state.todos.push(item);
  writeStore(state);
  console.log(`Đã thêm #${item.id}: ${item.title}`);
}

function handleList(params) {
  if (params.length > 0) {
    abortWith('Lệnh list không nhận tham số.');
  }
  const state = readStore();
  if (state.todos.length === 0) {
    console.log('Chưa có việc nào.');
    return;
  }
  const ordered = [...state.todos].sort((a, b) => a.id - b.id);
  for (const item of ordered) {
    const status = item.done ? 'x' : ' ';
    const dueText = item.due ? ` (hạn ${item.due})` : '';
    console.log(`#${item.id} [${status}] ${item.title}${dueText}`);
  }
}

function handleDone(params) {
  if (params.length !== 1) {
    abortWith('Cú pháp: node todo.js done <số>');
  }
  const id = parsePositiveId(params[0]);
  if (id === null) {
    abortWith(`Mã số việc không hợp lệ: ${params[0]}`);
  }
  const state = readStore();
  const target = state.todos.find((t) => t.id === id);
  if (!target) {
    abortWith(`Không tìm thấy việc #${id}.`);
  }
  target.done = true;
  writeStore(state);
  console.log(`Đã xong #${target.id}: ${target.title}`);
}

function handleRename(params) {
  if (params.length !== 2) {
    abortWith('Cú pháp: node todo.js rename <số> "<tên mới>"');
  }
  const id = parsePositiveId(params[0]);
  if (id === null) {
    abortWith(`Mã số việc không hợp lệ: ${params[0]}`);
  }
  const updatedTitle = params[1];
  if (typeof updatedTitle !== 'string' || updatedTitle.trim().length === 0) {
    abortWith('Tên việc mới không được để trống.');
  }
  const state = readStore();
  const target = state.todos.find((t) => t.id === id);
  if (!target) {
    abortWith(`Không tìm thấy việc #${id}.`);
  }
  target.title = updatedTitle;
  writeStore(state);
  console.log(`Đã đổi tên #${target.id}: ${target.title}`);
}

function handleDelete(params) {
  if (params.length !== 1) {
    abortWith('Cú pháp: node todo.js delete <số>');
  }
  const id = parsePositiveId(params[0]);
  if (id === null) {
    abortWith(`Mã số việc không hợp lệ: ${params[0]}`);
  }
  const state = readStore();
  const pos = state.todos.findIndex((t) => t.id === id);
  if (pos === -1) {
    abortWith(`Không tìm thấy việc #${id}.`);
  }
  const [deleted] = state.todos.splice(pos, 1);
  writeStore(state);
  console.log(`Đã xóa #${deleted.id}: ${deleted.title}`);
}

function runCli(argv) {
  const [cmd, ...params] = argv;
  if (!cmd) {
    abortWith('Thiếu lệnh. Hỗ trợ: add, list, done, rename, delete.');
  }
  const handlers = {
    add: handleAdd,
    list: handleList,
    done: handleDone,
    rename: handleRename,
    delete: handleDelete,
  };
  const fn = handlers[cmd];
  if (!fn) {
    abortWith(`Lệnh không được hỗ trợ: ${cmd}`);
  }
  fn(params);
}

runCli(process.argv.slice(2));
