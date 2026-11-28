import React from 'react';
import {View,Pressable,ScrollView,StyleSheet} from 'react-native';
import {Txt,CategoryIcon} from './ui';
import type {MapProps} from './NativeMap';
export default function NativeMap({items,selectedId,onSelect,preview=false}:MapProps){
 if(!preview)return <View style={styles.map}><ScrollView style={styles.results} contentContainerStyle={{gap:8}}>
  {items.map(item=><Pressable key={item.id} accessibilityRole="button" accessibilityLabel={'Selecionar '+item.title} accessibilityState={{selected:item.id===selectedId}} onPress={()=>onSelect?.(item.id)} style={[styles.result,item.id===selectedId&&styles.selected]}>
    <CategoryIcon id={item.category} size={32}/><View style={{flex:1}}><Txt>{item.title}</Txt><Txt>{item.address}</Txt></View>
  </Pressable>)}
 </ScrollView></View>;
 return <View style={styles.map}><View style={[styles.road,{left:'27%'}]}/><View style={[styles.road,{left:'68%',transform:[{rotate:'-12deg'}]}]}/><View style={styles.cross}/><View style={[styles.cross,{top:'65%',transform:[{rotate:'9deg'}]}]}/><View style={styles.park}/><Txt style={styles.city}>SÃO CAETANO DO SUL</Txt><View style={styles.notice}><Txt style={{fontSize:10,color:'#58645C',textAlign:'center'}}>Prévia ilustrativa • mapa nativo disponível no Expo Go</Txt></View></View>;
}
const styles=StyleSheet.create({
 map:{...StyleSheet.absoluteFill,backgroundColor:'#E8EDE7',overflow:'hidden'},
 road:{position:'absolute',width:20,height:'120%',backgroundColor:'#FFF',transform:[{rotate:'18deg'}],top:'-10%',borderWidth:1,borderColor:'#D6DDD3'},
 cross:{position:'absolute',height:18,width:'120%',backgroundColor:'white',left:'-10%',top:'30%',transform:[{rotate:'-9deg'}],borderWidth:1,borderColor:'#D6DDD3'},
 park:{position:'absolute',width:'35%',height:'20%',borderRadius:40,backgroundColor:'#BDDAB8',bottom:'21%',right:'10%'},
 city:{position:'absolute',top:'45%',left:'18%',fontSize:14,letterSpacing:1,color:'#65756A'},
 results:{position:'absolute',top:94,bottom:235,left:10,right:10},
 result:{flexDirection:'row',alignItems:'center',gap:8,padding:8,borderRadius:16,backgroundColor:'white'},
 selected:{backgroundColor:'#EEF0FF'},
 notice:{position:'absolute',bottom:8,left:12,right:12,backgroundColor:'#FFFFFFE8',padding:5,borderRadius:8},
});
