// exam.js: the palace examination in Kaifeng. Ten questions drawn at random from a pool on Song history and the
// classics, four choices each. Six right passes and makes you a jinshi; ten right makes you zhuangyuan, first of the
// realm. Exams follow the real triennial schedule (1121, 1124, 1127...) in the 2nd to 4th month; you must have
// studied: five books in your stores to sit.
import {S,bus,log} from './state.js';
import {total} from './town.js';
// [question, correct, wrong, wrong, wrong]
export const POOL=[
 ['Who founded the Song dynasty?','Zhao Kuangyin, Emperor Taizu','Li Shimin','Zhu Wen','Guo Wei'],
 ['In which year was the Song dynasty founded?','960','907','979','1005'],
 ['How did Zhao Kuangyin come to the throne?','His troops robed him in yellow at Chenqiao','He won the palace examination','He was adopted by the last Tang emperor','He was chosen by the Liao'],
 ['How did Emperor Taizu persuade his generals to give up their commands?','Over cups of wine at a banquet','By executing them','By marrying them to princesses','By sending them to fight the Liao'],
 ['With whom did the Song make the Treaty of Shanyuan in 1005?','The Liao','The Western Xia','The Jin','Goryeo'],
 ['What do the Song pay each year under the Shanyuan treaty?','Silver and silk','Horses and tea','Rice and salt','Jade and porcelain'],
 ['What is the capital of the Song?','Kaifeng','Chang\'an','Nanjing','Luoyang'],
 ['Which city is the Western Capital of the Song?','Luoyang','Kaifeng','Daming','Chengdu'],
 ['Who devised the New Policies?','Wang Anshi','Sima Guang','Su Shi','Fan Zhongyan'],
 ['Which emperor backed Wang Anshi\'s New Policies?','Shenzong','Taizu','Renzong','Huizong'],
 ['Who compiled the Comprehensive Mirror to Aid in Government?','Sima Guang','Ouyang Xiu','Wang Anshi','Sima Qian'],
 ['What was the Green Sprouts policy?','State loans to farmers in spring','A tax on tea gardens','A ban on rice exports','Free seed from temples'],
 ['What was the baojia system?','Households grouped for mutual policing and militia','A paper money reserve','A canal toll','A tax on salt'],
 ['Who wrote that a gentleman is "first to worry about the world\'s troubles and last to enjoy its happiness"?','Fan Zhongyan','Su Shi','Wang Anshi','Bao Zheng'],
 ['Who led the Qingli reforms?','Fan Zhongyan','Wang Anshi','Cai Jing','Sima Guang'],
 ['Which magistrate of Kaifeng is famed for his incorruptible judgements?','Bao Zheng','Cai Jing','Tong Guan','Gao Qiu'],
 ['Where did the government first issue paper money, the jiaozi?','Sichuan','Kaifeng','Hangzhou','Quanzhou'],
 ['According to Shen Kuo, who invented movable type?','Bi Sheng','Cai Lun','Su Song','Li Jie'],
 ['Who wrote the Dream Pool Essays?','Shen Kuo','Ouyang Xiu','Su Song','Zhang Zai'],
 ['Who painted Along the River During the Qingming Festival?','Zhang Zeduan','Guo Xi','Fan Kuan','Mi Fu'],
 ['Which emperor wrote in the "slender gold" style of calligraphy?','Huizong','Taizu','Shenzong','Zhenzong'],
 ['For which imperial garden does the Flower and Rock levy gather stones?','Genyue','The Summer Palace','Huaqing Pool','The Shanglin Park'],
 ['Who wrote the two prose poems on the Red Cliff while exiled at Huangzhou?','Su Shi','Ouyang Xiu','Li Qingzhao','Huang Tingjian'],
 ['By what name is Su Shi also known?','Dongpo','Taibai','Shaoling','Liuyi'],
 ['Who wrote The Pavilion of the Old Drunkard?','Ouyang Xiu','Su Shi','Wang Anshi','Fan Zhongyan'],
 ['Which of these is one of the Eight Great Prose Masters of Tang and Song?','Ouyang Xiu','Li Bai','Du Fu','Wang Wei'],
 ['Which brothers taught the learning of principle at Luoyang?','Cheng Hao and Cheng Yi','Su Shi and Su Zhe','Cai Jing and Cai Bian','Zhong Shidao and Zhong Shizhong'],
 ['Who wrote On the Love of the Lotus?','Zhou Dunyi','Zhang Zai','Shao Yong','Cheng Yi'],
 ['Who wrote the Western Inscription?','Zhang Zai','Zhou Dunyi','Sima Guang','Shen Kuo'],
 ['Who declared himself emperor of the Western Xia in 1038?','Li Yuanhao','Aguda','Abaoji','Yelü Dashi'],
 ['Which people rule the Western Xia?','The Tangut','The Khitan','The Jurchen','The Uyghurs'],
 ['Which people founded the Liao?','The Khitan','The Tangut','The Jurchen','The Mongols'],
 ['Who founded the Jin state of the Jurchen?','Wanyan Aguda','Li Yuanhao','Yelü Abaoji','Wanyan Zongwang'],
 ['In which year did Aguda proclaim the Jin?','1115','1005','1038','1127'],
 ['Against whom was the Alliance Conducted at Sea made?','The Liao','The Western Xia','Goryeo','Dali'],
 ['Which imperial kiln made the sky-blue ware prized by Huizong\'s court?','Ru','Ding','Cizhou','Jian'],
 ['What is the highest degree of the civil examinations?','Jinshi','Xiucai','Mingjing','Juren'],
 ['What title is given to the top scorer of the palace examination?','Zhuangyuan','Tanhua','Bangyan','Hanlin'],
 ['Which emperor first presided in person over a palace examination?','Taizu','Huizong','Shenzong','Renzong'],
 ['How are examination papers kept anonymous?','Names are pasted over and the papers recopied by clerks','Candidates write under false names','Papers are judged by foreigners','Only the first page is read'],
 ['What new instrument helps Song ships find their way at sea?','The magnetic compass','The astrolabe','The sextant','The hourglass'],
 ['Which Fujian port is the great harbour of the southern sea trade?','Quanzhou','Mingzhou','Guangzhou','Dengzhou'],
 ['Which canal carries grain from the Huai to Kaifeng?','The Bian Canal','The Lingqu','The Zhengguo Canal','The Jiangnan Canal'],
 ['Who built the first pound lock on the canals, in 984?','Qiao Weiyue','Shen Kuo','Li Bing','Su Song'],
 ['Which of these is a government monopoly under the Song?','Salt','Rice','Fish','Timber'],
 ['What do Song officials trade to the western tribes for horses?','Tea','Rice','Iron swords','Paper money'],
 ['Which military compendium of 1044 records formulas for gunpowder?','Wujing Zongyao','Sunzi Bingfa','Yingzao Fashi','Mengxi Bitan'],
 ['Who compiled the building standards Yingzao Fashi?','Li Jie','Shen Kuo','Su Song','Bi Sheng'],
 ['What did Su Song build in Kaifeng for Emperor Zhezong?','A water-driven astronomical clock tower','The Genyue garden','The Bian Canal locks','The Iron Pagoda'],
 ['Who painted Early Spring?','Guo Xi','Zhang Zeduan','Huizong','Li Gonglin'],
 ['Who painted Travellers among Mountains and Streams?','Fan Kuan','Guo Xi','Mi Fu','Dong Yuan'],
 ['Mi Fu is famous for his calligraphy and for his love of what?','Strange rocks','Fighting crickets','Horses','Chrysanthemums'],
 ['Which Song woman is the most celebrated writer of ci lyrics?','Li Qingzhao','Ban Zhao','Xue Tao','Cai Yan'],
 ['To what are ci lyrics written?','Set tunes','Fixed eight-line forms','Prose rhythm','Drum beats'],
 ['Who reigns over the Song in 1120?','Huizong','Shenzong','Qinzong','Zhezong'],
 ['What is the era name in 1120?','Xuanhe','Qingli','Xining','Yuanyou'],
 ['What provoked Fang La\'s rising?','The Flower and Rock levy','A flood of the Yellow River','The Jin invasion','A famine in Sichuan'],
 ['Which eunuch commands the western armies under Huizong?','Tong Guan','Liang Shicheng','Gao Qiu','Zhu Mian'],
 ['Whose names were cut on the Yuanyou partisan stele?','Opponents of the New Policies','Generals who lost to the Xia','Eunuchs of the palace','Rebels of Fang La'],
 ['Which of these is one of the Five Classics?','The Book of Songs','The Analects','The Mencius','The Daodejing'],
 ['Which book opens "Is it not a pleasure to learn and to practise what you have learned?"','The Analects','The Mencius','The Book of Documents','The Daodejing'],
 ['What did Mencius teach about human nature?','It is good','It is bad','It is neither good nor bad','It cannot be known'],
 ['What did Xunzi teach about human nature?','It is bad and must be shaped by ritual','It is good','It is fixed by heaven at birth','It does not exist'],
 ['Which book opens "The Way that can be spoken of is not the constant Way"?','The Daodejing','The Zhuangzi','The Analects','The Book of Changes'],
 ['Which classic is built on sixty-four hexagrams?','The Book of Changes','The Book of Rites','The Book of Songs','The Spring and Autumn Annals'],
 ['The Spring and Autumn Annals chronicle which state?','Lu','Qi','Jin','Chu'],
 ['Which classic contains the Great Learning and the Doctrine of the Mean?','The Book of Rites','The Book of Documents','The Book of Songs','The Book of Changes'],
 ['Who was Confucius\'s favourite disciple, who died young?','Yan Hui','Zilu','Zigong','Mencius'],
 ['What is ren, the central virtue of Confucius?','Humaneness','Courage','Wealth','Silence'],
 ['Which of these is one of the Five Relationships?','Ruler and subject','Merchant and customer','General and enemy','Teacher and rival'],
 ['What is the Xiaojing?','The Classic of Filial Piety','The Classic of Tea','The Classic of War','The Classic of Mountains and Seas'],
 ['What does the Book of Documents preserve?','Speeches and decrees of the ancient kings','Folk songs of the states','Divination by hexagrams','Rules of court dress'],
 ['Who wrote the Records of the Grand Historian?','Sima Qian','Sima Guang','Ban Gu','Ouyang Xiu'],
 ['What is the "rectification of names" in Confucius\'s teaching?','Making titles match true roles and conduct','Changing one\'s name on taking office','Correcting errors in old texts','Naming children after virtues'],
 ['Which ancient sage-king is praised for taming the great flood?','Yu the Great','Yao','Shun','King Wen'],
 ['Who wrote The Art of War?','Sunzi','Wuzi','Zhuge Liang','Han Xin'],
 ['Which Tang writer led the "ancient prose" movement the Song masters admired?','Han Yu','Li Bai','Bai Juyi','Wang Wei']];
