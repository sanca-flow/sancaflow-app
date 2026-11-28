import {useCallback,useState} from 'react';
import {AppState,Switch,View} from 'react-native';
import {useFocusEffect} from 'expo-router';

import {Button,Frame,Header,Txt,s} from '../components/ui';
import {useApp} from '../context/AppContext';
import {authorizeLocation,useLocationPermission} from '../hooks/use-location-permission';
import {authorizeNotifications,getNotificationPermission,type NotificationPermission} from '../data/notification-permission';
import {useSubmit} from '../hooks/use-submit';
import {colors as c,fonts as f} from '../theme';

export function PermissionsScreen(){
 const app=useApp();
 const location=useLocationPermission();
 const [localGrant,setLocalGrant]=useState(false);
 const [notifications,setNotifications]=useState<NotificationPermission>();
 const {submit,pending,error}=useSubmit();
 useFocusEffect(useCallback(()=>{
  let active=true;
  function refresh(){
   getNotificationPermission().then(value=>{if(active)setNotifications(value);},
    ()=>{if(active)setNotifications('unavailable');});
  }
  refresh();
  const state=AppState.addEventListener('change',value=>{if(value==='active'){setLocalGrant(false);refresh();}});
  return ()=>{active=false;state.remove();};
 },[]));

 const locationAllowed=location.granted||localGrant;
 return <Frame contentStyle={{gap:16}}>
  <Header title="Permissões"/>
  <View style={[s.panel,{gap:10}]}>
   <Txt heading style={{fontSize:18}}>Localização</Txt>
   <Txt style={s.muted}>Mostra sua posição no mapa e permite ordenar as atividades por distância.</Txt>
   {locationAllowed?<Txt style={{fontFamily:f.semibold}}>Localização autorizada</Txt>:
    <Button title="Permitir localização" disabled={pending} onPress={()=>submit(async()=>{
     if(await authorizeLocation())setLocalGrant(true);
    })}/>}
  </View>
  <View style={[s.panel,{gap:10}]}>
   <Txt heading style={{fontSize:18}}>Notificações</Txt>
   <Txt style={s.muted}>Controle se deseja receber lembretes de atividades.</Txt>
   {notifications==='allowed'?<View style={[s.row,{justifyContent:'space-between'}]}>
    <Txt>Lembretes de atividades</Txt>
    <Switch accessibilityLabel="Lembretes de atividades" value={app.user?.notificationsEnabled??false}
     disabled={pending} trackColor={{true:c.orange}} onValueChange={notificationsEnabled=>submit(()=>app.updateProfile({notificationsEnabled}))}/>
   </View>:notifications==='unavailable'?<Txt style={s.muted}>Notificações indisponíveis neste ambiente.</Txt>:
    <Button title="Permitir notificações" tone="outline" disabled={pending||!notifications} onPress={()=>submit(async()=>{
     if(await authorizeNotifications()){
      setNotifications('allowed');
      await app.updateProfile({notificationsEnabled:true});
     }else setNotifications(await getNotificationPermission());
    })}/>}
  </View>
  {error!==''&&<Txt accessibilityLiveRegion="polite">{error}</Txt>}
 </Frame>;
}
