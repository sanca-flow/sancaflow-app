import {Linking,Platform} from 'react-native';
import * as Notifications from 'expo-notifications';

function allowed(permission:Notifications.NotificationPermissionsStatus){
 return permission.granted||permission.ios?.status===Notifications.IosAuthorizationStatus.PROVISIONAL;
}

export async function getNotificationPermission(){
 const permission=await Notifications.getPermissionsAsync();
 return allowed(permission)?'allowed':permission.canAskAgain?'prompt':'denied';
}

export async function authorizeNotifications(){
 if(Platform.OS==='android'){
  await Notifications.setNotificationChannelAsync('activity-reminders',{
   name:'Lembretes de atividades',
   importance:Notifications.AndroidImportance.DEFAULT,
  });
 }
 const current=await Notifications.getPermissionsAsync();
 if(allowed(current))return true;
 if(!current.canAskAgain){await Linking.openSettings();return false;}
 return allowed(await Notifications.requestPermissionsAsync());
}
