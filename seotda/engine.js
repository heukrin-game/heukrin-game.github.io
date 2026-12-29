// 도깨비 세장섯다 규칙. 화면과 자동 시험이 함께 쓴다.
const VERSION='v0.1.0';
const E={f:'불',w:'물',m:'쇠'},SYN={f:'화염',w:'물결',m:'황금'},BIG={f:'대화염',w:'해일',m:'금맥'};
const EVO={fw:'증기',fm:'쇳물',wf:'온천',wm:'녹',mf:'벼린 칼',mw:'사금'};
const DUO={fw:'연기',wm:'부식',fm:'달군 쇠'};
const KIND=[['광','띠'],['열끗','띠'],['광','띠'],['열끗','띠'],['열끗','띠'],['열끗','띠'],['열끗','띠'],['광','열끗'],['열끗','띠'],['열끗','띠']];
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const EK=['f','w','m'];
// 고유 패: 힘센 도깨비에게서만 빼앗는다
const SPC={
 hawk:{c:{n:7,k:'열끗',e:'m'},t:'매의 7',d:'3월과 함께 있으면 장땡과 세장땡까지 잡는 땡잡이'},
 two:{c:{n:4,k:'열끗',e:'w'},t:'두 얼굴의 4',d:'4월과 9월 중 유리한 쪽으로 셈'},
 shield:{c:{n:5,k:'띠',e:'w'},t:'방패 5',d:'져도 피해 절반'},
 free:{c:{n:1,k:'띠',e:'w'},t:'가벼운 1',d:'죽어도 체력을 잃지 않음'},
 bird:{c:{n:0,k:'열끗',e:'f'},t:'길 잃은 새',d:'2·4·8월 열끗 중 유리한 것으로 셈'},
 ribbon:{c:{n:0,k:'띠',e:'w'},t:'오색 띠',d:'어느 달의 띠로든 셈'},
 leech:{c:{n:6,k:'띠',e:'f'},t:'흡혈 6',d:'이기면 체력 +10'},
 more:{c:{n:2,k:'열끗',e:'m'},t:'급한 2',d:'깔면 오른쪽을 두 장 뒤집어 하나를 고름'},
 blank:{c:{n:0,k:'빈 패',e:'m'},t:'빈 패',d:'함께 있는 패와 같은 달로 셈'},
 moon:{c:{n:0,k:'광',e:'w'},t:'달그림자 광',d:'1·3·8광 중 유리한 것으로 셈'},
 blood:{c:{n:3,k:'광',e:'f'},t:'피 묻은 3광',d:'이기면 피해 2배, 져도 2배'},
 heavy:{c:{n:9,k:'열끗',e:'m'},t:'무거운 9',d:'이기면 피해 +15'}};
const sp=s=>({...SPC[s].c,s});
const RULES={
 gwang:{t:'광땡이 힘을 잃습니다',d:'138광땡부터 쌍광까지 모두 무효입니다. 고도리, 단, 땡을 준비하세요.'},
 ddang:{t:'땡이 힘을 잃습니다',d:'세장땡과 장땡~1땡이 모두 무효입니다. 고도리, 단, 광땡을 준비하세요.'},
 three:{t:'세 장 족보가 힘을 잃습니다',d:'두 장 족보만 셉니다. 38광땡이나 땡을 자주 띄우는 덱이 좋습니다.'},
 dye:{t:'성질이 사라집니다',d:'화염, 물결 같은 효과가 나오지 않습니다. 족보로 이기세요.'},
 low:{t:'끗을 거꾸로 셉니다',d:'망통이 가장 센 끗이 됩니다. 세륙 이상은 그대로입니다.'}};
const base=()=>KIND.flatMap((t,i)=>t.map(k=>({n:i+1,k,e:''})));
const key1=c=>c.n+c.k+(c.e||'-')+(c.x?'x':'')+(c.s||'');
const same1=(a,b)=>key1(a)===key1(b);

