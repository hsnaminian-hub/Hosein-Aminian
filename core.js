/* منطق محاسبات و تقویم */
const div=(a,b)=>~~(a/b);
function jalCal(jy){const br=[-61,9,38,199,426,686,756,818,1111,1181,1210,1635,2060,2097,2192,2262,2324,2394,2456,3178];let gy=jy+621,lj=-14,jp=br[0],jm,jump,i;for(i=1;i<br.length;i++){jm=br[i];jump=jm-jp;if(jy<jm)break;lj+=div(jump,33)*8+div(jump%33,4);jp=jm}let n=jy-jp;lj+=div(n,33)*8+div(n%33+3,4);if(jump%33===4&&jump-n===4)lj++;const lg=div(gy,4)-div((div(gy,100)+1)*3,4)-150;const march=20+lj-lg;if(jump-n<6)n=n-jump+div(jump+4,33)*33;let leap=((n+1)%33-1)%4;if(leap===-1)leap=4;return{leap,gy,march}}
const DAY=864e5;
function j2g(y,m,d){const c=jalCal(y);return new Date(Date.UTC(c.gy,2,c.march)+((m-1)*31-div(m,7)*(m-7)+d-1)*DAY).toISOString().slice(0,10)}
function g2j(s){const t=Date.parse(s);let y=+s.slice(0,4)-621;if(t<Date.parse(j2g(y,1,1)))y--;let k=Math.round((t-Date.parse(j2g(y,1,1)))/DAY);if(k<186)return[y,1+div(k,31),k%31+1];k-=186;return[y,7+div(k,30),k%30+1]}
const jlen=(y,m)=>m<7?31:m<12?30:jalCal(y).leap===0?30:29;
const MONTHS='فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' ');
const fa=s=>String(s??'').replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const en=s=>String(s??'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const num=s=>Math.round(+en(s).replace(/[^\d.]/g,'')||0);
const money=n=>fa(Math.round(n||0).toLocaleString('en-US')).replace(/,/g,'٬');
const T=n=>money(n)+' تومان';
const jd=s=>{if(!s)return'—';const[y,m,d]=g2j(s);return fa(`${y}/${String(m).padStart(2,0)}/${String(d).padStart(2,0)}`)};
const today=()=>{const d=new Date;return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
function words(n){n=Math.round(n);if(!n)return'صفر';const a=['','یک','دو','سه','چهار','پنج','شش','هفت','هشت','نه','ده','یازده','دوازده','سیزده','چهارده','پانزده','شانزده','هفده','هجده','نوزده'],b=['','','بیست','سی','چهل','پنجاه','شصت','هفتاد','هشتاد','نود'],c=['','صد','دویست','سیصد','چهارصد','پانصد','ششصد','هفتصد','هشتصد','نهصد'],s=['',' هزار',' میلیون',' میلیارد',' هزار میلیارد'];const out=[];for(let i=0;n;i++,n=Math.floor(n/1000)){const x=n%1000;if(!x)continue;const p=[c[div(x,100)]],r=x%100;if(r<20)p.push(a[r]);else p.push(b[div(r,10)],a[r%10]);out.unshift(p.filter(Boolean).join(' و ')+s[i])}return out.join(' و ')}
function totals(i){const sub=i.items.reduce((t,r)=>t+Math.round(r.qty*r.price),0);const disc=Math.min(sub,i.discType==='pct'?Math.round(sub*Math.min(i.disc||0,100)/100):i.disc||0);const tax=Math.round((sub-disc)*(i.taxPct||0)/100);return{sub,disc,tax,total:sub-disc+tax}}
const valid=p=>!p.void&&(p.method!=='چک'||p.chequeStatus==='وصول‌شده');
const reserved=p=>!p.void&&p.chequeStatus!=='برگشتی';
const allocated=(pays,id,f=valid)=>pays.filter(f).reduce((t,p)=>t+p.alloc.filter(a=>a.inv===id).reduce((s,a)=>s+a.amount,0),0);
function invState(i,pays,now=today()){const total=totals(i).total,paid=allocated(pays,i.id),bal=Math.max(0,total-paid);let st;if(i.state==='void')st='ابطال‌شده';else if(i.state==='draft')st='پیش‌نویس';else if(!bal)st='تسویه‌شده';else if((i.due&&i.due<now)||instState(i,paid,now).some(x=>x.status==='سررسید گذشته'))st='سررسید گذشته';else if(paid)st='پرداخت جزئی';else st='پرداخت‌نشده';return{total,paid,bal,st,open:i.state==='issued'}}
/* پرداخت‌ها ابتدا به بخش غیراقساطی (پیش‌پرداخت) و سپس به ترتیب سررسید به اقساط می‌نشیند */
function instState(i,paid,now=today()){const l=[...(i.inst||[])].sort((a,b)=>a.due.localeCompare(b.due));let left=Math.max(0,paid-(totals(i).total-l.reduce((t,x)=>t+x.amount,0)));return l.map((x,k)=>{const p=Math.min(left,x.amount);left-=p;const bal=x.amount-p;return{...x,no:k+1,paid:p,bal,status:!bal?'پرداخت‌شده':x.due<now?'سررسید گذشته':p?'پرداخت جزئی':'در انتظار پرداخت'}})}
if(typeof module!=='undefined')module.exports={j2g,g2j,jlen,words,totals,invState,instState,allocated,valid,reserved,num};
