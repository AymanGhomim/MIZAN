'use client';
import {useEffect,useRef,useState,Suspense,type ReactNode} from 'react';
const skeleton=<div className="skeleton" role="status"><span>جارٍ تحميل الرسم…</span></div>;
/** Mounts heavy content shortly before it scrolls into view. */
export default function Visible({children}:{children:ReactNode}){
 const ref=useRef<HTMLDivElement>(null),[on,setOn]=useState(false);
 useEffect(()=>{const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){setOn(true);o.disconnect()}},{rootMargin:'300px'});o.observe(ref.current!);return()=>o.disconnect()},[]);
 return <div ref={ref}>{on?<Suspense fallback={skeleton}>{children}</Suspense>:skeleton}</div>
}
