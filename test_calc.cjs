// 壽星天文曆：農曆年度核心計算測試
// 與 eph0.js、eph.js、lunar.js 放在同一資料夾，執行：
// node test_calc.cjs [年份]

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const yearArg = process.argv[2] ?? '2026';
const year = Number(yearArg);
if (!Number.isInteger(year) || year < -4000 || year > 3000) {
  console.error('年份參數無效，請輸入整數年份。');
  process.exit(1);
}

const context = vm.createContext({ console });
for (const file of ['eph0.js', 'eph.js', 'lunar.js']) {
  const fullPath = path.join(__dirname, file);
  try {
    const source = fs.readFileSync(fullPath, 'utf8');
    new vm.Script(source, { filename: file }).runInContext(context);
    console.log(`[成功] 載入 ${file}`);
  } catch (error) {
    console.error(`[失敗] 載入 ${file}: ${error.stack || error}`);
    process.exit(1);
  }
}

try {
  const { SSQ, JD, J2000, int2 } = context;
  if (!SSQ || !JD || typeof int2 !== 'function' || typeof J2000 !== 'number') {
    throw new Error('缺少 SSQ、JD、J2000 或 int2，無法進行計算。');
  }

  const start = int2((year - 2000) * 365.2422 + 180);
  SSQ.calcY(start);

  console.log(`\n壽星天文曆農曆計算測試：${year} 年`);
  console.log(`calcY 輸入值：${start}`);
  console.log(`閏月索引：${SSQ.leap}`);
  console.log('\n月份 | 月名 | 大小 | 初一日期（北京時間）');
  console.log('---------------------------------------------');

  let count = 0;
  for (let i = 0; i < 14; i++) {
    if (SSQ.HS[i + 1] > SSQ.ZQ[24]) break;
    const label = `${SSQ.leap && i === SSQ.leap ? '閏' : ''}${SSQ.ym[i]}`;
    const size = SSQ.dx[i] === 30 ? '大' : SSQ.dx[i] === 29 ? '小' : `異常(${SSQ.dx[i]})`;
    const date = JD.JD2str(SSQ.HS[i] + J2000);
    console.log(`${String(i + 1).padStart(2)} | ${label} | ${size} | ${date}`);
    count++;
  }

  if (count < 12 || count > 13) {
    throw new Error(`月份數量異常：${count}`);
  }
  for (let i = 0; i < count; i++) {
    if (SSQ.dx[i] !== 29 && SSQ.dx[i] !== 30) {
      throw new Error(`第 ${i + 1} 個月長度異常：${SSQ.dx[i]}`);
    }
  }
  console.log(`\n[成功] 完成 ${year} 年計算，共 ${count} 個月；每月均為 29 或 30 天。`);
} catch (error) {
  console.error(`\n[失敗] 農曆計算錯誤：${error.stack || error}`);
  process.exitCode = 1;
}
