import React,{useState} from 'react';
import {View,Pressable,StyleSheet} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {Frame,Txt,Header,Button,Avatar,Navbar,ProfileBanner,go,s} from '../components/ui';
import {ActivityRow} from './ParticipantScreens';
import {useApp} from '../context/AppContext';
import {categoryFor} from '../data/mock';
import {colors as c,fonts as f} from '../theme';
export function InstitutionHomeScreen(){
 const app=useApp();
 const [metric,setMetric]=useState('Inscrições');
 const dashboard=app.dashboard;
 const items=dashboard?.upcomingActivities??[];
 const series=dashboard?.categories.filter(row=>row.activeEnrollmentCount>0).slice(0,4)??[];
 const maximum=Math.max(1,...series.map(row=>row.activeEnrollmentCount));
 const palette=[c.blue,'#FFB53C',c.orange,'#FC5C96'];
 return <Frame contentStyle={{paddingHorizontal:14}} footer={<Navbar active="home" institution/>}><Pressable accessibilityRole="button" accessibilityLabel="Meu perfil institucional" onPress={()=>go('/institution/profile')} style={styles.greeting}><Avatar size={36} uri={app.user?.avatarUrl}/><View><Txt style={{fontSize:10,color:c.muted}}>Bem vindo de volta</Txt><Txt style={{fontSize:17,fontFamily:f.medium}}>{app.name}</Txt></View></Pressable>{dashboard&&dashboard.metrics.activityCount>0&&<Txt heading style={{fontSize:17,marginVertical:12}}>Dashboard</Txt>}{app.accountLoading&&!dashboard&&<Txt>Carregando painel…</Txt>}{app.accountError!==''&&<View><Txt>{app.accountError}</Txt><Button title="Tentar novamente" tone="text" onPress={app.refresh}/></View>}<View style={styles.chart}><View style={[s.row,{justifyContent:'space-between'}]}><Txt style={{fontFamily:f.semibold}}>{metric}</Txt><Txt style={{fontSize:11,color:c.blue}}>{dashboard?dashboard.metrics.activeEnrollmentCount+' no total':''}</Txt></View>{!series.length?<View style={styles.emptyChart}><Ionicons name="stats-chart-outline" size={30} color={c.blue}/><Txt heading>Ainda sem inscrições</Txt><Txt style={{color:c.muted,textAlign:'center',fontSize:12}}>O gráfico aparecerá quando sua primeira atividade receber inscrições.</Txt></View>:<><View style={[s.row,{gap:6,marginTop:18,flexWrap:'wrap'}]}>{series.map((row,index)=>{const label=categoryFor(row.category).name;const color=palette[index];return <Pressable key={label} accessibilityRole="button" accessibilityLabel={'Métrica de '+label} onPress={()=>setMetric(label+' • '+row.activeEnrollmentCount)} style={{backgroundColor:color,paddingHorizontal:10,paddingVertical:5,borderRadius:30}}><Txt style={{color:'white',fontSize:10}}>{label}</Txt></Pressable>;})}</View><View style={styles.plot}><View style={styles.axis}>{[1,.8,.6,.4,.2,0].map(n=><Txt key={n} style={{fontSize:9,color:'#999',lineHeight:28}}>{Math.round(n*maximum)}</Txt>)}</View><View style={styles.bars}>{series.map((row,i)=><View key={row.category} style={{height:`${row.activeEnrollmentCount/maximum*100}%`,width:35,backgroundColor:palette[i],borderTopLeftRadius:12,borderTopRightRadius:12}}/>)}</View></View></>}</View><View style={[styles.chart,{marginTop:14}]}><View style={[s.row,{justifyContent:'space-between',marginBottom:16}]}><Txt style={{fontFamily:f.medium}}>Próximas atividades</Txt></View>{items.length?items.slice(0,2).map(item=><ActivityRow key={item.id} item={item} subtitle={item.time+" • "+item.address} onPress={()=>go('/institution/new-activity?id='+item.id)}/>):<><Txt style={{color:c.muted,fontSize:13,marginBottom:15}}>Nenhuma atividade criada. Publique a primeira para começar a receber participantes.</Txt><Button title="Criar primeira atividade" tone="blue" onPress={()=>go('/institution/new-activity')}/></>}</View><View style={[s.row,{marginTop:16}]}>{[['calendar-outline',String(dashboard?.metrics.upcomingActivityCount??0),'Atividades','Agendadas'],['people-outline',String(dashboard?.metrics.activeEnrollmentCount??0),'Inscritos','Confirmados']].map(([icon,value,label,detail])=><View key={label} style={[styles.stat,{flex:1}]}><View style={s.row}><Ionicons name={icon as 'calendar-outline'|'people-outline'} size={20} color={label==='Atividades'?c.orange:c.blue}/><Txt style={{fontSize:11,color:c.muted}}>{label}</Txt></View><View style={[s.row,{marginTop:14}]}><Txt style={{fontSize:26,lineHeight:32}}>{value}</Txt><Txt style={{fontSize:11,color:c.muted}}>{detail}</Txt></View></View>)}</View></Frame>;
}
export function InstitutionProfileScreen(){
 const {user,name}=useApp();
 const shortcuts=[
  {title:'Configurações',path:'/settings'},
  {title:'Notificações',path:'/permissions'},
  {title:'Sobre',path:'/info?topic=Sobre'},
  {title:'Ajuda',path:'/info?topic=Ajuda'},
 ];
 return <Frame contentStyle={{paddingHorizontal:8}} footer={<Navbar active="profile" institution/>}>
  <Header title="Meu Perfil" showBack={false}/>
  <ProfileBanner name={name} avatarUrl={user?.avatarUrl} institution onEdit={()=>go('/edit-profile')} onSettings={()=>go('/settings')}/>
  <View style={{marginTop:24,paddingHorizontal:12}}>
   {shortcuts.map(({title,path})=><Pressable key={title} accessibilityRole="button" onPress={()=>go(path)} style={[s.row,styles.profileLink]}>
    <Txt style={{fontSize:20}}>{title}</Txt>
    <View style={styles.profileArrow}><Ionicons name="arrow-forward" size={20} color={c.ink}/></View>
   </Pressable>)}
  </View>
 </Frame>;
}
const styles=StyleSheet.create({
 profileLink:{justifyContent:'space-between',minHeight:64},
 profileArrow:{width:32,height:32,alignItems:'center',justifyContent:'center',borderRadius:8,backgroundColor:'#DDD'},
 greeting:{backgroundColor:c.surface,borderRadius:40,padding:10,flexDirection:'row',alignItems:'center',gap:10,marginTop:0,marginBottom:10,minHeight:57},
 emptyChart:{minHeight:250,alignItems:'center',justifyContent:'center',paddingHorizontal:14,gap:10},
 chart:{borderWidth:1,borderColor:c.border,borderRadius:16,padding:14},
 plot:{height:225,marginTop:24,flexDirection:'row',gap:12},
 axis:{width:18,justifyContent:'space-between'},
 bars:{flex:1,flexDirection:'row',alignItems:'flex-end',justifyContent:'center',gap:12,borderBottomWidth:1,borderColor:'#DDD',marginBottom:10,paddingTop:25},
 stat:{borderWidth:1,borderColor:c.border,borderRadius:16,padding:12},
});