// ---- 족보 ----
const NM={'1,2':['알리',306],'1,4':['독사',305],'1,9':['구삥',304],'1,10':['장삥',303],'4,10':['장사',302],'4,6':['세륙',301]};
const mon=n=>n===10?'장':n;
const G3={'3,8,8':706,'3,3,8':705,'1,8,8':704,'1,1,8':703,'1,3,3':702,'1,1,3':701,'8,8,8':693,'3,3,3':692,'1,1,1':691};
const DAN={'1,2,3':'홍단','4,5,7':'초단','6,9,10':'청단'};
// 세 장 족보 (없으면 null)
function three(cs,r){
 if(r==='three')return null;
 const s=[...cs].sort((x,y)=>x.n-y.n),ns=s.map(c=>c.n).join(),all=k=>s.every(c=>c.k===k);
 if(r!=='gwang'&&all('광')){if(ns==='1,3,8')return{t:'138광땡',v:1000};if(G3[ns])return{t:ns.replaceAll(',','')+'광땡',v:G3[ns]}}
 if(all('열끗')&&ns==='2,4,8')return{t:'고도리',v:900};
 if(all('띠')&&DAN[ns])return{t:DAN[ns],v:800};
 if(r!=='ddang'&&s[0].n===s[2].n)return{t:String(mon(s[0].n)).repeat(3)+'땡',v:600+s[0].n};
 return null}
// 두 장 족보
function two(x,y,r){
 if(x.n>y.n)[x,y]=[y,x];const k=x.n+','+y.n,lo=v=>r==='low'?9-v:v;
 if(x.k==='광'&&y.k==='광'&&r!=='gwang')return k==='3,8'?{t:'38광땡',v:530}:k==='1,8'?{t:'18광땡',v:520}:k==='1,3'?{t:'13광땡',v:510}:{t:x.n+'쌍광',v:500+x.n};
 if(x.n===y.n&&r!=='ddang')return{t:mon(x.n)+'땡',v:400+x.n};
 if(NM[k])return{t:NM[k][0],v:NM[k][1]};
 if(k==='3,7')return x.s==='hawk'||y.s==='hawk'?{t:'매의 땡잡이',v:lo(0),c:2}:{t:'땡잡이',v:lo(0),c:1};
 if(k==='4,9')return x.k==='열끗'&&y.k==='열끗'?{t:'멍텅구리구사',v:lo(3),g:409}:{t:'구사',v:lo(3),g:306};
 const v=(x.n+y.n)%10;return{t:v===9?'갑오':v?v+'끗':'망통',v:lo(v)}}
const forms=(c,o)=>c.s==='two'?[4,9].map(n=>({...c,n})):c.s==='bird'?[2,4,8].map(n=>({...c,n})):c.s==='moon'?[1,3,8].map(n=>({...c,n})):c.s==='ribbon'?[1,2,3,4,5,6,7,9,10].map(n=>({...c,n})):c.s==='blank'?[...new Set(o.map(x=>x.n).filter(Boolean))].concat(o.some(x=>!x.n)?[8,2]:[]).map(n=>({...c,n})):[c];
const memo=new Map();
const max=l=>l.reduce((a,b)=>b&&(!a||b.v>a.v)?b:a,null);
const combos=cs=>cs.map((c,i)=>forms(c,cs.filter((_,j)=>j!==i))).reduce((A,F)=>A.flatMap(a=>F.map(f=>[...a,f])),[[]]);
// 고를 수 있는 족보: 세 장 족보가 있으면 그것과, 두 장씩 짝지은 셋. 높은 순서
function opts(cs,r){
 const k=cs.map(key1).join('|')+(r||'');let o=memo.get(k);if(o)return o;
 o=[[0,1],[0,2],[1,2]].map(i=>({...max(combos(i.map(j=>cs[j])).map(([a,b])=>two(a,b,r))),i}));
 const t=max(combos(cs).map(c=>three(c,r)));if(t)o.push({...t,i:[0,1,2]});
 o.sort((a,b)=>b.v-a.v);if(memo.size>4e5)memo.clear();memo.set(k,o);return o}
const hand=(cs,r)=>opts(cs,r)[0];
const catches=(x,y)=>x.c&&(y.v>400&&y.v<=409||x.c===2&&(y.v===410||y.v>600&&y.v<=610));
const re=(x,y)=>x.g&&y.v<=x.g;
// 성질
function els(cs,r){const n={f:0,w:0,m:0};if(r!=='dye')for(const c of cs)if(c.e)n[c.e]+=c.x?2:1;
 const o={n,names:[]};const all3=n.f&&n.w&&n.m;
 for(const k of EK){if(n[k]>=3)o.names.push(BIG[k]);else if(n[k]===2){const z=EK.filter(j=>j!==k&&n[j]);o.names.push(z.length===1?EVO[k+z[0]]:SYN[k])}}
 if(all3)o.names.push('담금질');
 else if(!o.names.length){const z=EK.filter(j=>n[j]);if(z.length===2)o.names.push(DUO[z.join('')])}o.max=Math.min(3,Math.max(n.f,n.w,n.m));return o}
