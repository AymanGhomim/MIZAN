'use client';
import {motion,MotionConfig} from 'motion/react';
import {Building2,DraftingCompass,ArrowLeft} from 'lucide-react';
import {currencies,labels,bankTotal,type Company} from '../lib/data';
import Money from './money';
import type {Log} from './history';
export default function Home({data,logs,fmt,onSelect}:{data:Company[];logs:Log[];fmt:(n:number)=>string;onSelect:(i:number)=>void}){
 const sum=(c:Company,i:number)=>bankTotal(c,currencies[i])+c.cash[i];
 return <MotionConfig reducedMotion="user"><div className="welcome"><h1>أرصدة شركاتك</h1><p>اختر الشركة لعرض البنوك والخزنة · بيانات تجريبية</p></div>
 <div className="grid companies">{data.map((c,n)=>{const Icon=n?DraftingCompass:Building2;return <motion.button key={c.name} className={`corp corp${n}`} onClick={()=>onSelect(n)} initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{delay:n*.08}} whileHover={{y:-4}} whileTap={{scale:.99}}>
  <svg className="arch" viewBox="0 0 120 90" aria-hidden="true"><path d={n?'M5 88L40 30L75 88M45 88L80 14L115 88M63 88V62H97V88':'M10 88V40H42V88M42 88V8H80V88M80 88V28H110V88M52 22H70M52 36H70M52 50H70M20 54H32M90 42H100'}/></svg><span className="crest"><Icon size={28} strokeWidth={1.4}/></span><strong>{c.name}</strong>
  <span className="lead">السيولة بالجنيه المصري<b dir="ltr"><Money value={sum(c,0)} fmt={fmt}/><i>EGP</i></b></span>
  <span className="fx">{[1,2,3].map(i=><span key={i}>{currencies[i]}<b>{fmt(sum(c,i))}</b></span>)}</span>
  <span className="go"><span>آخر تحديث: {logs.find(l=>l.company===n)?.time??'بيانات تجريبية'}</span><span className="open">فتح <ArrowLeft size={16}/></span></span></motion.button>})}</div>
 <h2>إجمالي الشركتين حسب العملة</h2><div className="totals">{currencies.map((x,i)=><div key={x}><small>{labels[i]}</small><b dir="ltr">{fmt(data.reduce((s,c)=>s+sum(c,i),0))} <i>{x}</i></b></div>)}</div></MotionConfig>
}
