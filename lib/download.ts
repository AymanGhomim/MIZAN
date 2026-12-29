type Host={claude?:{use:(n:string)=>Promise<{save:(f:{filename:string;data:Blob})=>Promise<unknown>}|null>}};
export const hosted=()=>typeof window!=='undefined'&&'claude' in window;
export async function download(filename:string,data:Blob){
 const host=(window as unknown as Host).claude;
 if(host){const d=await host.use('downloads');if(!d)throw new Error('unavailable');await d.save({filename,data});return}
 const url=URL.createObjectURL(data),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
