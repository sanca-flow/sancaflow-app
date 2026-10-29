import React from 'react';
import {View,Image, ImageBackground,Pressable,StyleSheet} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {LinearGradient} from 'expo-linear-gradient';
import {Txt,CategoryIcon,go} from './ui';
import {type Activity,formatDate} from '../data/mock';
import {colors as c,fonts as f} from '../theme';
export function ActivityMeta({item,light=false}:{item:Activity;light?:boolean}) {
 return <View style={styles.meta}>{([['calendar-outline','Data',formatDate(item.date)],['time-outline','Horário',item.time],['location-outline','Endereço',item.address]] as const).map(([icon,label,value])=><View key={label} style={{flex:label==='Endereço'?1.5:1,gap:6}}><View style={{flexDirection:'row',gap:5,alignItems:'center'}}><Ionicons name={icon} color={light?'white':c.ink} size={16}/><Txt style={{fontSize:11,color:light?'white':c.ink}}>{label}</Txt></View><Txt style={{fontSize:10,lineHeight:15,color:light?'white':c.muted}}>{value}</Txt></View>)}</View>;
}
export function ActivityCard({item,compact=false}:{item:Activity;compact?:boolean}) {
 if(compact)return <Pressable accessibilityRole="button" accessibilityLabel={'Ver '+item.title} onPress={()=>go('/activity?id='+item.id)} style={styles.compact}><View style={{flexDirection:'row',gap:8,alignItems:'center'}}><CategoryIcon id={item.category}/><View><Txt style={{fontFamily:f.semibold}}>{item.institution}</Txt><Txt style={{fontSize:11,color:c.muted}}>há 9h atrás</Txt></View></View><Txt heading style={{fontSize:19,marginVertical:15}}>{item.title}</Txt><View style={{flexDirection:'row',gap:10}}><View style={{flex:1}}><ActivityMeta item={item}/></View><View style={styles.arrow}><Ionicons name="arrow-forward" size={25} color="white"/></View></View></Pressable>;
 return <View style={styles.card}><ImageBackground source={item.image} style={{flex:1}} imageStyle={{width:"100%",height:"100%"}} resizeMode="cover"><LinearGradient colors={['rgba(0,0,0,.65)','transparent','rgba(0,0,0,.64)']} locations={[0,.42,1]} style={styles.gradient}><View style={{flexDirection:'row',alignItems:'center',gap:8}}><Image source={require('../../assets/figma/images/sharks.png')} style={{width:40,height:40,borderRadius:20}} resizeMode="contain"/><View style={{flex:1}}><Txt style={{color:'white',fontFamily:f.semibold}}>{item.institution}</Txt><Txt style={{color:'white',fontSize:11}}>há 9h atrás</Txt></View><Pressable accessibilityRole="button" accessibilityLabel={'Detalhes de '+item.title} onPress={()=>go('/activity?id='+item.id)} style={styles.more}><Image source={require('../../assets/figma/icons/dots.png')} style={{width:40,height:40}} resizeMode="contain"/></Pressable></View><View style={{marginTop:'auto',gap:12}}><CategoryIcon id={item.category} size={42}/><Pressable accessibilityRole="button" accessibilityLabel={'Ver '+item.title} onPress={()=>go('/activity?id='+item.id)}><Txt heading style={{fontSize:20,lineHeight:28,color:'white'}}>{item.title}</Txt></Pressable><ActivityMeta item={item} light/><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Pressable accessibilityRole="button" accessibilityLabel="Ver participantes e detalhes" onPress={()=>go('/activity?id='+item.id)} style={styles.participants}><Ionicons name="person-outline" size={18} color="#666"/><Txt style={{fontSize:12}}>{item.participants}</Txt><Ionicons name="arrow-redo-outline" size={20} color="#666"/></Pressable><Pressable accessibilityRole="button" accessibilityLabel={item.type==='Atividades'?'Inscrever-se em '+item.title:'Conhecer '+item.title} onPress={()=>go('/activity?id='+item.id)} style={styles.cta}><Txt style={{color:'white',fontSize:12}}>{item.type==='Atividades'?'Inscrever-se':'Conhecer'}</Txt><Ionicons name="arrow-up-circle" size={26} color="white"/></Pressable></View></View></LinearGradient></ImageBackground></View>;
}
const styles=StyleSheet.create({
 card:{height:521,borderRadius:32,overflow:'hidden',marginBottom:12,backgroundColor:'#5B6657'},
 gradient:{flex:1,padding:12},
 more:{width:40,height:40,borderRadius:20,backgroundColor:'transparent',alignItems:'center',justifyContent:'center'},
 meta:{flexDirection:'row',gap:8},
 participants:{backgroundColor:'#FFFFFFDD',borderRadius:30,paddingVertical:8,paddingHorizontal:12,flexDirection:'row',gap:9,alignItems:'center'},
 cta:{backgroundColor:c.orange,borderRadius:30,paddingVertical:6,paddingLeft:12,paddingRight:6,flexDirection:'row',gap:9,alignItems:'center'},
 compact:{padding:12,borderWidth:5,borderColor:'#DDD',borderRadius:20,marginVertical:12},
 arrow:{backgroundColor:c.orange,width:40,height:40,borderRadius:10,alignItems:'center',justifyContent:'center'},
});
