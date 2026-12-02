import {fresh,validate,type Hero} from './engine.js';
export interface Migration {original:string; pending:string[]}
export function migrate(text:string):Hero & {migration:Migration}{
const top=JSON.parse(text),s=top?.save??top;
if(!s||s.cls!=='戰士'||!['2014','2024'].includes(String(s.ruleset))||!Number.isInteger(s.level))throw Error('目前僅支援舊版單職戰士');
if(s.classLevels && Object.entries(s.classLevels).some(([key,value])=>key!=='戰士'&&Number(value)>0))throw Error('多職角色需等待對應職業實作');
const h=fresh();h.name=String(s.meta?.name??s.bio?.name??'遷移的戰士');h.edition=String(s.ruleset) as Hero['edition'];h.level=s.level;
h.scores=['str','dex','con','int','wis','cha'].map(k=>s.base?.[k]);h.notes=['look','traits','story','allies','notes'].map(k=>s.bio?.[k]).filter(x=>typeof x==='string'&&x).join('\n');
const pending=Object.keys(s).filter(k=>!['cls','level','ruleset','base'].includes(k));
validate(h);return {...h,migration:{original:text,pending}}}

