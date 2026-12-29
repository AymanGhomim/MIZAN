'use client';
import {useState,lazy,type ReactNode} from 'react';
import {motion,MotionConfig} from 'motion/react';
import {Building2,DraftingCompass,ChevronRight,Vault,Landmark,FileText,Pencil,Clock} from 'lucide-react';
import {currencies,labels,bankTotal,type Company} from '../lib/data';
import Visible from './visible';
import Money from './money';
const Trend=lazy(()=>import('./trend'));
import type {Log} from './history';
type P={data:Company[];page:number;logs:Log[];hide:boolean;fmt:(n:number)=>string;accounts:ReactNode;onSelect:(i:number)=>void;onCash:(i:number)=>void;onTreasury:()=>void;onReport:()=>void};
export default function CompanyView({data,page,logs,hide,fmt,accounts,onSelect,onCash,onTreasury,onReport}:P){
 const [k,setK]=useState(0),c=data[page],cur=currencies[k],mine=logs.filter(l=>l.company===page),Icon=page?DraftingCompass:Building2;
 return <MotionConfig reducedMotion="user"><motion.div className="co" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.25}}>
 <div className="crumbs"><button className="plain ib" onClick={()=>onSelect(-1)}><ChevronRight size={16}/>الرئيسية</button><div className="switch">{data.map((x,i)=><button key={i} aria-pressed={i===page} onClick={()=>onSelect(i)}>{i?'أكنان':'التطوير العقاري'}</button>)}</div></div>
 <header className="cohead"><span className="crest"><Icon size={22} strokeWidth={1.4}/></span><div><h1>{c.name}</h1><small><Clock size={12}/> آخر تحديث: {mine[0]?.time??'بيانات تجريبية'}</small></div></header>
 <div className="sum">{currencies.map((x,i)=><button key={x} aria-pressed={i===k} onClick={()=>setK(i)}><small>{labels[i]}</small><b dir="ltr"><Money value={bankTotal(c,x)+c.cash[i]} fmt={fmt}/></b><i>{x}</i></button>)}</div>
 <div className="split"><div><Landmark size={18}/><small>في البنوك · {cur}</small><b>{fmt(bankTotal(c,cur))}</b></div><div><Vault size={18}/><small>نقدًا بالخزنة · {cur}</small><b>{fmt(c.cash[k])}</b></div></div>
 <div className="quick"><button className="ib" disabled={hide} onClick={()=>onCash(k)}><Pencil size={16}/>تعديل الخزنة</button><button className="ib" onClick={onTreasury}><Vault size={16}/>صفحة الخزنة</button><button className="ib" onClick={onReport}><FileText size={16}/>التقرير</button></div>
 <div className="cols">{accounts}<div><Visible><Trend company={c} logs={mine} cur={cur} hide={hide}/></Visible>
 <section><h2>توزيع السيولة · {cur}</h2><div className="card">{[...c.banks.filter(b=>b.cur===cur&&!b.archived).map(b=>({n:b.name,v:b.v})),{n:'الخزنة',v:c.cash[k]}].map((r,i)=>{const share=Math.round(100*Math.max(r.v,0)/(bankTotal(c,cur)+c.cash[k]||1));return <div className="dist" key={i}><div className="row"><span>{r.n}</span><b>{hide?'••••':`${share}%`}</b></div><progress max={100} value={hide?0:share}/></div>})}</div></section><section><h2>آخر الحركات</h2><ol className="card line-time">{mine.slice(0,4).map((l,i)=><li key={i}><span><b>{l.name}</b><small>{l.time}</small></span><b dir="ltr">{fmt(l.next)} {l.cur}</b></li>)}{!mine.length&&<li>لا توجد تحديثات مسجلة بعد.</li>}</ol></section></div></div>
 </motion.div></MotionConfig>
}
