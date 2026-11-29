import React from 'react';
import {BlurView} from 'expo-blur';
import {View,Image,Pressable,StyleSheet,Platform,useWindowDimensions,type ViewStyle} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {LinearGradient} from 'expo-linear-gradient';
import {Txt,CategoryIcon,go} from './ui';
import {FigmaImage} from './FigmaImage';
import {type Activity,formatDate} from '../data/mock';
import {colors as c,fonts as f} from '../theme';
const metaAssets={'calendar-outline':require('../../assets/figma/icons/meta-calendar.png'),'time-outline':require('../../assets/figma/icons/meta-clock.png'),'location-outline':require('../../assets/figma/icons/meta-location.png')};
function Glass({children,style,radius}:{children:React.ReactNode;style:ViewStyle;radius:number}) {
 const clippedBlur:ViewStyle={borderRadius:radius,overflow:'hidden'};
 return (
  <View style={[style,{overflow:'hidden',borderRadius:radius}]}>
   {Platform.OS==='web'
    ? <View style={[StyleSheet.absoluteFill,clippedBlur,{backdropFilter:'blur(7.5px)'} as ViewStyle]}/>
    : <BlurView intensity={37.5} tint="light" style={[StyleSheet.absoluteFill,clippedBlur]}/>}
   {children}
  </View>
 );
}
export function ActivityMeta({item,light=false}:{item:Activity;light?:boolean}) {
 return <View style={styles.meta}>{([['calendar-outline','Data',formatDate(item.date)],['time-outline','Horário',item.time],['location-outline','Endereço',item.address]] as const).map(([icon,label,value])=><View key={label} style={[styles.metaField,label==='Endereço'&&styles.addressField]}><View style={{flexDirection:'row',gap:6,alignItems:'center'}}><Image source={metaAssets[icon]} style={{width:18,height:18,tintColor:light?'white':c.ink}} resizeMode="cover"/><Txt style={{fontFamily:f.semibold,fontSize:11,lineHeight:13,letterSpacing:-.33,color:light?'#F8F8F8':c.ink}}>{label}</Txt></View><Txt style={{fontSize:11,lineHeight:13,letterSpacing:-.33,color:light?'white':c.muted}}>{value}</Txt></View>)}</View>;
}
export function InstitutionBadge({item,size=42}:{item:Activity;size?:number}){
 return item.institutionLogo
  ?<FigmaImage source={item.institutionLogo} style={{width:size,height:size,borderRadius:size/2}} label={item.institution}/>
  :<CategoryIcon id={item.category} size={size}/>;
}

