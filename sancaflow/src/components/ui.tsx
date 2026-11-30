import React, {type ReactNode} from 'react';
import {View,Text,Pressable,ScrollView,Image,StyleSheet,TextInput,KeyboardAvoidingView,Platform,type TextStyle,type StyleProp,type ViewStyle,type TextInputProps} from 'react-native';
import {SafeAreaView,useSafeAreaInsets} from 'react-native-safe-area-context';
import {Ionicons} from '@expo/vector-icons';
import {LinearGradient} from 'expo-linear-gradient';
import {router,type Href} from 'expo-router';
import {colors as c, fonts as f} from '../theme';
import {assets,categoryFor,type IconName} from '../data/mock';
import {FigmaImage} from './FigmaImage';
import {ProfileAvatar} from './ProfileAvatar';
export const go=(path:string)=>router.push(path as Href);
export const replace=(path:string)=>router.replace(path as Href);
export function Txt({children,style,heading=false,...rest}:{children?:ReactNode;style?:StyleProp<TextStyle>;heading?:boolean;numberOfLines?:number;accessibilityLiveRegion?:'none'|'polite'|'assertive'}) {
  return <Text {...rest} style={[{fontFamily:heading?f.heading:f.regular,fontSize:14,color:c.ink,lineHeight:20},style]}>{children}</Text>;
}
export function Button({title,onPress,tone='orange',style,disabled=false,textStyle}:{title:string;onPress:()=>void;tone?:'orange'|'blue'|'outline'|'text';style?:StyleProp<ViewStyle>;disabled?:boolean;textStyle?:StyleProp<TextStyle>}) {
 return <Pressable accessibilityRole="button" accessibilityLabel={title} disabled={disabled} onPress={onPress} style={({pressed})=>[s.button,{backgroundColor:tone==='blue'?c.blue:tone==='orange'?c.orange:'transparent',borderWidth:tone==='outline'?1:0,borderColor:c.border,opacity:disabled?.45:pressed?.8:1},style]}><Txt style={[{fontFamily:f.semibold,color:tone==='text'||tone==='outline'?c.orangeDark:'#FFF',textAlign:'center'},textStyle]}>{title}</Txt></Pressable>;
}
export function IconButton({icon,onPress,label,color=c.ink,style}:{icon:IconName;onPress:()=>void;label:string;color?:string;style?:StyleProp<ViewStyle>}) {
 return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({pressed})=>[s.iconButton,{opacity:pressed?.6:1},style]}><Ionicons name={icon} size={24} color={color}/></Pressable>;
}
export function Field({label,style,...props}:TextInputProps&{label:string}) {
 return <TextInput accessibilityLabel={label} placeholder={label} placeholderTextColor="#999" {...props} style={[s.input,style]}/>;
}
export function Frame({children,scroll=true,style,contentStyle,footer,edgeToEdge=false}:{children:ReactNode;scroll?:boolean;style?:StyleProp<ViewStyle>;contentStyle?:StyleProp<ViewStyle>;footer?:ReactNode;edgeToEdge?:boolean}) {
 return <View style={s.outer}><SafeAreaView style={[s.frame,style]} edges={edgeToEdge?[]:['top','bottom']}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>{scroll?<ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={[s.content,contentStyle]}>{children}</ScrollView>:<View style={[{flex:1},contentStyle]}>{children}</View>}{footer}</KeyboardAvoidingView></SafeAreaView></View>;
}
const logoSource=require('../../assets/images/SancaFlow logo.png');
const logoAspect=357/86;
export function Logo({style,aspectRatio=303/73}:{style?:StyleProp<ViewStyle>;aspectRatio?:number}) {
 return <View style={style}><View style={{width:'100%',aspectRatio,justifyContent:'center'}}>
  <FigmaImage source={logoSource} label="SancaFlow" style={{width:'100%',aspectRatio:logoAspect}}/>
 </View></View>;
}
export function Header({title,onBack,showBack=true}:{title:string;onBack?:()=>void;showBack?:boolean}) {
 return <View style={s.header}>{showBack?<IconButton icon="chevron-back" label="Voltar" onPress={onBack??(()=>router.canGoBack()?router.back():replace('/home'))} style={{backgroundColor:'#F0F0F0',width:36,height:36}}/>:<View style={{width:36}}/>}<Txt style={{fontFamily:f.semibold,fontSize:17,letterSpacing:-.34}}>{title}</Txt><View style={{width:36}}/></View>;
}
export const Avatar=ProfileAvatar;
const categoryAssets:Record<string,number>={basquete:require('../../assets/figma/icons/basquete.png'),natacao:require('../../assets/figma/icons/natacao.png'),futebol:require('../../assets/figma/icons/futebol.png'),tenis:require('../../assets/figma/icons/tenis.png'),beach:require('../../assets/figma/icons/beach.png'),handebol:require('../../assets/figma/icons/handebol.png'),ginastica:require('../../assets/figma/icons/ginastica.png'),volei:require('../../assets/figma/icons/volei.png'),mesa:require('../../assets/figma/icons/mesa.png'),lazer:require('../../assets/figma/icons/lazer.png'),corrida:require('../../assets/figma/icons/corrida.png')};
export function CategoryIcon({id,size=42}:{id:string;size?:number}) { return <Image source={categoryAssets[id]||categoryAssets.basquete} style={{width:size,height:size}} resizeMode="cover"/>; }
const navAssets:Record<string,number>={home:require('../../assets/figma/icons/nav-house.png'),explore:require('../../assets/figma/icons/nav-compass.png'),calendar:require('../../assets/figma/icons/nav-calendar.png'),profile:require('../../assets/figma/icons/nav-user.png')};
export function Navbar({active,institution=false,edgeToEdge=false}:{active:'home'|'explore'|'calendar'|'profile';institution?:boolean;edgeToEdge?:boolean}) {
 const insets=useSafeAreaInsets();
 const tabs: {key:typeof active;icon:IconName;label:string;path:string}[]=[
 {key:'home',icon:'home-outline',label:institution?'Painel':'Início',path:institution?'/institution/home':'/home'},
 ...(!institution?[{key:'explore' as const,icon:'compass-outline' as IconName,label:'Explorar',path:'/explore'}]:[]),
 {key:'calendar',icon:'calendar-outline',label:'Calendário',path:institution?'/institution/calendar':'/calendar'},
 {key:'profile',icon:'person-outline',label:'Meu perfil',path:institution?'/institution/profile':'/profile'}];
 return <View style={[s.navWrapper,edgeToEdge&&{bottom:20+insets.bottom}]}><View style={[s.nav,{width:institution?172.519:226.019}]}>{tabs.map(tab=><Pressable key={tab.key} accessibilityRole="tab" accessibilityLabel={tab.label} accessibilityState={{selected:active===tab.key}} onPress={()=>replace(tab.path)} style={[s.navItem,active===tab.key&&{backgroundColor:'#CE420F'}]}><Image source={navAssets[tab.key]} style={{tintColor:'white',width:tab.key==='calendar'?18:tab.key==='home'?19:19.5,height:tab.key==='profile'?18.77:tab.key==='home'?19:19.5}} resizeMode="cover"/></Pressable>)}</View>{institution&&active!=='profile'&&<Pressable accessibilityRole="button" accessibilityLabel="Nova atividade" onPress={()=>go('/institution/new-activity')} style={s.new}><Txt style={{color:'white',fontFamily:f.medium}}>Nova</Txt><Ionicons name="add-circle" size={28} color="white"/></Pressable>}</View>;
}
export function EmptyState({title,description,icon='megaphone-outline',action,onAction,secondary,onSecondary}:{title:string;description:string;icon?:IconName;action?:string;onAction?:()=>void;secondary?:string;onSecondary?:()=>void}) {
 return <View style={s.empty}><Ionicons name={icon} size={42} color={c.orange}/><Txt heading style={{fontSize:19,textAlign:'center',marginTop:18}}>{title}</Txt><Txt style={{color:c.muted,fontSize:13,textAlign:'center',marginVertical:14}}>{description}</Txt>{action&&onAction&&<Button title={action} onPress={onAction} style={{alignSelf:'stretch'}}/>}{secondary&&onSecondary&&<Button title={secondary} tone="text" onPress={onSecondary}/>}</View>;
}
export function ProfileBanner({name,avatarUrl,institution=false,onEdit,onSettings}:{
 name:string;avatarUrl?:string|null;institution?:boolean;onEdit:()=>void;onSettings:()=>void;
}){
 return <LinearGradient colors={institution?['#425FF7','#398CF7']:['#FF8135','#D84218']} start={{x:0,y:0}} end={{x:1,y:1}} style={s.profileBanner}>
  <Pressable accessibilityRole="button" accessibilityLabel="Editar meus dados" onPress={onEdit} style={{flex:1,minWidth:0,flexDirection:'row',alignItems:'center',gap:12}}>
   <Avatar size={62} uri={avatarUrl}/>
   <View style={{flex:1,minWidth:0}}><Txt numberOfLines={2} style={{color:'white',fontSize:20,fontFamily:f.medium}}>{name}</Txt>
    <Txt style={{color:'#FFF',fontSize:11,marginTop:6}}>Editar meus dados ›</Txt></View>
  </Pressable>
  <IconButton icon="settings-outline" label="Configurações" color="white" onPress={onSettings}/>
 </LinearGradient>;
}
export function ProfileShortcuts({inSettings=false}:{inSettings?:boolean}) {
 const shortcuts=[
  {title:'Configurações',path:'/settings'},
  {title:inSettings?'Permissões e notificações':'Notificações',path:'/permissions'},
  {title:'Sobre',path:'/info?topic=Sobre'},
  {title:'Ajuda',path:'/info?topic=Ajuda'},
 ];
 return <View style={{marginTop:24,paddingHorizontal:12}}>
  {shortcuts.filter(({path})=>!inSettings||path!=='/settings').map(({title,path})=><Pressable key={title} accessibilityRole="button" accessibilityLabel={title} onPress={()=>go(path)} style={[s.row,s.profileLink]}>
   <Txt style={{fontSize:20}}>{title}</Txt>
   <View style={s.profileArrow}><Ionicons name="arrow-forward" size={20} color={c.ink}/></View>
  </Pressable>)}
 </View>;
}

