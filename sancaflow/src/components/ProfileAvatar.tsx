import {useEffect,useState} from 'react';
import {Platform} from 'react-native';
import {Image} from 'expo-image';
import {useApp} from '../context/AppContext';
import {mediaUrl} from '../data/api';

const placeholder=require('../../assets/images/figma/avatar.png');

export function ProfileAvatar({size=40,uri}:{size?:number;uri?:string|null}){
 const {sessionToken,user}=useApp();
 const protectedPhoto=!!uri&&uri.startsWith('/users/me/avatar?');
 const [preview,setPreview]=useState<{key:string;url:string}>();
 const [failedSource,setFailedSource]=useState<string>();
 const key=protectedPhoto&&sessionToken?uri+'|'+sessionToken:undefined;

 useEffect(()=>{
  if(Platform.OS!=='web'||!key||!uri||!sessionToken)return;
  const request=new AbortController();
  let objectUrl:string|undefined;
  async function load(){
   try{
    if(!uri||!sessionToken||!key)return;
    const result=await fetch(mediaUrl(uri),{headers:{Authorization:'Bearer '+sessionToken},signal:request.signal});
    if(!result.ok)throw new Error('Avatar unavailable');
    const blob=await result.blob();
    if(!request.signal.aborted){objectUrl=URL.createObjectURL(blob);setPreview({key,url:objectUrl});}
   }catch{if(!request.signal.aborted)setFailedSource(key);}
  }
  void load();
  return ()=>{request.abort();if(objectUrl)URL.revokeObjectURL(objectUrl);};
 },[key,uri,sessionToken]);

 const sourceKey=key??uri;
 const source=uri&&sourceKey!==failedSource
  ?protectedPhoto?(Platform.OS==='web'?(preview?.key===key&&preview?{uri:preview.url}:placeholder)
    :sessionToken?{uri:mediaUrl(uri),cacheKey:uri+'#'+user?.id,headers:{Authorization:'Bearer '+sessionToken}}:placeholder)
   :{uri}
  :placeholder;
 return <Image source={source} contentFit="cover" contentPosition="center" cachePolicy="memory"
  onError={()=>{if(typeof source!=='number')setFailedSource(sourceKey??undefined);}}
  style={{width:size,height:size,borderRadius:size/2,backgroundColor:'#E8E8E8'}}/>;
}
