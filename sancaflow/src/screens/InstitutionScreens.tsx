import React,{useState} from 'react';
import {View,Pressable,StyleSheet} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {Frame,Txt,Header,Button,Field,Avatar,Navbar,EmptyState,go,replace,s} from '../components/ui';
import {ActivityRow} from './ParticipantScreens';
import {useApp} from '../context/AppContext';
import {categoryFor} from '../data/mock';
import {useSubmit} from '../hooks/use-submit';
import {ProfilePhotoField} from '../components/ProfilePhotoField';
import {colors as c,fonts as f} from '../theme';
export function InstitutionHomeScreen(){
 const app=useApp();
 const [metric,setMetric]=useState('Inscrições');
 const dashboard=app.dashboard;
 const items=dashboard?.upcomingActivities??[];
 const series=dashboard?.categories.slice(0,4)??[];
 const maximum=Math.max(1,...series.map(row=>row.activeEnrollmentCount));
 const palette=[c.blue,'#FFB53C',c.orange,'#FC5C96'];
 return <Frame contentStyle={{paddingHorizontal:14}} footer={<Navbar active="home" institution/>}><Pressable accessibilityRole="button" accessibilityLabel="Meu perfil institucional" onPress={()=>go('/institution/profile')} style={styles.greeting}><Avatar size={36} uri={app.user?.avatarUrl}/><View><Txt style={{fontSize:10,color:c.muted}}>Bem vindo de volta</Txt><Txt style={{fontSize:17,fontFamily:f.medium}}>{app.name}</Txt></View></Pressable><Txt style={{fontSize:17,marginVertical:12}}>Dashboard</Txt>{app.accountLoading&&!dashboard&&<Txt>Carregando painel…</Txt>}{app.accountError!==''&&<View><Txt>{app.accountError}</Txt><Button title="Tentar novamente" tone="text" onPress={app.refresh}/></View>}<View style={styles.chart}><View style={[s.row,{justifyContent:'space-between'}]}><Txt style={{fontFamily:f.semibold}}>{metric}</Txt><Txt style={{fontSize:11,color:c.blue}}>{dashboard?dashboard.metrics.activeEnrollmentCount+' no total':''}</Txt></View>{!series.length?<EmptyState title="Ainda sem inscrições" description="O gráfico aparecerá quando sua primeira atividade receber inscrições." icon="stats-chart-outline"/>:<><View style={[s.row,{gap:6,marginTop:18,flexWrap:'wrap'}]}>{series.map((row,index)=>{const label=categoryFor(row.category).name;const color=palette[index];return <Pressable key={label} accessibilityRole="button" accessibilityLabel={'Métrica de '+label} onPress={()=>setMetric(label+' • '+row.activeEnrollmentCount)} style={{backgroundColor:color,paddingHorizontal:10,paddingVertical:5,borderRadius:30}}><Txt style={{color:'white',fontSize:10}}>{label}</Txt></Pressable>;})}</View><View style={styles.plot}><View style={styles.axis}>{[1,.8,.6,.4,.2,0].map(n=><Txt key={n} style={{fontSize:9,color:'#999',lineHeight:28}}>{Math.round(n*maximum)}</Txt>)}</View><View style={styles.bars}>{series.map((row,i)=><View key={row.category} style={{height:`${row.activeEnrollmentCount/maximum*100}%`,width:35,backgroundColor:palette[i],borderTopLeftRadius:12,borderTopRightRadius:12}}/>)}</View></View></>}</View><View style={[styles.chart,{marginTop:14}]}><View style={[s.row,{justifyContent:'space-between',marginBottom:16}]}><Txt style={{fontFamily:f.medium}}>Próximas atividades</Txt></View>{items.length?items.slice(0,2).map(item=><ActivityRow key={item.id} item={item}/>):<><Txt style={{color:c.muted,fontSize:13,marginBottom:15}}>Nenhuma atividade criada. Publique a primeira para começar a receber participantes.</Txt><Button title="Criar primeira atividade" tone="blue" onPress={()=>go('/institution/new-activity')}/></>}</View><View style={[s.row,{marginTop:16}]}>{[['calendar-outline',String(dashboard?.metrics.upcomingActivityCount??0),'Atividades','Agendadas'],['people-outline',String(dashboard?.metrics.activeEnrollmentCount??0),'Inscritos','Confirmados']].map(([icon,value,label,detail])=><View key={label} style={[styles.stat,{flex:1}]}><View style={s.row}><Ionicons name={icon as 'calendar-outline'|'people-outline'} size={20} color={label==='Atividades'?c.orange:c.blue}/><Txt style={{fontSize:11,color:c.muted}}>{label}</Txt></View><View style={[s.row,{marginTop:14}]}><Txt style={{fontSize:26,lineHeight:32}}>{value}</Txt><Txt style={{fontSize:11,color:c.muted}}>{detail}</Txt></View></View>)}</View></Frame>;
}
export function NewActivityScreen(){
 const app=useApp();const [title,setTitle]=useState('');const [category,setCategory]=useState('basquete');const [date,setDate]=useState('');const [time,setTime]=useState('');const [address,setAddress]=useState('');const [description,setDescription]=useState('');const [latitude,setLatitude]=useState('');const [longitude,setLongitude]=useState('');const [capacity,setCapacity]=useState('');const [maximumAge,setMaximumAge]=useState('');const [imageUrl,setImageUrl]=useState<string>();const {submit,pending,error}=useSubmit();
 const publish=()=>submit(async()=>{
  const parsed=new Date(date+'T12:00:00Z');
  if(!title.trim()||!address.trim()||!time.trim()||Number.isNaN(parsed.getTime())||parsed.toISOString().slice(0,10)!==date) {
   throw new Error('Preencha o nome, o endereço, o horário e uma data válida no formato AAAA-MM-DD.');
  }
  const hasLocation=Boolean(latitude.trim()||longitude.trim());
  const lat=Number(latitude.replace(',','.'));const lon=Number(longitude.replace(',','.'));
  if(hasLocation&&(!latitude.trim()||!longitude.trim()||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)) {
   throw new Error('Informe latitude e longitude válidas para exibir a atividade no mapa.');
  }
  const vacancies=Number(capacity);
  if(capacity.trim()&&(!Number.isInteger(vacancies)||vacancies<0)) throw new Error('Informe um número válido de vagas.');
  const age=Number(maximumAge);
  if(maximumAge.trim()&&(!Number.isInteger(age)||age<0||age>130))throw new Error('Informe uma idade máxima entre 0 e 130 anos.');
  await app.publish({title:title.trim(),category,date,time:time.trim(),address:address.trim(),description,imageUrl,
   ...(hasLocation&&{latitude:lat,longitude:lon}),...(capacity.trim()&&{capacity:vacancies}),...(maximumAge.trim()&&{maximumAge:age})});
  replace('/institution/home');
 });
 return <Frame contentStyle={{gap:14,paddingBottom:30}}><Header title="Nova atividade"/><Txt heading style={s.sectionTitle}>Vamos colocar a cidade em movimento?</Txt><Txt style={s.muted}>Preencha os dados para publicar uma atividade da sua instituição.</Txt><ProfilePhotoField variant="activity" value={imageUrl} onChange={setImageUrl}/><Field label="Nome da atividade" value={title} onChangeText={setTitle}/><Txt style={{fontFamily:f.semibold}}>Modalidade</Txt><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{app.categories.map(cat=><Pressable key={cat.id} accessibilityRole="radio" accessibilityLabel={cat.name} accessibilityState={{checked:category===cat.id}} onPress={()=>setCategory(cat.id)} style={{borderRadius:20,padding:10,backgroundColor:category===cat.id?c.blue:c.surface}}><Txt style={{color:category===cat.id?'white':c.ink,fontSize:12}}>{cat.name}</Txt></Pressable>)}</View><Field label="Data (AAAA-MM-DD)" value={date} onChangeText={setDate}/><Field label="Horário" value={time} onChangeText={setTime}/><Field label="Endereço" value={address} onChangeText={setAddress}/><Field label="Latitude (opcional)" value={latitude} onChangeText={setLatitude}/><Field label="Longitude (opcional)" value={longitude} onChangeText={setLongitude}/><Field label="Vagas (opcional)" value={capacity} onChangeText={setCapacity} keyboardType="number-pad"/><Field label="Idade máxima (opcional)" value={maximumAge} onChangeText={setMaximumAge} keyboardType="number-pad"/><Field label="Descrição" value={description} onChangeText={setDescription} multiline style={{height:110,paddingTop:14,textAlignVertical:'top'}}/>{error!==''&&<Txt style={{color:'#BF3329'}}>{error}</Txt>}<Button title="Publicar atividade" tone="blue" disabled={pending||!app.categories.length} onPress={publish}/><Button title="Voltar para o painel" tone="text" onPress={()=>replace('/institution/home')}/></Frame>;
}
const styles=StyleSheet.create({
 greeting:{backgroundColor:c.surface,borderRadius:40,padding:8,flexDirection:'row',alignItems:'center',gap:10,marginTop:20},
 chart:{borderWidth:1,borderColor:c.border,borderRadius:16,padding:14},
 plot:{height:225,marginTop:24,flexDirection:'row',gap:12},
 axis:{width:18,justifyContent:'space-between'},
 bars:{flex:1,flexDirection:'row',alignItems:'flex-end',justifyContent:'center',gap:12,borderBottomWidth:1,borderColor:'#DDD',marginBottom:10,paddingTop:25},
 stat:{borderWidth:1,borderColor:c.border,borderRadius:16,padding:12},
});
