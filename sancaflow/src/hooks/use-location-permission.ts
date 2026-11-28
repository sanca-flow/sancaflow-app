import {useCallback,useState} from 'react';
import {AppState,Linking,Platform} from 'react-native';
import {useFocusEffect} from 'expo-router';
import * as Location from 'expo-location';

export function useLocationPermission(){
 const [permission,setPermission]=useState<Location.LocationPermissionResponse|null>();
 useFocusEffect(useCallback(()=>{
  let active=true;
  function refresh(){
   Location.getForegroundPermissionsAsync().then(value=>{
    if(active)setPermission(value);
   },()=>{if(active)setPermission(null);});
  }
  refresh();
  const state=AppState.addEventListener('change',value=>{if(value==='active')refresh();});
  return ()=>{active=false;state.remove();};
 },[]));
 return {granted:permission?.granted??false,ready:permission!==undefined};
}

export async function authorizeLocation(){
 const result=await Location.requestForegroundPermissionsAsync();
 if(result.granted)return true;
 if(!result.canAskAgain&&Platform.OS!=='web')await Linking.openSettings();
 return false;
}
