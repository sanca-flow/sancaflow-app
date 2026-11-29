import React, {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import type {LayerGroup,Map as LeafletMap} from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {hasCoordinates,placeKey,type Coordinates} from '../data/coordinates';
import type {Activity} from '../data/mock';
import {CategoryIcon} from './ui';
import type {MapProps} from './NativeMap';

const center:[number,number]=[-23.623,-46.571];
type MarkerHost={item:Activity;button:HTMLButtonElement};

export default function NativeMap({items,selectedId,onSelect,preview=false,location}:MapProps){
 const container=useRef<HTMLDivElement>(null);
 const [map,setMap]=useState<{instance:LeafletMap;leaflet:typeof import('leaflet')}>();
 const [hosts,setHosts]=useState<MarkerHost[]>([]);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
  const node=container.current;
  if(!node)return;
  let cancelled=false;
  let instance:LeafletMap|undefined;
  let resize:ResizeObserver|undefined;
  void import('leaflet').then(leaflet=>{
   if(cancelled)return;
   const current=leaflet.map(node,{zoomControl:false,dragging:!preview,scrollWheelZoom:!preview,
    doubleClickZoom:!preview,boxZoom:!preview,touchZoom:!preview,keyboard:!preview}).setView(center,14);
   instance=current;
   leaflet.tileLayer('https://basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}.png',{
    maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
   }).on('tileload',()=>setFailed(false)).on('tileerror',()=>setFailed(true)).addTo(current);
   if(!preview)leaflet.control.zoom({position:'bottomright'}).addTo(current);
   resize=new ResizeObserver(()=>current.invalidateSize({pan:false}));
   resize.observe(node);
   setMap({instance:current,leaflet});
  }).catch(()=>{if(!cancelled)setFailed(true);});
  return ()=>{cancelled=true;resize?.disconnect();instance?.remove();};
 },[preview]);

 useEffect(()=>{
  if(!map)return;
  const {instance,leaflet}=map;
  const coordinates=location?.coordinates;
  if(!coordinates)return;
  const position:[number,number]=[coordinates.latitude,coordinates.longitude];
  instance.panTo(position);
  const pin=leaflet.circleMarker(position,{radius:7,color:'white',weight:2,fillColor:'#425FF7',fillOpacity:1}).addTo(instance);
  return ()=>{pin.remove();};
 },[map,location]);

 useEffect(()=>{
  if(!map)return;
  const {instance,leaflet}=map;
  const places=new Map<string,Activity & Coordinates>();
  for(const item of items){
   if(!hasCoordinates(item))continue;
   const key=placeKey(item);
   if(!places.has(key)||item.id===selectedId)places.set(key,item);
  }
  const layer:LayerGroup=leaflet.layerGroup().addTo(instance);
  const nextHosts:MarkerHost[]=[];
  for(const item of places.values()){
   const button=document.createElement('button');
   button.type='button';
   button.setAttribute('aria-label','Selecionar '+item.title);
   button.setAttribute('aria-pressed',String(item.id===selectedId));
   Object.assign(button.style,{width:'40px',height:'40px',padding:'4px',border:'none',borderRadius:'50%',
    background:item.id===selectedId?'#425FF7':'white',cursor:'pointer',boxShadow:'0 1px 5px #0004'});
   leaflet.DomEvent.disableClickPropagation(button);
   button.onclick=()=>onSelect?.(item.id);
   leaflet.marker([item.latitude,item.longitude],{keyboard:false,icon:leaflet.divIcon({
    html:button,className:'',iconSize:[40,40],iconAnchor:[20,20],
   })}).addTo(layer);
   nextHosts.push({item,button});
  }
  setHosts(nextHosts);
  return ()=>{layer.remove();};
 },[map,items,selectedId,onSelect]);

 return <div style={{position:'absolute',inset:0,zIndex:0,isolation:'isolate',background:'#e8ede7'}}>
  <div ref={container} role="region" aria-label="Mapa de atividades em São Caetano do Sul"
   style={{position:'absolute',inset:0}}/>
  {failed&&<div role="status" style={{position:'absolute',zIndex:1000,bottom:32,left:8,background:'white',padding:6}}>
   Não foi possível carregar o fundo do mapa.
  </div>}
  {hosts.map(({item,button})=>createPortal(<CategoryIcon id={item.category} size={32}/>,button,item.id))}
 </div>;
}
