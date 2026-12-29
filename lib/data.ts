export type Currency = "EGP"|"USD"|"SAR"|"EUR";
export type Bank = {name:string;num:string;cur:Currency;v:number;archived?:boolean;updated?:number};
export type Company = {name:string;banks:Bank[];cash:number[]};
export const currencies: Currency[] = ["EGP","USD","SAR","EUR"];
export const labels=["الجنيه المصري","الدولار الأمريكي","الريال السعودي","اليورو"];
export const seed: Company[] = [{name:'شركة التطوير العقاري',banks:[{name:'البنك الأهلي المصري',num:'1042',cur:'EGP',v:3500000},{name:'بنك مصر',num:'2086',cur:'EGP',v:2750000},{name:'البنك التجاري الدولي',num:'7391',cur:'EGP',v:1500000}],cash:[500000,25000,40000,15000]},{name:'أكنان للمشروعات المتكاملة',banks:[{name:'بنك مصر',num:'5602',cur:'EGP',v:1850000},{name:'بنك القاهرة',num:'3021',cur:'EGP',v:920000},{name:'البنك الأهلي المصري',num:'8405',cur:'USD',v:32000}],cash:[320000,18000,24000,9500]}];
export const bankTotal=(c:Company,cur:Currency)=>c.banks.filter(b=>b.cur===cur&&!b.archived).reduce((s,b)=>s+b.v,0);
