import React,{useEffect,useState} from 'react';
import {View} from 'react-native';
import {Stack,usePathname,useRouter} from 'expo-router';
import {StatusBar} from 'expo-status-bar';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {useFonts,Inter_300Light,Inter_400Regular,Inter_500Medium,Inter_600SemiBold,Inter_700Bold} from '@expo-google-fonts/inter';
import {PlusJakartaSans_400Regular,PlusJakartaSans_600SemiBold} from '@expo-google-fonts/plus-jakarta-sans';
import {StartupScreen} from '../components/StartupScreen';
import {Button,Txt} from '../components/ui';
import {AppProvider,useApp} from '../context/AppContext';
const guestRoutes=new Set(['/','/login','/institution/login','/register','/register-institution','/forgot-password']);
const entryRoutes=new Set(['/','/login','/institution/login']);

function SessionStack({starting}:{starting:boolean}){
 const {role,restoring,restoreError,retryRestore,signOut}=useApp();
 const pathname=usePathname();
 const router=useRouter();
 const [entering,setEntering]=useState(true);
 const resolving=starting||restoring;
 const home=role==='institution'?'/institution/home':'/home';
 let redirect:typeof home|'/'|undefined;
 if(!resolving&&!restoreError){
  if(role&&entryRoutes.has(pathname))redirect=home;
  else if(role==='participant'&&pathname.startsWith('/institution/'))redirect='/home';
  else if(!role&&(!guestRoutes.has(pathname)||(entering&&pathname!=='/'&&pathname!=='/forgot-password')))redirect='/';
 }

 useEffect(()=>{
  if(resolving||restoreError)return;
  if(redirect)router.replace(redirect);
  else if(entering)setEntering(false);
 },[redirect,resolving,restoreError,router,entering]);

 return <>
  <Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:'white'},animation:'slide_from_right'}}/>
  {(resolving||entering||Boolean(redirect))&&!restoreError&&<StartupScreen overlay/>}
  {restoreError!==''&&<View style={{position:'absolute',top:0,bottom:0,left:0,right:0,backgroundColor:'white',justifyContent:'center',alignItems:'center',padding:24,gap:14}}>
   <Txt style={{textAlign:'center'}}>{restoreError}</Txt>
   <Button title="Tentar novamente" onPress={retryRestore}/>
   <Button title="Voltar às boas-vindas" tone="text" onPress={()=>{signOut();router.replace('/');}}/>
  </View>}
 </>;
}

export default function RootLayout(){
 const [loaded,error]=useFonts({Inter_300Light,Inter_400Regular,Inter_500Medium,Inter_600SemiBold,Inter_700Bold,PlusJakartaSans_400Regular,PlusJakartaSans_600SemiBold});
 const [firstPaint,setFirstPaint]=useState(false);
 useEffect(()=>{const timer=setTimeout(()=>setFirstPaint(true),320);return ()=>clearTimeout(timer);},[]);
 return <SafeAreaProvider><AppProvider><StatusBar style="dark"/>{loaded||error?<SessionStack starting={!firstPaint}/>:<StartupScreen/>}</AppProvider></SafeAreaProvider>;
}
