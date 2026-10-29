import React from 'react';
import {View,StyleSheet} from 'react-native';
import MapView,{Marker} from 'react-native-maps';
import {CategoryIcon} from './ui';
import {type Activity} from '../data/mock';
export type MapProps={items:Activity[];selectedId?:string;onSelect?:(id:string)=>void;preview?:boolean};
export default function NativeMap({items,selectedId,onSelect,preview=false}:MapProps){
 return <MapView style={StyleSheet.absoluteFill} initialRegion={{latitude:-23.623,longitude:-46.571,latitudeDelta:.034,longitudeDelta:.027}} showsPointsOfInterests={false} showsCompass={!preview} toolbarEnabled={false} scrollEnabled={!preview} zoomEnabled={!preview} rotateEnabled={!preview} accessibilityLabel="Mapa de atividades em São Caetano do Sul">{items.map(item=><Marker key={item.id} identifier={item.id} coordinate={{latitude:item.latitude,longitude:item.longitude}} title={item.title} description={item.address} onPress={()=>onSelect?.(item.id)}><View style={{padding:4,borderRadius:30,backgroundColor:selectedId===item.id?'#425FF7':'#FFF'}}><CategoryIcon id={item.category} size={32}/></View></Marker>)}</MapView>;
}
