'use client';
import {Wallet} from 'lucide-react';
import {currencies,labels,type Company} from '../lib/data';
import History,{type Log} from './history';
export default function Treasury({company,logs,hide,fmt,onEdit}:{company:Company;logs:Log[];hide:boolean;fmt:(n:number)=>string;onEdit:(i:number)=>void}){
 return <><h1>خزينة {company.name}</h1><div className="grid companies">{currencies.map((cur,i)=>{const mine=logs.filter(l=>l.key===`cash:${cur}`);return <section className="card treasury" key={cur} data-cur={cur}><div className="row"><b>{labels[i]}</b><span className="pill">{cur}</span></div><div className="num">{fmt(company.cash[i])}</div><small>آخر تحديث: {mine[0]?.time??'بيانات تجريبية'}</small><button className="primary ib" disabled={hide} onClick={()=>onEdit(i)}><Wallet size={16}/>تحديث الرصيد</button><details><summary>سجل الأرصدة ({mine.length})</summary><History logs={mine} fmt={fmt}/></details></section>})}</div></>
}
