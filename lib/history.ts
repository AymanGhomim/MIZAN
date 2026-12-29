import {bankTotal,type Company,type Currency,currencies} from './data';
import type {Log} from '../components/history';
/** Walks back from current balances using recorded updates of active accounts. */
export function trend(c:Company,logs:Log[],cur:Currency){
 let banks=bankTotal(c,cur),cash=c.cash[currencies.indexOf(cur)];
 const rows:{at:number;banks:number;cash:number;total:number}[]=[],push=(at:number)=>rows.unshift({at,banks,cash,total:banks+cash});
 const mine=logs.filter(l=>l.cur===cur&&l.at&&l.key&&!(l.key.startsWith('bank:')&&c.banks[Number(l.key.slice(5))]?.archived));
 for(const l of mine){push(l.at!);const d=l.next-(l.old??0);if(l.key!.startsWith('cash:'))cash-=d;else banks-=d}
 if(mine.length)push(mine[mine.length-1].at!-1);
 return rows;
}
