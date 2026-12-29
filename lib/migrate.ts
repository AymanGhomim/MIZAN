import {currencies,labels,type Company} from './data';
import type {Log} from '../components/history';
/** Links old records only when certain: exact treasury name, or a unique bank whose balance equals its newest record. */
export function migrate(data:Company[],logs:Log[]):Log[]{
 return logs.map(l=>{
  if(l.key)return l;
  const i=currencies.findIndex(c=>c===l.cur);
  if(l.name==='خزنة '+labels[i])return{...l,key:`cash:${l.cur}`};
  const banks=data[l.company]?.banks??[],hits=banks.flatMap((b,n)=>b.name===l.name&&b.cur===l.cur?[n]:[]);
  const newest=logs.find(x=>x.company===l.company&&x.name===l.name&&x.cur===l.cur);
  return hits.length===1&&newest&&banks[hits[0]].v===newest.next?{...l,key:`bank:${hits[0]}`}:l;
 });
}
