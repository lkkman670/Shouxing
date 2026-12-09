// 壽星天文曆：Node.js 原始檔載入測試
// 將本檔與 eph0.js、eph.js、lunar.js 放在同一個資料夾後執行：
//   node test_load.cjs

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({ console });
const files = ['eph0.js', 'eph.js', 'lunar.js'];

console.log('Node.js 版本：', process.version);
console.log('開始依序載入壽星天文曆原始程式……\n');

for (const file of files) {
  const fullPath = path.join(__dirname, file);

  if (!fs.existsSync(fullPath)) {
    console.error(`[失敗] 找不到檔案：${fullPath}`);
    process.exitCode = 1;
    break;
  }

  try {
    const source = fs.readFileSync(fullPath, 'utf8');
    const script = new vm.Script(source, { filename: file });
    script.runInContext(context);
    console.log(`[成功] ${file}：讀取、解析及執行完成`);
  } catch (error) {
    console.error(`[失敗] ${file}：${error.name}: ${error.message}`);
    console.error(error.stack);
    process.exitCode = 1;
    break;
  }
}

console.log('\n載入後的主要全域物件：');
for (const name of ['XL', 'obb', 'SSQ', 'JD', 'Lunar']) {
  const exists = name in context;
  console.log(`  ${name}: ${exists ? typeof context[name] : '不存在'}`);
}

if (process.exitCode) {
  console.log('\n測試未完全通過，請保留上面的錯誤訊息。');
} else {
  console.log('\n三個檔案均已成功載入。這只代表載入測試通過，尚未測試曆法計算結果。');
}
