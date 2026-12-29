'use client';
import {useId,useState} from 'react';
import {AreaChart,Area,CartesianGrid,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts';
import {ArrowDownRight,ArrowUpRight,EyeOff,Info} from 'lucide-react';
import type {Company,Currency} from '../lib/data';
import {bankTotal,currencies} from '../lib/data';
import {trend} from '../lib/history';
import type {Log} from './history';
import styles from './financial-charts.module.css';

const series = [
 {key:'total',label:'الإجمالي',color:'var(--trend-total)'},
 {key:'banks',label:'البنوك',color:'var(--trend-banks)'},
 {key:'cash',label:'الخزنة',color:'var(--trend-cash)'},
] as const;
type Series = typeof series[number]['key'];
const format = (n:number) => n.toLocaleString('en-US',{maximumFractionDigits:2});
const compact = new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:2});

export default function Trend({company,logs,cur,hide}:{company:Company;logs:Log[];cur:Currency;hide:boolean}){
 const [range,setRange]=useState({days:0,since:0});
 const [selected,setSelected]=useState<Series>('total');
 const gradient=useId();
 const active=series.find(s=>s.key===selected)!;
 const real=trend(company,logs,cur);
 const banks=bankTotal(company,cur),cash=company.cash[currencies.indexOf(cur)];
 const current={banks,cash,total:banks+cash};
 const rows=real.length
  ?real.filter(r=>!range.days||r.at>=range.since).map(r=>({...r,label:r.at===real[0].at?'البداية':new Date(r.at).toLocaleDateString('ar-EG',{day:'numeric',month:'short'}),detail:new Date(r.at).toLocaleString('ar-EG',{dateStyle:'medium',timeStyle:'short'})}))
  :[.9,.93,.92,.97,1].map((f,i)=>({label:`فترة ${i+1}`,detail:`الفترة ${i+1} · بيانات توضيحية`,banks:Math.round(current.banks*f),cash:Math.round(current.cash*f),total:Math.round(current.total*f)}));
 const first=rows[0]?.[selected],latest=rows.at(-1)?.[selected];
 const change=first!==undefined&&latest!==undefined?latest-first:0;
 const values=rows.map(r=>r[selected]);
 const min=values.length?Math.min(...values):0,max=values.length?Math.max(...values):0;
 const pad=Math.max((max-min)*.18,Math.max(Math.abs(max),Math.abs(min))*.035,1);
 const low=min>=0?Math.max(0,min-pad):min-pad;
 const high=max<0?Math.min(0,max+pad):max+pad;
 const rough=(high-low)/3||1,power=10**Math.floor(Math.log10(rough));
 const step=([1,2,2.5,5,10].find(n=>n*power>=rough)??10)*power;
 const start=Math.floor(low/step)*step,end=Math.ceil(high/step)*step;
 const ticks=Array.from({length:Math.round((end-start)/step)+1},(_,i)=>Number((start+i*step).toPrecision(12)));
 const domain:[number,number]=[start,end];
 return <section className={styles.section}>
  <h2>تطور الأرصدة</h2>
  <div className={`card ${styles.card}`}>
   {hide?<div className={styles.hidden}><EyeOff size={21}/><p>الرسم مخفي في وضع الخصوصية.</p></div>:<>
    <div className={styles.top}>
     <div className={styles.meta}><span className={styles.currency}>{cur}</span>{real.length?<span>سجل التحديثات</span>:<span className={styles.demo}><Info size={13}/>بيانات توضيحية غير حقيقية</span>}</div>
     {real.length>0&&<select className={styles.range} aria-label="الفترة" value={range.days} onChange={e=>{const d=Number(e.target.value);setRange({days:d,since:d?Date.now()-d*864e5:0})}}><option value={0}>كل السجل</option><option value={7}>٧ أيام</option><option value={30}>٣٠ يوم</option></select>}
    </div>
    <div className={styles.series} role="group" aria-label="نوع الرصيد">
     {series.map(s=><button key={s.key} type="button" aria-pressed={selected===s.key} onClick={()=>setSelected(s.key)}><span className={styles.dot} style={{background:s.color}}/>{s.label}</button>)}
    </div>
    {latest!==undefined?<><div className={styles.summary}>
     <div><small>آخر رصيد في الفترة</small><div className={styles.amount} dir="ltr">{format(latest)} <span>{cur}</span></div></div>
     {rows.length>1&&<div className={styles.delta}><span className={change>0?styles.positive:change<0?styles.negative:styles.neutral} dir="ltr">{change>0?<ArrowUpRight size={14}/>:change<0?<ArrowDownRight size={14}/>:null}{change>0?'+':''}{format(change)}</span><small>التغيّر خلال الفترة</small></div>}
    </div>
    <div className={styles.plot} dir="ltr">
     <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={rows} margin={{top:12,right:9,bottom:4,left:0}} accessibilityLayer>
       <defs><linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={active.color} stopOpacity={.22}/><stop offset="100%" stopColor={active.color} stopOpacity={.025}/></linearGradient></defs>
       <CartesianGrid vertical={false} stroke="var(--trend-grid)" strokeDasharray="4 5"/>
       <XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={11} minTickGap={22} tick={{fill:'var(--trend-muted)',fontSize:11}}/>
       <YAxis width={46} domain={domain} ticks={ticks} axisLine={false} tickLine={false} tickMargin={8} tick={{fill:'var(--trend-muted)',fontSize:11}} tickFormatter={v=>compact.format(v)}/>
       <Tooltip cursor={{stroke:'var(--trend-muted)',strokeDasharray:'3 4',strokeWidth:1}} contentStyle={{background:'var(--trend-surface)',border:'1px solid var(--trend-grid)',borderRadius:12,boxShadow:'0 8px 24px #102c381a',fontSize:12,color:'var(--trend-text)',textAlign:'right',direction:'rtl'}} labelStyle={{color:'var(--trend-muted)',fontSize:11}} itemStyle={{color:'var(--trend-text)',fontWeight:700}} formatter={v=>[`${format(Number(v))} ${cur}`,active.label]} labelFormatter={(_,payload)=>payload[0]?.payload?.detail??''} isAnimationActive={false}/>
       <Area type="monotone" name={active.label} dataKey={selected} stroke={active.color} strokeWidth={2.6} fill={`url(#${gradient})`} baseValue={domain[0]} dot={{r:3,fill:'var(--trend-surface)',stroke:active.color,strokeWidth:1.8}} activeDot={{r:5,fill:active.color,stroke:'var(--trend-surface)',strokeWidth:2}} isAnimationActive={false}/>
      </AreaChart>
     </ResponsiveContainer>
    </div></>:<p className={styles.empty}>لا توجد تحديثات في هذه الفترة. اختر فترة أخرى.</p>}
   </>}
  </div>
 </section>
}
