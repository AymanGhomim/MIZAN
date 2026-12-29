'use client';
import {useState} from 'react';
export type Log={company:number;name:string;old:number|null;next:number;cur:string;time:string;note?:string;at?:number;key?:string};
export default function History({logs,fmt}:{logs:Log[];fmt:(n:number)=>string}){
 const [from,setFrom]=useState(''),[to,setTo]=useState('');
 const rows=logs.filter(l=>{const day=l.at?new Date(l.at).toLocaleDateString('en-CA'):'';return(!from||day>=from)&&(!to||(!!day&&day<=to))});
 return <div className="hist"><div className="controls"><label>من<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>إلى<input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label></div>
 {rows.map((l,i)=><div className="entry" key={i}><div className="row"><b>{l.name}</b><small>{l.time}</small></div><div className="row"><span>السابق: {l.old===null?'—':fmt(l.old)}</span><span>الجديد: <b>{fmt(l.next)}</b> {l.cur}</span></div><small>الفرق: <bdi dir="ltr">{l.old===null?'—':fmt(0).includes('•')?'••••':(l.next>l.old?'+':'')+fmt(l.next-l.old)}</bdi>{l.note&&` · ${l.note}`}</small></div>)}
 {!rows.length&&<p>لا توجد تحديثات في هذه الفترة.</p>}</div>
}
