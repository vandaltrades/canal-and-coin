// veterans.js (v1.24, Alvin: "my armies, escorts or yamen who survive and win battles get promoted and become stronger").
// Every company that wins a fight and lives earns battle honours. Honours raise its rank, and each rank makes every
// man in it 8% stronger (up to +40% for a Tiger Guard). Kept per company in your following (S.vet.yamen, .biaoju,
// .army, .merc, .priv) and per banner army (a.xp). New men raised into a banner bring the honours of the company they
// came from; men moved between banners average out.
import {S,bus,log} from './state.js';

export const RANKS=[['Recruits',0],['Seasoned',1],['Veterans',3],['Hardened',6],['Elite',10],['Tiger Guard',15]];
export const rankOf=xp=>{let r=0;for(let i=0;i<RANKS.length;i++)if((xp||0)>=RANKS[i][1])r=i;return r};
export const rankName=xp=>RANKS[rankOf(xp)][0];
export const mult=xp=>1+.08*rankOf(xp);
export const stars=xp=>'★'.repeat(rankOf(xp));
const V=()=>S.vet||(S.vet={});
export const xpOf=k=>V()[k]||0;
export const vm=k=>mult(xpOf(k));
const NM={yamen:'yamen soldiers',biaoju:'biaoju escorts',army:'army regulars',merc:'mercenaries',priv:'household retainers'};
export const POOLS=Object.keys(NM);
// what the next rank needs
export function nextAt(xp){const r=rankOf(xp);return r+1<RANKS.length?RANKS[r+1][1]:null}
function up(name,before,after){if(rankOf(after)>rankOf(before)){const t=`Your ${name} are promoted: ${rankName(after)} (+${Math.round((mult(after)-1)*100)}% strength).`;log(t);bus.emit('toast',t)}}
// the companies that fought and won; amt is 2 for a great victory (the Jin, a city)
export function partyWin(amt=1,keys=POOLS){sync();for(const k of keys){if(!(S.party[k]>0))continue;const b=xpOf(k);V()[k]=b+amt;up(NM[k],b,V()[k])}sync()}
export function bannerWin(a,amt=1){const b=a.xp||0;a.xp=b+amt;up('men of the '+a.n,b,a.xp)}
// mixing companies: the honours of n1 men at xp1 joining n2 men at xp2
export const blend=(xp1,n1,xp2,n2)=>n1+n2>0?((xp1||0)*n1+(xp2||0)*n2)/(n1+n2):0;
// a company that takes on fresh men keeps its honours spread thinner
export function dilute(k,had,added){if(added>0&&had>=0)V()[k]=blend(xpOf(k),had,0,added)}
export function html(row){const L=POOLS.filter(k=>S.party[k]>0);if(!L.length)return'';
 return'<h3>Battle honours</h3>'+L.map(k=>{const x=xpOf(k),n=nextAt(x);return row(NM[k][0].toUpperCase()+NM[k].slice(1),`${rankName(x)} ${stars(x)}${vm(k)>1?' (+'+Math.round((vm(k)-1)*100)+'%)':''}${n!=null?` <small>${Math.max(0,Math.ceil(n-x))} more win${n-x>1?'s':''} to ${RANKS[rankOf(x)+1][0]}</small>`:''}`)}).join('')}
// fresh men hired since we last looked thin the honours out; a company wiped out starts again as recruits
export function sync(){const N=S.vetN||(S.vetN={});for(const k of POOLS){const n=S.party[k]||0,last=N[k]||0;if(n>last)dilute(k,last,n-last);if(!n)V()[k]=0;N[k]=n}}
bus.on('month',sync);
