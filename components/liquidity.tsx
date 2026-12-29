import {EyeOff,Landmark,Vault} from 'lucide-react';
import {currencies,type Company,type Currency} from '../lib/data';
import styles from './financial-charts.module.css';

const colors=['#28717a','#b89a64','#729d97','#657d98','#9a7d8e','#829353','#8d8073'];
export default function Liquidity({company,cur,hide,fmt}:{company:Company;cur:Currency;hide:boolean;fmt:(n:number)=>string}){
 const rows=[...company.banks.filter(b=>b.cur===cur&&!b.archived).map((b,i)=>({key:`${b.num}-${i}`,name:b.name,value:b.v,cash:false,color:colors[i%colors.length]})),{key:'cash',name:'الخزنة',value:company.cash[currencies.indexOf(cur)],cash:true,color:'#8b9aa5'}];
 const positiveTotal=rows.reduce((sum,r)=>sum+Math.max(0,r.value),0);
 const hasNegative=rows.some(r=>r.value<0);
 const share=(v:number)=>positiveTotal?Math.max(0,v)/positiveTotal*100:0;
 return <section className={styles.section}><h2>توزيع السيولة <span className={styles.headingUnit}>{cur}</span></h2>
  <div className={`card ${styles.card} ${styles.liquidity}`}>
   {hide?<div className={styles.hidden}><EyeOff size={21}/><p>التوزيع مخفي في وضع الخصوصية.</p></div>:<>
    <div className={styles.liquidityTotal}><small>{hasNegative?'إجمالي الأرصدة الموجبة':'إجمالي السيولة'}</small><div className={styles.amount} dir="ltr">{fmt(positiveTotal)} <span>{cur}</span></div></div>
    {positiveTotal>0?<div className={styles.segments} aria-hidden="true">{rows.filter(r=>r.value>0).map(r=><span key={r.key} style={{flexBasis:`${share(r.value)}%`,background:r.color}}/>)}</div>:<p className={styles.empty}>لا توجد سيولة موجبة لتوزيعها.</p>}
    <ul className={styles.liquidityRows}>{rows.map(r=>{const Icon=r.cash?Vault:Landmark;return <li key={r.key}><span className={styles.liquidIcon} style={{color:r.color}}><Icon size={16}/></span><div className={styles.liquidName}><b>{r.name}</b><small dir="ltr">{fmt(r.value)} {cur}</small></div><div className={styles.liquidShare}><span dir="ltr">{share(r.value).toLocaleString('en-US',{maximumFractionDigits:1})}%</span><span className={styles.miniTrack} aria-hidden="true"><span style={{width:`${share(r.value)}%`,background:r.color}}/></span></div></li>})}</ul>
    {hasNegative&&<p className={styles.balanceNote}>النسب محسوبة على الأرصدة الموجبة فقط.</p>}
   </>}
  </div>
 </section>
}
