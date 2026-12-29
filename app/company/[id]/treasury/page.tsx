import {notFound} from 'next/navigation';
import Dashboard from '../../../../components/dashboard';
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 if(id!=='1'&&id!=='2')notFound();
 return <Dashboard key={id} treasury company={Number(id)-1}/>
}