// 세 장의 효과: win 이길 때 배수, lose 질 때 배수, def 방어
function fx(cs,r){const f={win:1,lose:1,def:1,plus:0,heal:0,gold:0},N=els(cs,r).names,has=(...a)=>a.some(x=>N.includes(x));
 if(has('대화염'))f.win*=2;if(has('화염','증기','쇳물'))f.win*=1.5;
 if(has('해일'))f.def=0;else if(has('물결','온천','녹'))f.def*=.5;
 if(has('금맥'))f.gold+=2;if(has('황금','벼린 칼','사금'))f.gold+=1;
 if(has('증기','연기'))f.smoke=1;if(has('쇳물'))f.pierce=1;if(has('온천'))f.spa=10;if(has('벼린 칼','달군 쇠'))f.plus+=10;if(has('사금'))f.pan=1;if(has('담금질'))f.temper=1;
 for(const {s} of cs){if(s==='blood'){f.win*=2;f.lose*=2}if(s==='shield')f.def*=.5;if(s==='leech')f.heal+=10;if(s==='free')f.free=1;if(s==='heavy')f.plus+=15}
 return f}
// 상대가 녹이나 부식을 띄우면 내 성질은 사라진다
const seen=(foe,r)=>els(foe,r).names.some(n=>n==='녹'||n==='부식')?'dye':r;
const full=(cs,r,o)=>[...els(cs,r).names,(o||hand(cs,r)).t].join(' ');
// 승부: w 1/0/-1, how: catch, re, tie. p, q는 각자 고른 족보
function duel(a,b,r,p,q){const x=p||hand(a,r),y=q||hand(b,r);
 if(catches(x,y))return{w:1,how:'catch'};if(catches(y,x))return{w:-1,how:'catch'};
 if(re(x,y)||re(y,x))return{w:0,how:'re'};
 const w=Math.sign(x.v-y.v)||Math.sign(els(a,seen(b,r)).max-els(b,seen(a,r)).max);return{w,how:w?'':'tie'}}
const str=v=>v<10?v*.045:v<400?.46+(v-301)*.012:v<=410?.58+(v-400)*.02:v<500?.8:v<=508?.82:v<=530?.86:v<=610?.9:v<800?.93:v<900?.95:.97;
// 네 장 중 두 장 고르기 (도깨비용)
function bestPair(h,deck,r){let B=null;for(let i=0;i<h.length;i++)for(let j=0;j<i;j++){const rest=[...deck,...h.filter((_,k)=>k!==i&&k!==j)];let v=0;for(const z of rest){const t=[h[i],h[j],z],f=fx(t,r);v+=str(hand(t,r).v)*(f.win>1?1.15:1)+(f.def<1?.05:0)}v/=rest.length;if(!B||v>B.v)B={v,i,j}}return B}

