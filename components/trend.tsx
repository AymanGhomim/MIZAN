'use client';
import {useState} from 'react';
import {LineChart,Line,XAxis,YAxis,Tooltip,Legend,ResponsiveContainer} from 'recharts';
import type {Company,Currency} from '../lib/data';
import {trend} from '../lib/history';
import type {Log} from './history';
export default function Trend({company,logs,cur,hide}:{company:Company;logs:Log[];cur:Currency;hide:boolean}){
 const [range,setRange]=useState({days:0,since:0}),days=range.days,real=trend(company,logs,cur),now=real.at(-1)??trend(company,[{company:0,name:'',cur,old:0,next:0,time:'',at:1,key:`cash:${cur}`}],cur)[1];
 const rows=real.length?real.filter(r=>!days||r.at>=range.since).map((r,i)=>({...r,label:i||days?new Date(r.at).toLocaleDateString('ar-EG',{day:'numeric',month:'short'}):'البداية'})):[.9,.93,.92,.97,1].map((f,i)=>({label:`فترة ${i+1}`,banks:Math.round(now.banks*f),cash:Math.round(now.cash*f),total:Math.round(now.total*f)}));
 return <section><div className="row"><h2>تطور الأرصدة</h2>{real.length?<select className="chartcur" aria-label="الفترة" value={days} onChange={e=>{const d=Number(e.target.value);setRange({days:d,since:d?Date.now()-d*864e5:0})}}><option value={0}>كل السجل</option><option value={7}>٧ أيام</option><option value={30}>٣٠ يوم</option></select>:<span className="pill">بيانات توضيحية غير حقيقية</span>}</div>
 <div className="card trend" dir="ltr">{hide?<p dir="rtl">الرسم مخفي في وضع الخصوصية.</p>:<ResponsiveContainer width="100%" height={200}><LineChart data={rows}><XAxis dataKey="label" tick={{fill:'currentColor',fontSize:11}}/><YAxis width={44} tick={{fill:'currentColor',fontSize:11}} tickFormatter={v=>Intl.NumberFormat('en',{notation:'compact'}).format(v)}/><Tooltip formatter={v=>`${Number(v).toLocaleString('en-US')} ${cur}`} contentStyle={{color:'#102C38'}}/><Legend/><Line dataKey="total" name="الإجمالي" stroke="#B89A64" strokeWidth={3}/><Line dataKey="banks" name="البنوك" stroke="#4E969B"/><Line dataKey="cash" name="الخزنة" stroke="#8A8F98" strokeDasharray="4 3"/></LineChart></ResponsiveContainer>}</div></section>
}