export function ActivityCard({item,compact=false}:{item:Activity;compact?:boolean}) {
 const {width}=useWindowDimensions();
 const postedDate=item.createdAt?formatDate(item.createdAt.slice(0,10)):'';
 if(compact)return <Pressable accessibilityRole="button" accessibilityLabel={'Ver '+item.title} onPress={()=>go('/activity?id='+item.id)} style={styles.compact}><View style={{flexDirection:'row',gap:8,alignItems:'center'}}><CategoryIcon id={item.category}/><View style={styles.copy}><Txt numberOfLines={2} style={{fontFamily:f.semibold}}>{item.institution}</Txt><Txt style={{fontSize:11,color:c.muted}}>{postedDate}</Txt></View></View><Txt heading style={{fontSize:19,marginVertical:15}}>{item.title}</Txt><View style={{flexDirection:'row',gap:10}}><View style={styles.copy}><ActivityMeta item={item}/></View><View style={styles.arrow}><Ionicons name="arrow-forward" size={25} color="white"/></View></View></Pressable>;
 const park=item.type==='Parques',institution=item.type==='Instituições';
 const action=item.type==='Atividades'?'Inscrever-se':'Ver detalhes';
 return <View style={[styles.card,{minHeight:Math.max(390,Math.min(width,440)*1.30)}]}><FigmaImage source={item.image} style={StyleSheet.absoluteFill} label={item.title}/>
 <LinearGradient colors={['rgba(0,0,0,0)','rgba(0,0,0,.12)','rgba(0,0,0,.12)']} locations={[0,.6875,1]} style={styles.gradient}>
 {!park&&!institution&&<Glass radius={100} style={{flexDirection:'row',alignItems:'center',gap:8,padding:8,backgroundColor:'#FFFFFF14'}}>
 <InstitutionBadge item={item} size={40}/>
 <View style={{flex:1,minWidth:0,gap:4}}><Txt style={{color:'white',fontFamily:f.semibold,fontSize:14,lineHeight:17,letterSpacing:-.42}} numberOfLines={2}>{item.institution}</Txt><Txt style={{color:'#F8F8F8',fontFamily:f.semibold,fontSize:12,lineHeight:13.464,letterSpacing:-.36}}>{postedDate}</Txt></View>
 <Pressable accessibilityRole="button" accessibilityLabel={'Detalhes de '+item.title} onPress={()=>go('/activity?id='+item.id)}><Image source={require('../../assets/figma/icons/dots.png')} style={{width:40,height:40}}/></Pressable></Glass>}
 <Glass radius={26} style={{marginTop:'auto',gap:12,padding:8,backgroundColor:'#FFFFFF1A'}}>
 <View style={{gap:10}}><View style={{height:44,flexDirection:'row',alignItems:'center',gap:10}}>{institution?<InstitutionBadge item={item} size={42}/>:<CategoryIcon id={item.category} size={42}/>}</View>
 <View style={{gap:8}}><Pressable accessibilityRole="button" accessibilityLabel={'Ver '+item.title} onPress={()=>go('/activity?id='+item.id)}><Txt style={{fontFamily:f.bold,fontSize:20,lineHeight:24,letterSpacing:-.4,color:'white'}} numberOfLines={3}>{item.title}</Txt></Pressable><ActivityMeta item={item} light/></View></View>
 <View style={styles.cardActions}>
 <Pressable accessibilityRole="button" accessibilityLabel="Ver participantes e detalhes" onPress={()=>go('/activity?id='+item.id)} style={styles.participants}>
 <View style={{flexDirection:'row',gap:6,alignItems:'center'}}><Image source={park?require('../../assets/figma/icons/card-chat.png'):require('../../assets/figma/icons/card-user.png')} style={{width:18,height:18}}/><Txt style={{fontFamily:f.medium,fontSize:12,lineHeight:14,letterSpacing:-.24,color:'#575757'}}>{item.participants}{institution?' alunos':''}</Txt></View>
 {!institution&&<Image source={require('../../assets/figma/icons/card-share.png')} style={{width:18,height:18}}/>}</Pressable>
 <Pressable accessibilityRole="button" accessibilityLabel={action+' '+item.title} onPress={()=>go('/activity?id='+item.id)} style={[styles.cta,{backgroundColor:park?'#4AB11B':institution?'#0088FF':'#F76029'}]}><Txt style={{fontFamily:f.medium,color:'white',fontSize:12,lineHeight:14,letterSpacing:-.24}}>{action}</Txt><Image source={require('../../assets/figma/icons/card-arrow.png')} style={{width:24,height:24}}/></Pressable>
 </View></Glass></LinearGradient></View>;
}
const styles=StyleSheet.create({
 card:{alignSelf:'stretch',borderRadius:32,overflow:'hidden',marginBottom:12,backgroundColor:'#5B6657'},
 gradient:{flexGrow:1,padding:12,gap:12},
 more:{width:40,height:40,borderRadius:20,backgroundColor:'transparent',alignItems:'center',justifyContent:'center'},
 meta:{flexDirection:'row',flexWrap:'wrap',columnGap:9,rowGap:8},
 metaField:{minWidth:48,gap:5},addressField:{flex:1,minWidth:90},copy:{flex:1,minWidth:0},
 cardActions:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:8},
 participants:{backgroundColor:'#E6E6E6',borderRadius:30,paddingVertical:8,paddingHorizontal:12,flexDirection:'row',gap:10,alignItems:'center'},
 cta:{backgroundColor:c.orange,borderRadius:30,paddingVertical:8,paddingLeft:16,paddingRight:8,flexDirection:'row',gap:10,alignItems:'center'},
 compact:{padding:12,borderWidth:5,borderColor:'#DDD',borderRadius:20,marginVertical:12},
 arrow:{backgroundColor:c.orange,width:40,height:40,borderRadius:10,alignItems:'center',justifyContent:'center'},
});
