import React,{useCallback,useEffect,useState} from 'react';
import {Pressable,StyleSheet,View} from 'react-native';
import {router,useFocusEffect,useLocalSearchParams} from 'expo-router';
import {Button,EmptyState,Field,Frame,Header,IconButton,Navbar,Txt,go,replace,s} from '../components/ui';
import {CalendarPager} from '../components/CalendarPager';
import {ProfilePhotoField} from '../components/ProfilePhotoField';
import {useApp} from '../context/AppContext';
import {api,type NewActivity} from '../data/api';
import {categoryFor,type Activity} from '../data/mock';
import {useSubmit} from '../hooks/use-submit';
import {colors as c,fonts as f} from '../theme';
import {ActivityRow} from './ParticipantScreens';

export function InstitutionCalendarScreen(){
 const {sessionToken}=useApp();
 const [today]=useState(()=>new Date());
 const [selected,setSelected]=useState(today);
 const [result,setResult]=useState<{date:string;items:Activity[];error?:string}>();
 const [retry,setRetry]=useState(0);
 const date=selected.getFullYear()+'-'+String(selected.getMonth()+1).padStart(2,'0')+'-'+String(selected.getDate()).padStart(2,'0');
 useFocusEffect(useCallback(()=>{
  if(!sessionToken)return;
  let active=true;
  setResult(undefined);
  api.institutionActivities(sessionToken,date).then(
   items=>{if(active)setResult({date,items});},
   error=>{if(active)setResult({date,items:[],error:error.message});},
  );
  return ()=>{active=false;};
 },[date,sessionToken,retry]));
 const current=result?.date===date?result:undefined;
 return <Frame contentStyle={{paddingHorizontal:16}} footer={<Navbar active="calendar" institution/>}>
  <Header title="Calendário de atividades" onBack={()=>replace('/institution/home')}/>
  <CalendarPager initialDate={today} selected={selected} onSelect={setSelected}/>
  <View style={[s.row,{justifyContent:'space-between',marginVertical:14}]}>
   <Txt heading style={{fontSize:16}}>{selected.toLocaleDateString('pt-BR',{day:'numeric',month:'long'})}</Txt>
   {current&&!current.error&&<Txt style={styles.count}>{current.items.length} atividades</Txt>}
  </View>
  {current?.error?<><Txt accessibilityLiveRegion="polite">{current.error}</Txt><Button title="Tentar novamente" tone="text" onPress={()=>setRetry(x=>x+1)}/></>:
   !current?<Txt accessibilityLiveRegion="polite">Carregando atividades…</Txt>:
   current.items.length?current.items.map(item=><ActivityRow key={item.id} item={item} subtitle={item.time+' • '+item.address} onPress={()=>go('/institution/new-activity?id='+item.id)}/>):
   <EmptyState title="Seu calendário está livre" description="Nenhuma atividade foi agendada para esta data." icon="calendar-outline"
    action="Criar atividade" onAction={()=>go('/institution/new-activity?date='+date)}/>}
 </Frame>;
}

type Draft={title:string;category:string;minimumAge:string;maximumAge:string;description:string;date:string;time:string;address:string;capacity:string;latitude:string;longitude:string;imageUrl?:string};
function initialDraft(item?:Activity,date=''):Draft{
 return {title:item?.title??'',category:item?.category??'',minimumAge:String(item?.minimumAge??''),maximumAge:String(item?.maximumAge??''),
  description:item?.description??'',date:item?.date??date,time:item?.time??'',address:item?.address??'',capacity:String(item?.capacity??''),
  latitude:String(item?.latitude??''),longitude:String(item?.longitude??'')};
}

export function NewActivityScreen(){
 const {id,date}=useLocalSearchParams<{id?:string;date?:string}>();
 const {user}=useApp();
 const [result,setResult]=useState<{id:string;item?:Activity;error?:string}>();
 useEffect(()=>{
  if(!id||!user)return;
  let active=true;
  api.activity(id).then(item=>{
   if(!active)return;
   if(item.ownerId!==user.id||item.type!=='Atividades')setResult({id,error:'Atividade da instituição não encontrada.'});
   else setResult({id,item});
  },error=>{if(active)setResult({id,error:error.message});});
  return ()=>{active=false;};
 },[id,user?.id]);
 if(id&&(!result||result.id!==id||result.error)){
  return <Frame><Header title="Editar atividade" onBack={()=>replace('/institution/calendar')}/><Txt accessibilityLiveRegion="polite">{result?.id===id?result?.error:'Carregando atividade…'}</Txt></Frame>;
 }
 return <ActivityForm key={id??date??'new'} item={id?result?.item:undefined} initialDate={date}/>;
}

