'use client';
import {useEffect,useRef,useState} from 'react';
import {animate,useReducedMotion} from 'motion/react';
/** Counts between values and always settles on the exact value. */
export default function Money({value,fmt}:{value:number;fmt:(n:number)=>string}){
 const reduce=useReducedMotion(),from=useRef(value),[shown,setShown]=useState(value);
 useEffect(()=>{const c=animate(from.current,value,{duration:reduce?0:.5,onUpdate:v=>{from.current=v;setShown(Math.round(v))},onComplete:()=>{from.current=value;setShown(value)}});return()=>c.stop()},[value,reduce]);
 return <>{fmt(shown)}</>
}
