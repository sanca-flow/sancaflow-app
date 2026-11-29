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
const publicRoutes=new Set(['/','/login','/institution/login','/register','/register-institution','/forgot-password']);
function SessionStack({starting}:{starting:boolean}){
 const {role,unauthenticatedRoute,restoring,restoreError,retryRestore,signOut}=useApp();const pathname=usePathname();const router=useRouter();
 useEffect(()=>{
  if(starting||restoring||restoreError)return;
  if(role&&(pathname==='/'||pathname==='/login'||pathname==='/institution/login')){router.replace(role==='institution'?'/institution/home':'/home');return;}
  if(publicRoutes.has(pathname))return;
  if(!role)router.replace(unauthenticatedRoute);
  else if(pathname.startsWith('/institution/')&&role!=='institution')router.replace('/home');
 },[pathname,role,unauthenticatedRoute,router,starting,restoring,restoreError]);
 return <>
  <Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:'white'},animation:'slide_from_right'}}/>
  {(starting||restoring||(role&&(pathname==='/'||pathname==='/login'||pathname==='/institution/login')))&&restoreError===''&&<StartupScreen overlay/>}
  {restoreError!==''&&<View style={{position:'absolute',top:0,bottom:0,left:0,right:0,backgroundColor:'white',justifyContent:'center',alignItems:'center',padding:24,gap:14}}>
   <><Txt style={{textAlign:'center'}}>{restoreError}</Txt><Button title="Tentar novamente" onPress={retryRestore}/><Button title="Entrar com outra conta" tone="text" onPress={()=>{signOut('/login');router.replace('/login');}}/></>
  </View>}
 </>;
}
export default function RootLayout(){
 const [loaded,error]=useFonts({Inter_300Light,Inter_400Regular,Inter_500Medium,Inter_600SemiBold,Inter_700Bold,PlusJakartaSans_400Regular,PlusJakartaSans_600SemiBold});
 const [firstPaint,setFirstPaint]=useState(false);
 useEffect(()=>{const timer=setTimeout(()=>setFirstPaint(true),320);return ()=>clearTimeout(timer);},[]);
 return <SafeAreaProvider><AppProvider><StatusBar style="dark"/>{loaded||error?<SessionStack starting={!firstPaint}/>:<StartupScreen/>}</AppProvider></SafeAreaProvider>;
}