// ---- 도깨비 ----
const C=(n,k,e='',x)=>x?{n,k,e,x:1}:{n,k,e};
const patch=(o,list)=>{const d=base();let i=0;for(const c of list)d[o[i++]]=c;return d};
const JUNK=[9,13,11,5,3,12,8,4,10,2]; // 버리기 쉬운 자리
const FOES={
 a:{n:'겁쟁이 도깨비',draw:3,hp:30,fold:.45,up:.8,bluff:.04,deck:()=>base(),say:'사, 살살 하자.'},
 b:{n:'허세꾼 도깨비',draw:3,hp:40,fold:.18,up:.65,bluff:.35,deck:()=>patch(JUNK,[C(10,'열끗','f'),C(9,'띠','f'),C(8,'열끗','w')]),say:'크하하! 겁나면 집에 가든가.'},
 c:{n:'욕심쟁이 도깨비',draw:4,hp:50,fold:.3,up:.6,bluff:.15,deck:()=>patch(JUNK,[C(10,'열끗','f'),C(9,'열끗','f'),C(8,'광','m'),C(10,'띠','m'),C(9,'띠','w')]),say:'네 골드, 다 내놓아라!'},
 hawk:{n:'매 도깨비',draw:4,hp:50,elite:1,fold:.25,up:.6,bluff:.15,loot:['hawk','two','shield','free'],d:'땡잡이와 구사를 노립니다',deck:()=>patch(JUNK,[sp('hawk'),sp('two'),sp('shield'),C(3,'광','f'),C(3,'띠','f'),C(9,'열끗','w'),C(7,'열끗','m')]),say:'땡으로 나를 이길 수 있을 것 같으냐?'},
 bird:{n:'새 도깨비',draw:4,hp:50,elite:1,fold:.25,up:.6,bluff:.15,loot:['bird','ribbon','leech','more'],d:'고도리와 단을 노립니다',deck:()=>patch([0,1,4,9,8,12,13,17],[sp('bird'),sp('ribbon'),sp('leech'),C(2,'열끗','f'),C(4,'열끗','w'),C(8,'열끗','m'),C(9,'띠','w'),C(10,'띠','f')]),say:'새가 두 마리, 이제 한 마리면 된다.'},
 tri:{n:'외눈 도깨비',draw:4,hp:60,elite:1,fold:.25,up:.6,bluff:.15,loot:['blank','moon','blood','heavy'],d:'세장땡을 씁니다. 매의 7로 잡을 수 있습니다',deck:()=>patch(JUNK,[sp('blank'),sp('heavy'),C(9,'띠','f'),C(9,'열끗','f'),C(10,'열끗','m'),C(10,'띠','f'),C(9,'띠','w')]),say:'셋이 모이면 무서울 게 없지.'},
 boss:{n:'도깨비 대왕',draw:4,hp:100,fold:.25,up:.58,bluff:.2,d:'모든 족보를 노립니다',deck:()=>patch(JUNK,[sp('moon'),sp('blank'),sp('blood'),C(8,'광','f',1),C(3,'광','w'),C(10,'열끗','w',1),C(9,'열끗','m'),C(8,'열끗','f'),C(10,'띠','f')]),say:'여기까지 온 인간은 오랜만이구나.'}};
const NODE={fight:'도깨비',elite:'힘센 도깨비',shop:'야시장',dye:'물들이는 집',inn:'주막',boss:'도깨비 대왕'};
const MAX=100,HEAL=25,PURSE=30,RAISE=2,COST={pack:20,spack:40,heal:20};
function newMap(){
 const el=mix(['hawk','bird']),odd=mix([['fight','elite'],['elite','shop']]),even=mix([['shop','dye'],['fight','inn'],['fight','dye']]);
 const M=[['fight'],even[0],odd[0],even[1],odd[1],even[2],['fight','elite'],['shop','inn'],['boss']];
 let k=0;return M.map((c,i)=>c.map(t=>t==='elite'?{t,f:i===6?'tri':el[k++]}:t==='boss'?{t,f:'boss'}:t==='fight'?{t,f:i<2?'a':i<5?'b':'c'}:{t}))}
const betsOf=i=>i<8?[10,20]:[20,30];

// ---- 팩 ----
const deckAll=base();
const PACKS={high:['높은 달 팩','8·9·10월',c=>c.n>=8],gusa:['구사 팩','4·9월',c=>c.n===4||c.n===9],hunt:['잡이 팩','3·7월',c=>c.n===3||c.n===7],bird:['새 팩','열끗만',c=>c.k==='열끗'],hong:['홍단 팩','1·2·3월',c=>c.n<=3],cho:['초단 팩','4·5·7월',c=>[4,5,7].includes(c.n)],cheong:['청단 팩','6·9·10월',c=>[6,9,10].includes(c.n)],f:['불 팩','모두 불',0,'f'],w:['물 팩','모두 물',0,'w'],m:['쇠 팩','모두 쇠',0,'m']};
const draw3=(flt,e,gw,x)=>{const pool=deckAll.filter(flt||(()=>1)),out=[];while(out.length<3){const c=pick(pool);if(c.k==='광'&&Math.random()>gw)continue;const n={n:c.n,k:c.k,e:e||pick(EK)};if(x)n.x=1;if(!out.some(o=>same1(o,n)))out.push(n)}return out};

