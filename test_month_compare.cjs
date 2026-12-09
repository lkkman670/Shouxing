// 壽星天文曆：Node.js 與瀏覽器版逐日資料比對輸出
// 與 eph0.js、eph.js、lunar.js 放在同一資料夾。
// 執行：D:\node\node.exe .\test_month_compare.cjs 2026 2

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({ console });
for (const file of ['eph0.js', 'eph.js', 'lunar.js']) {
  const source = fs.readFileSync(path.join(__dirname, file), 'utf8');
  new vm.Script(source, { filename: file }).runInContext(context);
}

const year = Number(process.argv[2] ?? 2026);
const month = Number(process.argv[3] ?? 2);
if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
  console.error('用法：node test_month_compare.cjs 年 月（例如：node test_month_compare.cjs 2026 2）');
  process.exit(1);
}

const lun = new context.Lunar();
lun.yueLiCalc(year, month);

const pad2 = n => String(n).padStart(2, '0');
const rows = Array.from({ length: lun.dn }, (_, i) => {
  const d = lun.lun[i];
  return {
    date: `${year}-${pad2(month)}-${pad2(d.d)}`,
    weekday: d.week,
    lunarDate: `${d.Lleap || ''}${d.Lmc}月${d.Ldc}`,
    lunarMonthName: d.Lmc,
    lunarMonthLeap: d.Lleap || '',
    lunarMonthDays: d.Ldn,
    lunarDay: d.Ldc,
    lunarGanzhiYear: d.Lyear3,
    solarTerm: d.jqmc || '',
    solarTermTime: d.jqsj || '',
    solarTermJD: d.jqjd || '',
    moonPhase: d.yxmc || '',
    moonPhaseTime: d.yxsj || '',
    moonPhaseJD: d.yxjd || ''
  };
});

const result = {
  source: 'Node.js',
  nodeVersion: process.version,
  year,
  month,
  weekdayOfFirstDay: lun.w0,
  daysInMonth: lun.dn,
  ganzhiYear: lun.Ly,
  zodiac: lun.ShX,
  rows
};

const outputPath = path.join(__dirname, `node_${year}_${pad2(month)}.json`);
fs.writeFileSync(outputPath, JSON.stringify(result, null, 2) + '\n', 'utf8');
console.log(`[成功] 已產生 ${outputPath}`);
console.log(`共輸出 ${rows.length} 天的結構化資料。`);
console.log('請保留這個 JSON 檔，稍後與瀏覽器版輸出比對。');