function ActivityForm({item,initialDate}:{item?:Activity;initialDate?:string}){
 const app=useApp();
 const [draft,setDraft]=useState(()=>initialDraft(item,initialDate));
 const [step,setStep]=useState(1);
 const [choosing,setChoosing]=useState(false);
 const [confirmRemove,setConfirmRemove]=useState(false);
 const {submit,pending,error,setError}=useSubmit();
 const update=(key:keyof Draft,value:string)=>setDraft(current=>({...current,[key]:value}));
 const close=()=>router.canGoBack()?router.back():replace('/institution/home');
 const field=(key:keyof Draft,label:string,placeholder:string,extra?:React.ComponentProps<typeof Field>)=>
  <View style={styles.fieldGroup}><Txt style={styles.label}>{label}</Txt><Field {...extra} label={label} placeholder={placeholder} value={draft[key]} onChangeText={value=>update(key,value)}
    style={[styles.field,extra?.style]}/></View>;
 const integer=(value:string,label:string,max=2147483647)=>{
  const n=Number(value);
  if(value.trim()==='')return null;
  if(!Number.isInteger(n)||n<0||n>max)throw Error('Informe '+label+' válido.');
  return n;
 };
 const validateAbout=()=>{
  if(draft.title.trim().length<2||!draft.category)throw Error('Preencha o título e escolha a modalidade.');
  const minimumAge=integer(draft.minimumAge,'um limite de idade',130);
  const maximumAge=integer(draft.maximumAge,'um limite de idade',130);
  if(minimumAge!==null&&maximumAge!==null&&minimumAge>maximumAge)throw Error('A idade inicial deve ser menor ou igual à final.');
  return {minimumAge,maximumAge};
 };
 const validateSchedule=()=>{
  const parsed=new Date(draft.date+'T12:00:00Z');
  if(Number.isNaN(parsed.getTime())||parsed.toISOString().slice(0,10)!==draft.date||!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(draft.time.trim())||draft.address.trim().length<2)
   throw Error('Informe data válida (AAAA-MM-DD), horário (HH:MM) e local.');
  const capacity=integer(draft.capacity,'um número de vagas');
  const latitude=Number(draft.latitude.replace(',','.'));
  const longitude=Number(draft.longitude.replace(',','.'));
  const hasCoordinates=!!(draft.latitude.trim()||draft.longitude.trim());
  if(hasCoordinates&&(!draft.latitude.trim()||!draft.longitude.trim()||!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180))
   throw Error('Informe latitude e longitude válidas.');
  return {capacity,...(hasCoordinates&&{latitude,longitude})};
 };
 const next=()=>submit(async()=>{
  if(step===1){validateAbout();setStep(2);return;}
  if(step===2){validateSchedule();setStep(3);return;}
  const activity:NewActivity={title:draft.title.trim(),category:draft.category,date:draft.date,time:draft.time.trim(),address:draft.address.trim(),
   description:draft.description,imageUrl:draft.imageUrl,...validateAbout(),...validateSchedule()};
  await app.publish(activity,item?.id);
  replace(item?'/institution/calendar':'/institution/home');
 });
 return <Frame style={styles.backdrop} contentStyle={styles.sheetFrame}>
  <View style={styles.sheet}>
   <View style={styles.handle}/>
   <View style={[s.row,{justifyContent:'space-between'}]}>
    <Txt heading style={styles.heading}>{item?'Editar atividade':'Publique uma atividade'}</Txt>
    <IconButton icon="close" label="Fechar" onPress={close} style={{backgroundColor:c.surface}}/>
   </View>
   <Txt style={styles.copy}>Conte aos participantes o que sua instituição está preparando.</Txt>
   <View style={styles.progress}>
    <View style={[s.row,{justifyContent:'space-between'}]}>
     <Txt style={{color:c.orangeDark,fontSize:12}}>Etapa {step} de 3</Txt>
     <Txt style={{color:c.muted,fontSize:12}}>{['Sobre a atividade','Data, local e vagas','Revisão'][step-1]}</Txt>
    </View>
    <View style={[s.row,{gap:6}]}>{[1,2,3].map(n=><View key={n} style={[styles.track,n<=step&&{backgroundColor:c.orange}]}/>)}</View>
   </View>
   {step===1&&<>
    {field('title','Título da atividade','Ex.: Aula aberta de esporte')}
    <View style={styles.fieldGroup}>
     <Txt style={styles.label}>Modalidade</Txt>
     <Pressable accessibilityRole="button" accessibilityLabel="Escolher modalidade" accessibilityState={{expanded:choosing}} onPress={()=>setChoosing(!choosing)} style={styles.select}>
      <Txt style={{color:draft.category?c.ink:c.muted}}>{draft.category?categoryFor(draft.category).name:'Ex.: vôlei, futebol, natação'}</Txt><Txt>⌄</Txt>
     </Pressable>
     {choosing&&<View style={styles.choices}>{app.categories.map(cat=><Button key={cat.id} title={cat.name} tone={draft.category===cat.id?'blue':'outline'} onPress={()=>{update('category',cat.id);setChoosing(false);}}/>)}</View>}
    </View>
    <View style={styles.fieldGroup}>
     <Txt style={styles.label}>Faixa-etária</Txt>
     <View style={styles.ageFields}>
      <Field label="Idade inicial" placeholder="De (anos)" value={draft.minimumAge} keyboardType="number-pad" onChangeText={value=>update('minimumAge',value)} style={[styles.field,{flex:1}]}/>
      <Field label="Idade final" placeholder="Até (anos)" value={draft.maximumAge} keyboardType="number-pad" onChangeText={value=>update('maximumAge',value)} style={[styles.field,{flex:1}]}/>
     </View>
    </View>
    {field('description','Descrição','Ex.: apresente a atividade e o que os participantes precisam saber.',{label:'Descrição',multiline:true,maxLength:5000,style:styles.description})}
   </>}
   {step===2&&<>
    {field('date','Data','AAAA-MM-DD')}
    {field('time','Horário','HH:MM')}
    {field('address','Local da atividade','Nome do espaço ou endereço')}
    {field('capacity','Vagas','Opcional',{label:'Vagas',keyboardType:'number-pad'})}
    {field('latitude','Latitude','Opcional')}
    {field('longitude','Longitude','Opcional')}
   </>}
   {step===3&&<>
    <View style={[s.panel,{gap:8}]}>
     <Txt heading style={{fontSize:20}}>{draft.title}</Txt>
     <Txt>{categoryFor(draft.category).name} • {draft.date.split('-').reverse().join('/')} às {draft.time}</Txt>
     <Txt>{draft.address}</Txt>
     <Txt>{draft.capacity.trim()?draft.capacity+' vagas':'Vagas sem limite'}</Txt>
     {draft.description.trim()!==''&&<Txt>{draft.description}</Txt>}
    </View>
    <ProfilePhotoField variant="activity" value={draft.imageUrl} onChange={value=>update('imageUrl',value)}/>
   </>}
   {error!==''&&<Txt style={{color:'#BF3329'}} accessibilityLiveRegion="polite">{error}</Txt>}
   <Button title={step<3?'Avançar':item?'Salvar alterações':'Publicar atividade'} onPress={next} disabled={pending} style={{minHeight:56,marginTop:4}}/>
   {step>1&&<Button title="Voltar à etapa anterior" onPress={()=>{setError('');setStep(n=>n-1);}} tone="text" disabled={pending}/>}
   {item&&(confirmRemove?<View style={[s.panel,{gap:10}]}>
    <Txt>Excluir a atividade e suas inscrições?</Txt>
    <Button title="Confirmar exclusão" onPress={()=>submit(async()=>{await app.removeInstitutionActivity(item.id);replace('/institution/calendar');})} disabled={pending}/>
    <Button title="Manter atividade" tone="text" onPress={()=>setConfirmRemove(false)} disabled={pending}/>
   </View>:<Button title="Excluir atividade" tone="text" onPress={()=>setConfirmRemove(true)} disabled={pending}/>)}
  </View>
 </Frame>;
}

