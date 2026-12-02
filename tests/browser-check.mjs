import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const page=await browser.newPage({viewport:{width:390,height:844}});
await page.goto(process.argv[2]);
await page.getByLabel('角色名稱').fill('月桂');
await page.getByLabel('角色名稱').press('Tab');
await page.getByLabel('戰士等級').selectOption('3');
await page.getByLabel('職業技能 1').selectOption('運動');
await page.getByLabel('職業技能 2').selectOption('說服');
assert.match(await page.locator('#sheet').innerText(),/運動 \+4、說服 \+1/);
await page.getByLabel('規則版本').selectOption('2014');
assert.match(await page.locator('#sheet').innerText(),/職業技能（1\/2） 運動 \+4/);
assert.equal(await page.getByLabel('職業技能 2').locator('option[value="說服"]').count(),0);
await page.getByRole('combobox',{name:/^護甲/}).selectOption('鎖子甲');
await page.getByRole('combobox',{name:/^盾牌/}).selectOption('持盾');
await page.getByText('已儲存於此瀏覽器').waitFor();await page.reload();
await page.getByText(/防禦等級 18/).waitFor();
assert.equal(await page.getByLabel('角色名稱').inputValue(),'月桂');
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
const downloading=page.waitForEvent('download');await page.getByRole('button',{name:'匯出 JSON'}).click();
const download=await downloading;await page.locator('#file').setInputFiles(await download.path());
await page.waitForFunction(()=>document.querySelectorAll('#library button').length===2);
assert.match(await page.locator('#sheet').innerText(),/生命值 25 \/ 25/);
console.log('PASS 手機尺寸、建立／改名、升級、裝備、重載、JSON 往返及角色隔離');
}finally{await browser.close()}

