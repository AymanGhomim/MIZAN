'use client';
import {useState} from 'react';
import {BarChart,Bar,XAxis,YAxis,Tooltip,Legend,ResponsiveContainer} from 'recharts';
import {currencies,bankTotal,type Company} from '../lib/data';
export default function Compare({data,hide}:{data:Company[];hide:boolean}){
 const [i,setI]=useState(0);
 const rows=data.map((c,n)=>({name:n?'أكنان':'التطوير',bank:bankTotal(c,currencies[i]),cash:c.cash[i]}));
 return <section className="compare"><div className="row"><h2>مقارنة الشركتين</h2><select className="chartcur" aria-label="عملة المقارنة" value={i} onChange={e=>setI(Number(e.target.value))}>{currencies.map((x,n)=><option key={x} value={n}>{x}</option>)}</select></div>
 <div className="card" dir="ltr">{hide?<p dir="rtl">الرسم مخفي في وضع الخصوصية.</p>:<ResponsiveContainer width="100%" height={220}><BarChart data={rows}><XAxis dataKey="name" tick={{fill:'currentColor'}}/><YAxis width={45} tick={{fill:'currentColor',fontSize:11}} tickFormatter={v=>Intl.NumberFormat('en',{notation:'compact'}).format(v)}/><Tooltip formatter={v=>Number(v).toLocaleString('en-US')} contentStyle={{color:'#102C38'}}/><Legend/><Bar dataKey="bank" name="البنوك" fill="#3F7C82"/><Bar dataKey="cash" name="الخزنة" fill="#B89A64"/></BarChart></ResponsiveContainer>}</div></section>
}