const styles=StyleSheet.create({
 count:{fontSize:11,color:c.orangeDark,backgroundColor:'#FCF0EA',paddingHorizontal:10,borderRadius:20},
 backdrop:{backgroundColor:'#EEEAE8'},
 sheetFrame:{paddingHorizontal:0,paddingTop:48,paddingBottom:0},
 sheet:{backgroundColor:'white',borderTopLeftRadius:34,borderTopRightRadius:34,flexGrow:1,paddingHorizontal:24,paddingTop:14,paddingBottom:24,gap:16},
 handle:{alignSelf:'center',height:4,width:40,borderRadius:4,backgroundColor:'#D8D3D0',marginBottom:6},
 heading:{flex:1,flexShrink:1,fontSize:24,lineHeight:31,color:'#210901'},
 copy:{color:'#655852',lineHeight:22},
 progress:{gap:8,marginVertical:8},
 track:{flex:1,height:4,borderRadius:3,backgroundColor:'#E9E4E1'},
 fieldGroup:{gap:7},
 label:{color:'#210901',fontFamily:f.semibold},
 field:{minHeight:52,borderRadius:16,borderColor:'#E9E4E1',backgroundColor:'#F5F4F4'},
 select:{minHeight:52,borderRadius:16,borderWidth:1,borderColor:'#E9E4E1',backgroundColor:'#F5F4F4',paddingHorizontal:16,alignItems:'center',justifyContent:'space-between',flexDirection:'row'},
 description:{height:104,textAlignVertical:'top',paddingTop:14},
 ageFields:{flexDirection:'row',gap:8},
 choices:{flexDirection:'row',flexWrap:'wrap',gap:8},
});
