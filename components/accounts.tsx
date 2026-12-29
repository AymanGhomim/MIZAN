'use client';
import {useState} from 'react';
import {Landmark,Pencil,Wallet,Archive,ArchiveRestore,Plus} from 'lucide-react';
import {currencies,type Bank} from '../lib/data';
import {account} from '../lib/validation';
type Props={history:(i:number)=>React.ReactNode;banks:Bank[];hide:boolean;fmt:(n:number)=>string;onAdd:()=>void;onBalance:(i:number)=>void;onChange:(i:number,patch:Partial<Bank>,msg:string)=>void};
export default function Accounts({history,banks,hide,fmt,onAdd,onBalance,onChange}:Props){
 const [q,setQ]=useState(''),[cur,setCur]=useState('ALL'),[sort,setSort]=useState('name'),[old,setOld]=useState(false),[open,setOpen]=useState(-1),[sure,setSure]=useState(false),[err,setErr]=useState('');
 const rows=banks.map((b,i)=>({b,i})).filter(({b})=>!!b.archived===old&&(cur==='ALL'||b.cur===cur)&&`${b.name} ${b.num}`.includes(q.trim()))
  .sort((x,y)=>sort==='name'?x.b.name.localeCompare(y.b.name,'ar'):sort==='balance'?y.b.v-x.b.v:(y.b.updated??0)-(x.b.updated??0));
 return <section><div className="row"><h2>الحسابات البنكية</h2><button className="ib" disabled={hide} onClick={onAdd}><Plus size={16}/>إضافة</button></div>
 <input className="filter" placeholder="ابحث باسم البنك أو الرقم" aria-label="بحث" value={q} onChange={e=>setQ(e.target.value)}/>
 <div className="controls"><select aria-label="العملة" value={cur} onChange={e=>setCur(e.target.value)}><option value="ALL">كل العملات</option>{currencies.map(x=><option key={x}>{x}</option>)}</select>
 <select aria-label="الترتيب" value={sort} onChange={e=>setSort(e.target.value)}><option value="name">الاسم</option><option value="balance">الرصيد</option><option value="updated">آخر تحديث</option></select>
 <button onClick={()=>{setOld(!old);setOpen(-1)}}>{old?'النشطة':'المؤرشفة'}</button></div>
 <div className="card">{rows.map(({b,i})=><div className="bank" key={i}>
  <div className="row"><div className="bankicon"><Landmark size={18}/></div><button className="plain name" aria-expanded={open===i} onClick={()=>{setOpen(open===i?-1:i);setSure(false);setErr('')}}><b>{b.name}</b><small>حساب •••• {b.num}</small><small>{b.updated?`حُدّث ${new Date(b.updated).toLocaleDateString('ar-EG')}`:'رصيد تجريبي'}</small></button><div className="money">{fmt(b.v)}<small className="cur">{b.cur}</small></div></div>
  {open===i&&<form onSubmit={e=>{e.preventDefault();const r=account.safeParse(Object.fromEntries(new FormData(e.currentTarget)));if(!r.success){setErr('اسم البنك مطلوب، والرقم ٤ أرقام');return}onChange(i,r.data,'تم تعديل الحساب');setOpen(-1)}}>
   <small>{b.archived?'مؤرشف':'نشط'} · آخر تحديث: {b.updated?new Date(b.updated).toLocaleString('ar-EG'):'بيانات تجريبية'}</small>
   {!hide&&<><label>اسم البنك<input name="name" defaultValue={b.name}/></label><label>آخر أربعة أرقام<input name="num" inputMode="numeric" defaultValue={b.num}/></label>{err&&<p role="alert">{err}</p>}
   <div className="actions"><button className="primary ib"><Pencil size={15}/>حفظ</button>{!b.archived&&<button type="button" className="ib" onClick={()=>onBalance(i)}><Wallet size={15}/>الرصيد</button>}
   <button type="button" className="ib" onClick={()=>{if(!b.archived&&!sure){setSure(true);return}onChange(i,{archived:!b.archived},b.archived?'تم استرجاع الحساب':'تمت الأرشفة');setOpen(-1);setSure(false)}}>{b.archived?<><ArchiveRestore size={15}/>استرجاع</>:<><Archive size={15}/>{sure?'تأكيد':'أرشفة'}</>}</button></div></>}
  </form>}{open===i&&<><b>سجل الأرصدة</b>{history(i)}</>}</div>)}{!rows.length&&<p>لا توجد حسابات مطابقة.</p>}</div></section>
}
