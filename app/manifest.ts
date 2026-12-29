import type {MetadataRoute} from 'next';
export default function manifest():MetadataRoute.Manifest{return{name:'ميزان',short_name:'ميزان',lang:'ar',dir:'rtl',start_url:'/',display:'standalone',background_color:'#F8F6F1',theme_color:'#102C38',icons:[192,512].map(n=>({src:`/icon-${n}.png`,sizes:`${n}x${n}`,type:'image/png'}))}}
