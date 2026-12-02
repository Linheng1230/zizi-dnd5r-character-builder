import {setupScores} from './scores.js';
import {migrate,type Migration} from './legacy.js';
import {abilities,skillChoices,derive,fresh,hit,rest,validate,type Hero} from './engine.js';
const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const message=(s:string)=>el('message').textContent=s;
const db=await new Promise<IDBDatabase>((resolve,reject)=>{const req=indexedDB.open('zizi-travellers',1);req.onupgradeneeded=()=>req.result.createObjectStore('heroes',{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
const heroes=await new Promise<Hero[]>((resolve,reject)=>{const r=db.transaction('heroes').objectStore('heroes').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
let hero=heroes[0]??fresh();
function save(){validate(hero);const t=db.transaction('heroes','readwrite');t.objectStore('heroes').put(hero);t.oncomplete=()=>message('已儲存於此瀏覽器');t.onabort=()=>message('儲存失敗，請立即匯出 JSON 備份');if(!heroes.some(h=>h.id===hero.id))heroes.push(hero);draw()}
function button(parent:HTMLElement,title:string,act:()=>void,disabled=false){const b=document.createElement('button');b.textContent=title;b.disabled=disabled;b.onclick=act;parent.append(b)}
function field(parent:string,title:string,value:string,choices:string[]|null,change:(s:string)=>void){const l=document.createElement('label');l.textContent=title;const i=choices?document.createElement('select'):document.createElement('input');if(choices&&i instanceof HTMLSelectElement)for(const s of choices)i.add(new Option(s,s));i.value=value;i.onchange=()=>{change(i.value);save()};l.append(i);el(parent).append(l)}
const assignScores=setupScores(scores=>{hero.scores=scores;save()});
function draw(){const d=derive(hero);for(const id of ['library','fields','abilities','actions'])el(id).replaceChildren();for(const h of heroes)button(el('library'),h.name,()=>{hero=h;draw()},h.id===hero.id);
field('fields','角色名稱',hero.name,null,s=>hero.name=s.trim()||'新冒險者');field('fields','規則版本',hero.edition,['2024','2014'],s=>{hero.edition=s as Hero['edition'];hero.skills=hero.skills?.filter(skill=>skillChoices(hero.edition).includes(skill))});field('fields','戰士等級',String(hero.level),Array.from({length:20},(_,i)=>String(i+1)),s=>hero.level=+s);
field('fields','護甲',hero.armor==='chain'?'鎖子甲':'無甲',['無甲','鎖子甲'],s=>hero.armor=s==='無甲'?'none':'chain');field('fields','盾牌',hero.shield?'持盾':'未持盾',['持盾','未持盾'],s=>hero.shield=s==='持盾');
button(el('fields'),'分配基礎屬性',assignScores);abilities.forEach((a,i)=>field('abilities',a,String(hero.scores[i]),Array.from({length:30},(_,j)=>String(j+1)),s=>hero.scores[i]=+s));
el<HTMLTextAreaElement>('notes').value=hero.notes;el('sheet').textContent=[hero.name,'戰士 '+hero.level+' 級 · '+hero.edition,'生命值 '+d.hp+' / '+d.maxHP+'　暫時 '+hero.temp,'防禦等級 '+d.ac+'（'+(hero.armor==='chain'?'鎖子甲 16':'無甲 10 加敏捷調整值')+(hero.shield?'、盾牌 +2':'')+'）','熟練加值 +'+d.pb,'先攻 '+d.mods[1],'回氣 '+d.wind+' / '+d.winds,'動作如潮 '+d.surge+' / '+d.surges].join('\n');
const selected=hero.skills??[];
for(let slot=0;slot<2;slot++){
  const options=skillChoices(hero.edition).filter(skill=>!selected.includes(skill)||selected[slot]===skill);
  field('fields','職業技能 '+(slot+1),selected[slot]??'待選擇',['待選擇',...options],value=>{
    const updated=selected.slice();
    updated[slot]=value;
    hero.skills=updated.filter(skill=>skill&&skill!=='待選擇');
  });
}
const signed=(n:number)=>n<0?String(n):'+'+n;
el('sheet').textContent+='\n職業技能（'+selected.length+'/2） '+d.skills.map(s=>s.name+' '+signed(s.bonus)).join('、');
el('sheet').textContent+='\n豁免 '+abilities.map((name,i)=>name+' '+signed(d.saves[i])).join('、');
el('sheet').textContent+='\n武器熟練：簡易、軍用。護甲訓練：輕甲、中甲、重甲與盾牌。';
const migration=(hero as Hero & {migration?:Migration}).migration;
if(migration&&typeof migration.original==='string'&&Array.isArray(migration.pending)){el('sheet').textContent+='\n遷移待核對：'+migration.pending.join('、');button(el('actions'),'下載遷移前原檔',()=>{const u=URL.createObjectURL(new Blob([migration.original],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='original.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)})}
const action=(title:string,fn:()=>void,disabled=false)=>button(el('actions'),title,()=>{fn();save()},disabled);
const amount=()=>{const n=el<HTMLInputElement>('amount').valueAsNumber;if(!Number.isInteger(n)||n<0||n>10000)throw Error('請輸入 0 至 10000 的整數');return n};
action('承受傷害',()=>hit(hero,amount()));action('接受治療',()=>hero.damage=Math.max(0,Math.min(hero.damage,d.maxHP)-amount()));action('取得暫時生命值',()=>hero.temp=Math.max(hero.temp,amount()));action('使用回氣',()=>hero.windSpent++,!d.wind);action('使用動作如潮',()=>hero.surgeSpent++,!d.surge);action('完成短休',()=>rest(hero,false));action('完成長休',()=>rest(hero,true))}
el<HTMLTextAreaElement>('notes').oninput=e=>{hero.notes=(e.target as HTMLTextAreaElement).value;save()};
el('new').onclick=()=>{hero=fresh();save()};el('copy').onclick=()=>{hero={...structuredClone(hero),id:crypto.randomUUID(),name:hero.name+' 副本'};save()};
el('print').onclick=()=>window.print();el('download').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(hero,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=hero.name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
el<HTMLInputElement>('file').onchange=async e=>{const input=e.target as HTMLInputElement;try{const file=input.files?.[0];if(!file)return;const raw=await file.text();let parsed:Hero;const data=JSON.parse(raw);if(data?.schema===1){parsed=validate(data)}else{const candidate=migrate(raw);if(!confirm('將建立獨立角色，僅轉入基本屬性、等級與人物筆記。請核對最終屬性。原始 JSON 將完整保存。待核對欄位：'+candidate.migration.pending.join('、')))return;parsed=candidate}hero={...parsed,id:crypto.randomUUID()};save()}catch(err){message(err instanceof Error?err.message:'無法匯入')}finally{input.value=''}};
window.addEventListener('error',e=>message(e.message));if(heroes.length)draw();else save();
