import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const fail=c=>{throw{e:['#VALUE!','#DIV/0!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'][c]};};
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const RX=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
function parse(src,dp){
const t=[...src.matchAll(RX)];
let i=0;
const op=v=>t[i]&&t[i][5]===v;
const bin=(nx,ops)=>()=>{let a=nx();while(t[i]&&ops.includes(t[i][5]))a=['b',t[i++][5],a,nx()];return a;};
const prim=()=>{
const x=t[i++];
if(!x)throw 0;
if(x[1]||x[2])return['v',x[1]?+x[1]:x[2].slice(1,-1).replace(/""/g,'"')];
if(x[3]){const p=x[3].replace(/\$/g,'').split(':'),a=at(p[0]),b=p[1]?at(p[1]):a,n=['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),p[1]?0:1];dp.push(n);return n;}
if(x[4]){
const w=x[4].toUpperCase();
if(op('(')){i++;const a=[];for(;!op(')');){a.push(cmp());if(!op(','))break;i++;}i++;return['f',w,a];}
if(w==='TRUE'||w==='FALSE')return['v',w==='TRUE'];
return['?',w];
}
if(x[5]!=='(')throw 0;
const e=cmp();if(!op(')'))throw 0;i++;return e;
};
const un=()=>op('-')||op('+')?['u',t[i++][5],un()]:prim();
const pc=()=>{let a=un();while(op('%'))a=['%',a],i++;return a;};
const pw=bin(pc,'^'),pd=bin(pw,'*/'),sm=bin(pd,'+-'),cc=bin(sm,'&');
const cmp=bin(cc,'=<><><=>=');
const tree=cmp();if(i<t.length)throw 0;return tree;
}
const EP=Date.UTC(1899,11,30);
function run(text){
const cells=new Map(),refs=[];
for(const ln of text.split('\n')){
if(!ln)continue;
const[ref,s]=ln.split('\t'),[c,r]=at(ref),x={c,r};
if(s[0]==='='){x.a=parse(s.slice(1),x.dp=[]);refs.push(ref);}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x);
}
const forms=[...cells.values()].filter(x=>x.a);
for(const f of forms){
const s=new Set();let g;
for(const n of f.dp)for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++)if((g=cells.get(r*32+c))&&g.a)s.add(g);
f.ds=s;
}
for(const f of forms){
const s=new Set([f]),q=[...f.ds];
while(q.length){const x=q.pop();if(x===f){f.ci=1;break;}if(!s.has(x)){s.add(x);q.push(...x.ds);}}
}
const cap=(f,...a)=>{try{return f(...a);}catch(e){return e;}};
const val=(c,r)=>{
const x=cells.get(r*32+c);
if(!x)return null;
if(!x.a)return x.v;
if(x.ci)fail(6);
if(x.v!==undefined){if(typeof x.v==='object')throw x.v;return x.v;}
try{const v=ev(x.a);x.v=v===null?0:v;}catch(e){x.v=e;throw e;}
return x.v;
};
const NRE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>{
if(typeof v!=='string')return typeof v==='number'?v:v===null?0:+v;
const m=NRE.exec(v);
return m?m[2]?m[1]/100:+m[1]:fail(0);
};
const T=v=>typeof v==='string'?v:v===null?'':typeof v==='boolean'?(v?'TRUE':'FALSE'):String(+v.toPrecision(15));
const B=v=>typeof v==='boolean'?v:v===null?false:typeof v==='number'?v!==0:/^(true|false)$/i.test(v)?/^t/i.test(v):fail(0);
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const nz=(a,b)=>a===null?(typeof b==='number'?0:typeof b==='string'?'':false):a;
const ord=(a,b)=>{
a=nz(a,b);b=nz(b,a);
const x=rk(a),y=rk(b);
if(x!==y)return x<y?-1:1;
if(x===1){const p=a.toLowerCase(),q=b.toLowerCase();return(p>q)-(p<q);}
return(a>b)-(a<b);
};
const rect=n=>n[0]==='g'?n:null;
const cellsOf=(q,s,e)=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=(e||q[3]);c++)o.push(s?cap(val,c,r):val(c,r));return o;};
const nf=(q,s)=>cellsOf(q,s).filter(v=>typeof v==='number');
const nums=a=>a.flatMap(x=>{const q=rect(x);return q?nf(q):[N(ev(x))];});
const look=(v,l,t)=>{
let f=-1;
const w=rk(v);
for(let k=0;k<l.length;k++){
const x=l[k];
if(x===null||typeof x==='object'||rk(x)!==w)continue;
const o=ord(x,v);
if(t===0){if(o===0)return k;}
else if(t===1?o<=0:o>=0)f=k;
else break;
}
return f;
};
const ni=a=>Math.trunc(N(ev(a)));
const cnt=(a,lo,hi)=>a.length>=lo&&a.length<=hi;
const fin=x=>isFinite(x)?x:fail(5);
const side=(a,l)=>{
if(!cnt(a,1,2))fail(0);
const t=T(ev(a[0])),n=a.length===2?ni(a[1]):1;
if(n<0)fail(0);
return l?t.slice(0,n):t.slice(t.length-n);
};
const part=(a,k)=>{
if(!cnt(a,1,1))fail(0);
const n=ni(a[0]);
if(n<61||n>2958465)fail(5);
const dt=new Date(EP+n*864e5);
return[dt.getUTCFullYear(),dt.getUTCMonth()+1,dt.getUTCDate()][k];
};
const F={
SUM:a=>fin(nums(a).reduce((s,v)=>s+v,0)),
AVERAGE:a=>{const x=nums(a);return x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):fail(1);},
MIN:a=>{const x=nums(a);return x.reduce((m,v)=>v<m?v:m,x.length?x[0]:0);},
MAX:a=>{const x=nums(a);return x.reduce((m,v)=>v>m?v:m,x.length?x[0]:0);},
COUNT:a=>a.reduce((n,x)=>{const q=rect(x);if(q)return n+nf(q,1).length;const v=cap(ev,x),w=typeof v==='object'?null:cap(N,v);return n+(typeof w==='number'?1:0);},0),
IF:a=>{if(!cnt(a,2,3))fail(0);return B(ev(a[0]))?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{
if(!cnt(a,3,4))fail(0);
const v=ev(a[0]);
if(v===null)fail(4);
const q=rect(a[1]);if(!q)fail(0);
const col=ni(a[2]);
const ap=a.length===4?B(ev(a[3])):true;
if(col<1)fail(0);
if(col>q[3]-q[1]+1)fail(2);
const k=look(v,cellsOf(q,1,q[1]),ap?1:0);
if(k<0)fail(4);
return val(q[1]+col-1,q[2]+k);
},
INDEX:a=>{
if(!cnt(a,2,3))fail(0);
const q=rect(a[0]);if(!q)fail(0);
let row=ni(a[1]),col=1;
if(a.length===3)col=ni(a[2]);
else if(q[2]===q[4]&&q[3]>q[1]){col=row;row=1;}
if(row<1||col<1)fail(0);
if(row>q[4]-q[2]+1||col>q[3]-q[1]+1)fail(2);
return val(q[1]+col-1,q[2]+row-1);
},
MATCH:a=>{
if(!cnt(a,2,3))fail(0);
const v=ev(a[0]);
if(v===null)fail(4);
const q=rect(a[1]);if(!q)fail(0);
let t=1;
if(a.length===3)t=Math.sign(ni(a[2]));
if(q[2]!==q[4]&&q[1]!==q[3])fail(4);
const k=look(v,cellsOf(q,1),t);
return k<0?fail(4):k+1;
},
CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?cellsOf(q):[ev(x)])s+=T(v);}return s;},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{if(!cnt(a,1,1))fail(0);return T(ev(a[0])).length;},
DATE:a=>{
if(!cnt(a,3,3))fail(0);
const y=ni(a[0]),m=ni(a[1]),d=ni(a[2]);
if(y<1900||y>9999)fail(5);
const s=(Date.UTC(y,m-1,d)-EP)/864e5;
if(s<61||s>2958465)fail(5);
return s;
},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
function ev(n){
switch(n[0]){
case'v':return n[1];
case'g':return n[5]?val(n[1],n[2]):fail(0);
case'?':fail(3);
case'u':{const v=ev(n[2]);return n[1]==='+'?v:-N(v)||0;}
case'%':return N(ev(n[1]))/100;
case'f':{const f=F[n[1]];if(!f)fail(3);return f(n[2]);}
default:return bin(n[1],ev(n[2]),ev(n[3]));
}
}
function bin(op,a,b){
if(op==='&')return T(a)+T(b);
if(op==='='||op==='<>'||op==='<'||op==='>'||op==='<='||op==='>='){const o=ord(a,b);return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0;}
const x=N(a),y=N(b);
if(op==='+')return fin(x+y);
if(op==='-')return fin(x-y);
if(op==='*')return fin(x*y);
if(op==='/')return y===0?fail(1):fin(x/y);
if(x===0&&y===0)fail(5);
if(x===0&&y<0)fail(1);
const p=Math.pow(x,y);
if(Number.isNaN(p))fail(5);
return fin(p);
}
const fmt=v=>v&&v.e?v.e:v===true?'TRUE':v===false?'FALSE':typeof v==='string'?JSON.stringify(v):v===null?'0':String(v);
return refs.map(ref=>ref+'\t'+fmt(cap(val,...at(ref)))+'\n').join('');
}
for(const id of fs.readdirSync(I).sort()){
const o=O+'/'+id;
fs.mkdirSync(o,{recursive:true});
fs.writeFileSync(o+'/values.txt',run(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
