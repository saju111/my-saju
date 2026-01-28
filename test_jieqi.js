const { Solar } = require('lunar-javascript');

// 1975년 3월 14일 테스트
const solar = Solar.fromYmd(1975, 3, 14);
const lunar = solar.getLunar();

console.log('=== 1975년 3월 14일 절기 정보 ===');
console.log('생일:', solar.toString());

// 현재 절기
const currentJieQi = lunar.getCurrentJieQi();
console.log('\n현재 절기:', currentJieQi ? currentJieQi.getName() : 'null');
if (currentJieQi) {
  const jieQiSolar = currentJieQi.getSolar();
  console.log('절기 양력:', jieQiSolar.toYmd());
}

// 다음 절기
const nextJieQi = lunar.getNextJieQi();
console.log('\n다음 절기:', nextJieQi ? nextJieQi.getName() : 'null');
if (nextJieQi) {
  const nextJieQiSolar = nextJieQi.getSolar();
  console.log('다음 절기 양력:', nextJieQiSolar.toYmd());
}

// 절기 테이블
console.log('\n=== 1975년 절기 테이블 (일부) ===');
const jieQiTable = lunar.getJieQiTable();
const keys = Object.keys(jieQiTable);
keys.slice(0, 6).forEach(name => {
  console.log(`${name}: ${jieQiTable[name].toYmd()}`);
});