export const YEARS=y=>(y-1121)%3==0&&y>=1121;
export function open(){return YEARS(S.y)&&S.m>=1&&S.m<=3&&!(S.exam&&S.exam.y==S.y)}
export function next(){let y=S.y;if(S.m>3||!YEARS(y)||(S.exam&&S.exam.y==y))y++;while(!YEARS(y))y++;return y}
export const BOOKS=5;
let cur=null;
export function books(){if(S.visiting&&S.home){const t=S.town;S.town=S.home.town;try{return total('books')}finally{S.town=t}}return total('books')}
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export function start(){if(!open())return`The next palace examination is in the spring of ${next()}.`;if(books()<BOOKS)return`You must study first: keep ${BOOKS} books in your stores to sit the examination.`;
 const qs=shuf(POOL.slice()).slice(0,10).map(q=>({q:q[0],a:q[1],o:shuf(q.slice(1))}));cur={qs,i:0,right:0,ans:[]};return''}
export function html(esc){if(!cur)return'';if(cur.i>=cur.qs.length)return result(esc);const q=cur.qs[cur.i];
 return`<h2>The palace examination</h2><p class="tk-meta">Question ${cur.i+1} of 10. The emperor himself watches from the hall.</p><div class="exq"><p><b>${esc(q.q)}</b></p>${q.o.map((o,i)=>`<button class="btn" data-fx="exam${i}">${esc(o)}</button>`).join('')}</div>`}
