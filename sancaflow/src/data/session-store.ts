const key='sancaflow.session-token';
export async function readToken(){
 return typeof localStorage==='undefined'?null:localStorage.getItem(key);
}
export async function writeToken(value?:string){
 if(typeof localStorage==='undefined')return;
 if(value===undefined)localStorage.removeItem(key);
 else localStorage.setItem(key,value);
}
