import React, {useEffect,useRef,useState} from 'react';
import {Platform,StyleSheet,View} from 'react-native';
import Constants from 'expo-constants';
import {Txt} from './ui';
import MapView,{Marker,PROVIDER_GOOGLE} from 'react-native-maps';
import {CategoryIcon} from './ui';
import {hasCoordinates,placeKey,type Coordinates} from '../data/coordinates';
import {type Activity} from '../data/mock';

const googleMapStyle = [
 {featureType:'poi',stylers:[{visibility:'off'}]},
 {featureType:'transit',stylers:[{visibility:'off'}]},
 {elementType:'labels',stylers:[{visibility:'off'}]},
];

export type MapProps={
 items:Activity[];
 selectedId?:string;
 onSelect?:(id:string)=>void;
 preview?:boolean;
 location?:{coordinates:Coordinates};
};

export default function NativeMap(props:MapProps){
 const hasAndroidKey=Constants.expoConfig?.extra?.androidGoogleMapsEnabled===true;
 if(Platform.OS==='android'&&!hasAndroidKey&&Constants.executionEnvironment!=='storeClient'){
  return <View style={[StyleSheet.absoluteFill,{backgroundColor:'#E8EDE7',alignItems:'center',justifyContent:'center'}]}>
   {!props.preview&&<Txt>O mapa está indisponível nesta versão.</Txt>}
  </View>;
 }
 return <GoogleOrAppleMap {...props}/>;
}

function GoogleOrAppleMap({items,selectedId,onSelect,preview=false,location}:MapProps){
 const map=useRef<MapView>(null);
 const [ready,setReady]=useState(false);
 useEffect(()=>{
  if(ready&&location)map.current?.animateCamera({center:location.coordinates},{duration:400});
 },[ready,location]);

 const markers=new Map<string,Activity & Coordinates>();
 for(const item of items){
  if(!hasCoordinates(item))continue;
  const key=placeKey(item);
  if(!markers.has(key)||item.id===selectedId)markers.set(key,item);
 }
 return (
  <MapView ref={map} style={StyleSheet.absoluteFill}
   provider={Platform.OS==='android'?PROVIDER_GOOGLE:undefined}
   customMapStyle={Platform.OS==='android'?googleMapStyle:undefined}
   showsBuildings={false} showsTraffic={false} showsIndoors={false}
   initialRegion={{latitude:-23.623,longitude:-46.571,latitudeDelta:.034,longitudeDelta:.027}}
   onMapReady={()=>setReady(true)} showsPointsOfInterests={false} showsCompass={!preview}
   showsMyLocationButton={false} moveOnMarkerPress={false} toolbarEnabled={false}
   scrollEnabled={!preview} zoomEnabled={!preview} rotateEnabled={!preview}
   accessibilityLabel="Mapa de atividades em São Caetano do Sul">
   {[...markers].map(([key,item])=>(
    <Marker key={key} identifier={key} coordinate={{latitude:item.latitude,longitude:item.longitude}}
     title={item.title} description={item.address} onPress={()=>onSelect?.(item.id)}>
     <View style={{padding:4,borderRadius:30,backgroundColor:selectedId===item.id?'#425FF7':'#FFF'}}>
      <CategoryIcon id={item.category} size={32}/>
     </View>
    </Marker>
   ))}
   {location&&<Marker coordinate={location.coordinates} title="Minha localização" pinColor="blue"/>}
  </MapView>
 );
}