export function answer(i){if(!cur||cur.i>=cur.qs.length)return;const q=cur.qs[cur.i];const ok=q.o[i]==q.a;if(ok)cur.right++;cur.ans.push({q:q.q,a:q.a,you:q.o[i],ok});cur.i++;if(cur.i>=cur.qs.length)finish()}
function finish(){const r=cur.right;S.exam={y:S.y,score:r,passed:(S.exam&&S.exam.passed)||r>=6,best:Math.max(r,(S.exam&&S.exam.best)||0)};
 if(r==10){S.zhuangyuan=1;S.rep.court+=20;S.inf+=30;log('You are named zhuangyuan, first of all the jinshi of the realm!');bus.emit('toast','Zhuangyuan! First in the realm!')}
 else if(r>=6){S.rep.court+=8;S.inf+=10;log(`You pass the palace examination with ${r} of 10 and are made a jinshi.`);bus.emit('toast','Passed! You are a jinshi.')}
 else{log(`You fail the palace examination with ${r} of 10.`);bus.emit('toast','Failed the examination')}}
function result(esc){const r=cur.right;const t=r==10?'<h2>Zhuangyuan!</h2><p>The emperor reads your name first from the golden list. Musicians lead you through Kaifeng on a white horse with a red silk sash; matchmakers already wait at your gate. Court favour +20, influence +30.</p>'
 :r>=6?`<h2>Jinshi</h2><p>Your name is on the golden list: ${r} of 10. Court favour +8, influence +10.</p>`:`<h2>Failed</h2><p>Only ${r} of 10. Your name is not on the list. Study, and sit again in ${S.y+3}.</p>`;
 return t+'<div class="exres">'+cur.ans.map(a=>`<div class="${a.ok?'ok':'bad'}">${a.ok?'&#10003;':'&#10007;'} ${esc(a.q)}<br><small>${a.ok?'':'You said '+esc(a.you)+'. '}Answer: ${esc(a.a)}</small></div>`).join('')+'</div><button class="btn red" data-close>Leave the hall</button>'}
