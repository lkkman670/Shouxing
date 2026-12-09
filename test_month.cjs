// 壽星天文曆：Lunar.yueLiCalc() 月曆資料測試
// 將本檔與 eph0.js、eph.js、lunar.js 放在同一資料夾。
// 執行：D:\node\node.exe .\test_month.cjs 2026 2

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({ console });
for (const file of ['eph0.js', 'eph.js', 'lunar.js']) {
  const fullPath = path.join(__dirname, file);
  try {
    const source = fs.readFileSync(fullPath, 'utf8');
    new vm.Script(source, { filename: file }).runInContext(context);
    console.log(`[成功] 載入 ${file}`);
  } catch (error) {
    console.error(`[失敗] 載入 ${file}：${error.stack || error}`);
    process.exit(1);
  }
}

const year = Number(process.argv[2] ?? 2026);
const month = Number(process.argv[3] ?? 2);
if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
  console.error('用法：node test_month.cjs 年 月（例如：node test_month.cjs 2026 2）');
  process.exit(1);
}

try {
  const lun = new context.Lunar();
  lun.yueLiCalc(year, month);

  console.log(`\n壽星天文曆月曆資料測試：${year} 年 ${month} 月`);
  console.log(`星期起始索引 w0：${lun.w0}（星期日=0，星期一=1，…）`);
  console.log(`公曆月份天數 dn：${lun.dn}`);
  console.log(`干支紀年：${lun.Ly}`);
  console.log(`生肖：${lun.ShX}`);
  console.log(`年號：${lun.nianhao || '（無）'}`);

  console.log('\n日期 | 星期 | 農曆日期 | 農曆月份 | 節氣 | 月相');
  console.log('----------------------------------------------------------');
  for (let i = 0; i < lun.dn; i++) {
    const d = lun.lun[i];
    const weekNames = ['日', '一', '二', '三', '四', '五', '六'];
    const lunarDate = `${d.Lleap || ''}${d.Lmc || ''}月${d.Ldc || ''}`;
    console.log(
      `${String(d.d).padStart(2, ' ')} 日 | ${weekNames[d.week]} | ` +
      `${lunarDate.padEnd(8, ' ')} | ${String(d.Lyear3 || '').padEnd(4, ' ')} | ` +
      `${d.jqmc || ''} | ${d.yxmc || ''}`
    );
  }

  const first = lun.lun[0];
  const last = lun.lun[lun.dn - 1];
  const valid = lun.dn >= 28 && lun.dn <= 31 && first.d === 1 && last.d === lun.dn;
  console.log(`\n[${valid ? '成功' : '警告'}] 月曆資料已產生；共 ${lun.dn} 天。`);
  console.log('注意：此測試檢查月曆資料能否產生及基本日期範圍，尚未與瀏覽器版逐項比對。');
} catch (error) {
  console.error(`\n[失敗] yueLiCalc() 執行錯誤：${error.stack || error}`);
  process.exitCode = 1;
}
