export const abilities = ['力量','敏捷','體質','智力','感知','魅力'];
export interface Hero { schema:1; id:string; name:string; edition:'2024'|'2014'; level:number; scores:number[]; armor:'none'|'chain'; shield:boolean; damage:number; temp:number; windSpent:number; surgeSpent:number; notes:string }
export function fresh():Hero {return {schema:1,id:crypto.randomUUID(),name:'新冒險者',edition:'2024',level:1,scores:[15,14,13,12,10,8],armor:'none',shield:false,damage:0,temp:0,windSpent:0,surgeSpent:0,notes:''}}
export function validate(h:Hero){const integer=(n:unknown,min:number,max:number)=>typeof n==='number'&&Number.isInteger(n)&&n>=min&&n<=max;
if(!h||h.schema!==1||typeof h.id!=='string'||typeof h.name!=='string'||typeof h.notes!=='string'||!['2024','2014'].includes(h.edition)||!integer(h.level,1,20)||!Array.isArray(h.scores)||h.scores.length!==6||!h.scores.every(n=>integer(n,1,30))||!['none','chain'].includes(h.armor)||typeof h.shield!=='boolean'||![h.damage,h.temp,h.windSpent,h.surgeSpent].every(n=>integer(n,0,100000)))throw Error('角色資料格式或數值不符');if(h.skills!==undefined && (!Array.isArray(h.skills)||h.skills.length>2||new Set(h.skills).size!==h.skills.length||h.skills.some(skill=>!skillChoices(h.edition).includes(skill))))throw Error('職業技能選擇無效');
return h}
export function derive(h:Hero){const mods=h.scores.map(n=>Math.floor((n-10)/2)), pb=2+Math.floor((h.level-1)/4);
const maxHP=Math.max(1,10+mods[2])+(h.level-1)*Math.max(1,6+mods[2]);
const winds=h.edition==='2014'?1:h.level<4?2:h.level<10?3:4;
const surges=h.level<2?0:h.level<17?1:2;
const skills=(h.skills??[]).map(name=>({name,bonus:mods[fighterSkills[name]]+pb}));
const saves=mods.map((mod,index)=>mod+([0,2].includes(index)?pb:0));
return {skills,saves,mods,pb,maxHP,hp:Math.max(0,maxHP-h.damage),ac:(h.armor==='chain'?16:10+mods[1])+(h.shield?2:0),winds,surges,wind:Math.max(0,winds-h.windSpent),surge:Math.max(0,surges-h.surgeSpent)}}
export function rest(h:Hero,long:boolean){h.windSpent=long||h.edition==='2014'?0:Math.max(0,Math.min(h.windSpent,derive(h).winds)-1);h.surgeSpent=0;if(long){h.damage=0;h.temp=0}}
export function hit(h:Hero,amount:number){const absorbed=Math.min(amount,h.temp);h.temp-=absorbed;h.damage=Math.min(derive(h).maxHP,h.damage+amount-absorbed)}

export interface Hero { skills?:string[] }
const fighterSkills:Record<string,number> = {
  '運動':0, '特技':1, '歷史':3, '馴獸':4, '洞悉':4, '察覺':4, '求生':4, '威嚇':5, '說服':5
};
export function skillChoices(edition:Hero['edition']){
  return Object.keys(fighterSkills).filter(skill=>edition==='2024'||skill!=='說服');
}
