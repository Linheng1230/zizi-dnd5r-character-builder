import {abilities,derive,fresh,hit,rest,validate,type Hero} from './engine.js';
const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const message=(s:string)=>el('message').textContent=s;
const db=await new Promise<IDBDatabase>((resolve,reject)=>{const req=indexedDB.open('zizi-travellers',1);req.onupgradeneeded=()=>req.result.createObjectStore('heroes',{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
const heroes=await new Promise<Hero[]>((resolve,reject)=>{const r=db.transaction('heroes').objectStore('heroes').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
let hero=heroes[0]??fresh();
function save(){validate(hero);const t=db.transaction('heroes','readwrite');t.objectStore('heroes').put(hero);t.oncomplete=()=>message('已儲存於此瀏覽器');t.onabort=()=>message('儲存失敗，請立即匯出 JSON 備份');if(!heroes.some(h=>h.id===hero.id))heroes.push(hero);draw()}
function button(parent:HTMLElement,title:string,act:()=>void,disabled=false){const b=document.createElement('button');b.textContent=title;b.disabled=disabled;b.onclick=act;parent.append(b)}
function field(parent:string,title:string,value:string,choices:string[]|null,change:(s:string)=>void){const l=document.createElement('label');l.textContent=title;const i=choices?document.createElement('select'):document.createElement('input');if(choices&&i instanceof HTMLSelectElement)for(const s of choices)i.add(new Option(s,s));i.value=value;i.onchange=()=>{change(i.value);save()};l.append(i);el(parent).append(l)}
function draw(){const d=derive(hero);for(const id of ['library','fields','abilities','actions'])el(id).replaceChildren();for(const h of heroes)button(el('library'),h.name,()=>{hero=h;draw()},h.id===hero.id);
field('fields','角色名稱',hero.name,null,s=>hero.name=s.trim()||'新冒險者');field('fields','規則版本',hero.edition,['2024','2014'],s=>hero.edition=s as Hero['edition']);field('fields','戰士等級',String(hero.level),Array.from({length:20},(_,i)=>String(i+1)),s=>hero.level=+s);
field('fields','護甲',hero.armor==='chain'?'鎖子甲':'無甲',['無甲','鎖子甲'],s=>hero.armor=s==='無甲'?'none':'chain');field('fields','盾牌',hero.shield?'持盾':'未持盾',['持盾','未持盾'],s=>hero.shield=s==='持盾');
abilities.forEach((a,i)=>field('abilities',a,String(hero.scores[i]),Array.from({length:30},(_,j)=>String(j+1)),s=>hero.scores[i]=+s));
el<HTMLTextAreaElement>('notes').value=hero.notes;el('sheet').textContent=[hero.name,'戰士 '+hero.level+' 級 · '+hero.edition,'生命值 '+d.hp+' / '+d.maxHP+'　暫時 '+hero.temp,'防禦等級 '+d.ac+'（'+(hero.armor==='chain'?'鎖子甲 16':'無甲 10 加敏捷調整值')+(hero.shield?'、盾牌 +2':'')+'）','熟練加值 +'+d.pb,'先攻 '+d.mods[1],'回氣 '+d.wind+' / '+d.winds,'動作如潮 '+d.surge+' / '+d.surges].join('\n');
const action=(title:string,fn:()=>void,disabled=false)=>button(el('actions'),title,()=>{fn();save()},disabled);
const amount=()=>{const n=el<HTMLInputElement>('amount').valueAsNumber;if(!Number.isInteger(n)||n<0||n>10000)throw Error('請輸入 0 至 10000 的整數');return n};
action('承受傷害',()=>hit(hero,amount()));action('接受治療',()=>hero.damage=Math.max(0,Math.min(hero.damage,d.maxHP)-amount()));action('取得暫時生命值',()=>hero.temp=Math.max(hero.temp,amount()));action('使用回氣',()=>hero.windSpent++,!d.wind);action('使用動作如潮',()=>hero.surgeSpent++,!d.surge);action('完成短休',()=>rest(hero,false));action('完成長休',()=>rest(hero,true))}
el<HTMLTextAreaElement>('notes').oninput=e=>{hero.notes=(e.target as HTMLTextAreaElement).value;save()};
el('new').onclick=()=>{hero=fresh();save()};el('copy').onclick=()=>{hero={...structuredClone(hero),id:crypto.randomUUID(),name:hero.name+' 副本'};save()};
el('print').onclick=()=>window.print();el('download').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(hero,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=hero.name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
el<HTMLInputElement>('file').onchange=async e=>{const input=e.target as HTMLInputElement;try{const file=input.files?.[0];if(!file)return;const parsed=validate(JSON.parse(await file.text()));hero={...parsed,id:crypto.randomUUID()};save()}catch{message('無法匯入。請選擇旅人手帳格式的 JSON。')}finally{input.value=''}};
window.addEventListener('error',e=>message(e.message));if(heroes.length)draw();else save();