export const s=StyleSheet.create({
 profileLink:{justifyContent:'space-between',minHeight:64},
 profileArrow:{width:32,height:32,alignItems:'center',justifyContent:'center',borderRadius:8,backgroundColor:'#DDD'},
 outer:{flex:1,backgroundColor:'#ECEFF3',alignItems:'center'},
 frame:{flex:1,width:'100%',maxWidth:Platform.OS==='web'?440:undefined,backgroundColor:'white'},
 content:{flexGrow:1,paddingHorizontal:16,paddingTop:10,paddingBottom:110},
 button:{minHeight:44,paddingHorizontal:18,paddingVertical:11,borderRadius:999,justifyContent:'center'},
 iconButton:{width:44,height:44,borderRadius:999,alignItems:'center',justifyContent:'center'},
 input:{height:44,borderRadius:24,borderWidth:1,borderColor:c.inputBorder,paddingHorizontal:16,fontFamily:f.regular,fontSize:13,color:c.ink,backgroundColor:'#FFF'},
 header:{height:64,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderColor:c.border,marginBottom:20},
 navWrapper:{position:'absolute',bottom:20,left:0,right:0,flexDirection:'row',justifyContent:'center',alignItems:'center',gap:12},
 nav:{height:65,backgroundColor:'#F8612C',borderRadius:32,flexDirection:'row',alignItems:'center',gap:10,padding:12},
 navItem:{flex:1,height:41,borderRadius:26,alignItems:'center',justifyContent:'center'},
 new:{backgroundColor:c.blue,borderRadius:999,height:56,flexDirection:'row',gap:8,paddingHorizontal:13,alignItems:'center'},
 empty:{backgroundColor:c.surface,borderRadius:24,padding:24,alignItems:'center',justifyContent:'center',minHeight:260},
 profileBanner:{padding:14,borderRadius:64,flexDirection:'row',alignItems:'center',gap:14,minHeight:104},
 sectionTitle:{fontFamily:f.heading,fontSize:24,lineHeight:34,letterSpacing:-.48},
 row:{flexDirection:'row',alignItems:'center',gap:10},
 panel:{backgroundColor:c.surface,borderRadius:18,padding:16},
 muted:{color:c.muted},
});