const newRun=()=>({v:4,ph:'map',at:-1,path:[],map:newMap(),rule:pick(Object.keys(RULES)),cards:base(),me:MAX,gold:20,q:[],swaps:0,dyed:0,round:0,best:null,st:{w:0,l:0,d:0,b:0},say:''});
const F=S=>FOES[S.f],R=S=>S.f==='boss'?S.rule:'';
const bets=S=>betsOf(S.at).map(b=>b+10*Math.floor((S.hands-1)/4));
// 밑천부터 깎고, 남은 만큼 체력을 깎는다. 밑천으로 막은 양을 돌려준다
const hurt=(S,d)=>{const c=Math.min(S.purse||0,d);S.purse-=c;S.me=Math.max(0,S.me-(d-c));return c};
const G={
 go(S,i){const n=S.map[++S.at][i];S.path.push(i);
  if(n.f){S.f=n.f;S.foe=F(S).hp;S.deck=mix(S.cards);S.used=[];S.fd=mix(F(S).deck());S.fu=[];S.carry=0;S.fixed=false;S.dbl=0;S.smoke=false;S.tempered=false;S.purse=PURSE;S.hands=0;S.say=F(S).say;G.deal(S)}
  else if(n.t==='shop'){S.packs=mix(Object.keys(PACKS)).slice(0,3);S.sp=2;S.ph='shop'}
  else if(n.t==='dye'){S.dyes=3;S.ph='dye'}else S.ph='inn'},
 deal(S){
  if(S.deck.length<7){S.deck=mix([...S.deck,...S.used]);S.used=[]}
  if(S.fd.length<7){S.fd=mix([...S.fd,...S.fu]);S.fu=[]}
  const h=S.fd.splice(0,F(S).draw),b=bestPair(h,S.fd,R(S));S.open=[h[b.j],h[b.i]];S.fd=mix([...S.fd,...h.filter((_,k)=>k!==b.i&&k!==b.j)]);S.hid=S.fd.shift();
  Object.assign(S,{up:0,ph:'lay',hand:S.deck.splice(0,4),mine:[],pot:0,res:null,next:[],canSmoke:S.smoke,smoke:false});S.round++;S.hands++},
 doSmoke(S,i){S.fu.push(S.open[i]);S.open[i]=S.fd.shift();S.canSmoke=false},
 lay(S,i,j,p){const m=[S.hand[i],S.hand[j]];S.deck=mix([...S.deck,...S.hand.filter((_,k)=>k!==i&&k!==j)]);S.hand=[];S.mine=m;S.pot=S.fixed?S.carry:p+S.carry;S.carry=0;S.fixed=false;S.next=S.deck.splice(0,m.some(c=>c.s==='more')?2:1);S.ph='flip'},
 flip(S){if(S.next.length>1){S.ph='two';return}S.mine.push(S.next.pop());G.made(S)},
 keep(S,i){S.used.push(S.next[1-i]);S.mine.push(S.next[i]);S.next=[];G.made(S)},
 made(S){const o=opts(S.mine,R(S));G.foePick(S);S.mo=o[0];S.ph='pick'},
 choose(S,i){S.mo=opts(S.mine,R(S))[i];S.ph='act'},
 rest1(S){const u=S.mine.slice(0,2).map(key1);return S.cards.filter(c=>{const i=u.indexOf(key1(c));if(i<0)return true;u.splice(i,1);return false})},
 odds(S,q){const l=G.rest1(S);return l.reduce((p,c)=>p+(1-duel([S.mine[0],S.mine[1],c],G.foe3(S),R(S),null,q).w)/2,0)/l.length},
 foePick(S){let b=null;for(const q of opts(G.foe3(S),R(S))){const v=G.odds(S,q);if(!b||v>b.v)b={v,q}}S.fo=b.q},
 foe3:S=>[...S.open,S.hid],
 foeP:S=>G.odds(S,S.fo),
 raise(S){if(G.foeP(S)<F(S).fold){const d=fx(G.foe3(S),R(S)).free?0:S.pot,w=duel(S.mine,G.foe3(S),R(S),S.mo,S.fo).w;S.foe=Math.max(0,S.foe-d);S.st.b++;return G.fin(S,{k:'foefold',d,w})}S.pot*=2;S.up=1;G.show(S)},
 check(S){if(G.foeP(S)>F(S).up||Math.random()<F(S).bluff){S.ph='call';return}G.show(S)},
 call(S){S.pot*=2;G.show(S)},
 die(S){const d=fx(S.mine,R(S)).free?0:Math.ceil(S.pot/2),w=duel(S.mine,G.foe3(S),R(S),S.mo,S.fo).w;const cv=hurt(S,d);S.st.d++;G.fin(S,{k:'die',d,cv,w})},
 show(S){const r=R(S),o=G.foe3(S),a=fx(S.mine,seen(o,r)),b=fx(o,seen(S.mine,r)),D=duel(S.mine,o,r,S.mo,S.fo),w=D.w,h=S.mo;
  if(!S.best||h.v>S.best.v)S.best={v:h.v,t:full(S.mine,r,h)};if(a.smoke)S.smoke=true;const rust=(seen(S.mine,r)!==r?1:0)+(seen(o,r)!==r?2:0);
  const spa=()=>{if(b.spa&&S.foe>0)S.foe=Math.min(F(S).hp,S.foe+b.spa);if(!a.spa||S.me<=0)return 0;const h=Math.min(a.spa,MAX-S.me);S.me+=h;return h};
  if(!w){const big=D.how==='re'||h.v>300,can=big&&S.dbl<2;S.carry=S.pot*(can?2:1);S.fixed=big;S.dbl=can?S.dbl+1:S.dbl;return G.fin(S,{k:'draw',w,how:D.how,big,can,smoke:a.smoke,rust,h:spa()})}
  const W=w>0?a:b,L=w>0?b:a,m=W.win*L.lose*(W.pierce?1:L.def),up=w>0&&S.up?RAISE:1,d=m?Math.round(S.pot*m*up)+W.plus:0;
  if(w>0){S.foe=Math.max(0,S.foe-d);const g=Math.round(S.pot/2)+a.gold*S.pot;S.gold+=g;let hl=Math.min(a.heal,MAX-S.me);S.me+=hl;hl+=spa();S.st.w++;const tp=a.temper&&!S.tempered&&S.mine.some(c=>c.e&&!c.x);G.fin(S,{k:'win',up,d,w,g,h:hl,rust,pierce:a.pierce&&b.def<1,temper:tp,mul:m,plus:d?W.plus:0,smoke:a.smoke,c:D.how==='catch'})}
  else{const cv=hurt(S,d);S.foe=Math.min(F(S).hp,S.foe+b.heal);S.st.l++;const g=a.pan?S.pot:0;S.gold+=g;const h=spa();G.fin(S,{k:'lose',d,cv,w,g,h,rust,pierce:b.pierce&&a.def<1,mul:m,plus:d?W.plus:0,smoke:a.smoke,c:D.how==='catch'})}},
 fin(S,res){S.res=res;S.ph='res';if(res.k!=='draw')S.dbl=0;S.used.push(...S.mine);S.fu.push(...G.foe3(S))},
 temper(S,i){const c=S.mine[i],k=key1(c),n={...c,x:1};for(const L of [S.cards,S.used,S.mine]){const j=L.findIndex(z=>key1(z)===k);if(j>=0)L[j]=n}S.res.temper=false;S.res.made=n;S.tempered=true},
 cont(S){
  if(S.me<=0||S.foe<=0&&S.f==='boss'){S.ph='end';return}
  if(S.foe<=0){const e=F(S).elite;S.prize=e?50:30;S.gold+=S.prize;S.beat=F(S).n;S.me=Math.min(MAX,S.me+HEAL);S.q=e?['loot','norm']:['norm'];return G.queue(S)}
  G.deal(S)},
 queue(S){const q=S.q.shift();if(!q){S.ph=S.back||'map';S.back=null;return}
  S.offer=q==='loot'?mix(F(S).loot).slice(0,3).map(sp):draw3(0,0,.3);S.from=q;S.ph='offer'},
 buy(S,k){S.gold-=COST.pack;S.packs=S.packs.filter(x=>x!==k);S.offer=draw3(PACKS[k][2],PACKS[k][3],.3);S.from='pack';S.back='shop';S.q=[];S.ph='offer'},
 buySp(S){S.gold-=COST.spack;S.sp--;S.offer=draw3(0,0,.9,1);S.from='spack';S.back='shop';S.q=[];S.ph='offer'},
 heal(S){S.gold-=COST.heal;S.me=Math.min(MAX,S.me+20)},
 take(S,i){S.nw=S.offer[i];S.ph='swap'},
 skip(S){S.nw=null;G.queue(S)},
 swap(S,i){S.cards[i]=S.nw;S.nw=null;S.swaps++;G.queue(S)},
 dye(S,i,e){const c={...S.cards[i],e};S.cards[i]=c;S.dyes--;S.dyed++},
 rest(S){S.me=Math.min(MAX,S.me+35);S.ph='map'},
 trade(S){S.offer=draw3(0,0,.5);S.from='inn';S.q=[];S.ph='offer'},
 leave(S){S.ph='map'}
};
if(typeof module!=='undefined')module.exports={G,newRun,hand,duel,fx,els,sp,SPC,FOES,RULES,COST,PACKS,base,full,seen,R,F,MAX,bets,str,opts,key1,EK,NODE};
