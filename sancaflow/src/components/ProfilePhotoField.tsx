import {useState} from 'react';
import {Pressable,StyleSheet,View} from 'react-native';
import {Image} from 'expo-image';
import * as ImagePicker from 'expo-image-picker';

import {Avatar,Txt} from './ui';
import {colors as c} from '../theme';

const formats=[['/9j/','jpeg'],['iVBORw0KGgo','png'],['R0lGOD','gif'],['UklGR','webp']];

export function ProfilePhotoField({value,onChange,variant='profile'}:{value?:string;onChange:(photo:string)=>void;variant?:'profile'|'activity'}){
 const maxMb=variant==='profile'?5:20;
 const maxBytes=maxMb*1_000_000;
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');

 async function choose(){
  if(busy)return;
  setBusy(true);setError('');
  try{
   const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],base64:true});
   if(result.canceled)return;
   const asset=result.assets[0];
   const base64=asset?.base64;
   const encodedBytes=base64?base64.length*3/4-(base64.endsWith('==')?2:base64.endsWith('=')?1:0):0;
   if((asset.fileSize??asset.file?.size??0)>maxBytes||encodedBytes>maxBytes){
    setError('Selecione uma imagem de até '+maxMb+' MB.');return;
   }
   const format=base64&&formats.find(([prefix])=>base64.startsWith(prefix))?.[1];
   if(!format||!base64){setError('Selecione uma imagem JPEG, PNG, WEBP ou GIF.');return;}
   onChange('data:image/'+format+';base64,'+base64);
  }catch{
   setError('Não foi possível abrir a galeria. Tente novamente.');
  }finally{setBusy(false);}
 }
 const label=(value?'Alterar ':'Selecionar ')+(variant==='profile'?'foto de perfil':'imagem da atividade');
 return <View style={{gap:6}}>
  <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={busy} onPress={choose} style={styles.field}>
   {value?(variant==='profile'?<Avatar size={62} uri={value}/>:<Image source={{uri:value}} style={{width:72,height:62,borderRadius:8}} contentFit="cover" contentPosition="center"/>):<Image source={require('../../assets/figma/icons/profile-plus.svg')} style={{width:62,height:62}} contentFit="cover"/>}
   <View style={{flex:1,gap:4}}><Txt heading>{label}</Txt><Txt style={{fontSize:12,color:c.muted}}>Até {maxMb} MB</Txt></View>
  </Pressable>
  {error!==''&&<Txt accessibilityLiveRegion="polite">{error}</Txt>}
 </View>;
}

const styles=StyleSheet.create({
 field:{borderWidth:1,borderColor:'#FFB194',borderRadius:18,flexDirection:'row',alignItems:'center',gap:12,padding:12},
});
