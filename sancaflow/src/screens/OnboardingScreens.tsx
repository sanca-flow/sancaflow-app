import React,{useState} from 'react';
import {View,Pressable,StyleSheet,Modal} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {Frame,Txt,Button,Field,CategoryIcon,Logo,go,replace,s} from '../components/ui';
import NativeMap from '../components/NativeMap';
import {useSubmit} from '../hooks/use-submit';
import {authorizeLocation,useLocationPermission} from '../hooks/use-location-permission';
import {useApp} from '../context/AppContext';
import {colors as c,fonts as f} from '../theme';
function Progress({step}:{step:number}){
 return <View style={{gap:9,marginBottom:28}}><Txt style={{color:c.orangeDark,fontSize:12}}>{step} de 3</Txt><View style={{flexDirection:'row',gap:5}}>{[1,2,3].map(n=><View key={n} style={{flex:1,height:4,borderRadius:2,backgroundColor:n<=step?c.orange:'#E6E6E6'}}/>)}</View></View>;
}
export function InterestsScreen(){
 const app=useApp();
 const {name,categories}=app;const [draft,setDraft]=useState<string[]>();const interests=draft??app.interests;
 const {submit,pending,error}=useSubmit();
 return <Frame contentStyle={{paddingTop:40,paddingBottom:24}}><Progress step={1}/><Txt heading style={s.sectionTitle}>Olá, {name.split(' ')[0]}!</Txt><Txt style={{color:c.muted,marginTop:12,marginBottom:28}}>Escolha o que você gosta de praticar. Você pode mudar seus interesses depois.</Txt><View style={styles.choices}><Txt heading style={{fontSize:20,marginBottom:16}}>Selecione seus interesses</Txt><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{categories.slice(0,10).map(cat=><Pressable key={cat.id} accessibilityRole="checkbox" accessibilityLabel={cat.name} accessibilityState={{checked:interests.includes(cat.id)}} onPress={()=>setDraft(interests.includes(cat.id)?interests.filter(id=>id!==cat.id):[...interests,cat.id])} style={[styles.choice,{borderColor:interests.includes(cat.id)?c.blue:'transparent'}]}><CategoryIcon id={cat.id} size={36}/><Txt style={{fontSize:12,flex:1}}>{cat.name}</Txt>{interests.includes(cat.id)&&<Ionicons name="checkmark" size={16} color={c.blue}/>}</Pressable>)}</View></View><View style={{marginTop:'auto',paddingTop:28,gap:8}}><Button title={interests.length?'Continuar com '+interests.length+' interesses':'Continuar'} disabled={pending} onPress={()=>submit(async()=>{await app.saveInterests(interests);go('/onboarding/location');})}/>{error!==''&&<Txt>{error}</Txt>}<Button title="Pular por enquanto" tone="text" onPress={()=>go('/onboarding/location')}/></View></Frame>;
}
export function LocationScreen(){
 const app=useApp();const [manual,setManual]=useState(false);const {submit,pending,error}=useSubmit();
 return <Frame contentStyle={{paddingTop:40,paddingBottom:24}}><Progress step={2}/><View style={styles.mapPreview}><NativeMap items={[]} preview/><View style={styles.locationPin}><Ionicons name="location-outline" size={40} color={c.orange}/></View><View style={styles.city}><Txt style={{fontFamily:f.semibold,fontSize:12}}>São Caetano do Sul</Txt></View></View><Txt heading style={[s.sectionTitle,{fontSize:28,lineHeight:38,marginTop:36}]}>Encontre atividades perto de você</Txt><Txt style={{color:c.muted,marginVertical:18}}>Use sua localização para descobrir opções na sua região e facilitar a busca no mapa.</Txt><View style={[s.panel,s.row]}><Ionicons name="shield-checkmark-outline" size={22} color={c.orange}/><Txt style={{fontSize:12,color:c.muted,flex:1}}>É opcional. Você pode continuar sem compartilhar e alterar isso depois.</Txt></View><View style={{marginTop:'auto',paddingTop:34,gap:10}}><Button title="Continuar sem usar localização" onPress={()=>go('/onboarding/ready')}/><Button title="Escolher cidade manualmente" tone="outline" onPress={()=>setManual(true)}/><Txt style={{fontSize:10,color:c.muted,textAlign:'center'}}>A busca mostra as atividades cadastradas em São Caetano do Sul.</Txt></View><Modal visible={manual} transparent animationType="slide" onRequestClose={()=>setManual(false)}><View style={styles.scrim}><View style={styles.sheet}><Txt heading style={s.sectionTitle}>Escolha sua cidade</Txt><Field label="Cidade" value="São Caetano do Sul" editable={false}/><Txt style={{color:c.muted}}>Salve São Caetano do Sul como sua cidade de referência.</Txt><Button title="Continuar com São Caetano do Sul" disabled={pending} onPress={()=>submit(async()=>{await app.updateProfile({locationLabel:'São Caetano do Sul'});setManual(false);go('/onboarding/ready');})}/>{error!==''&&<Txt>{error}</Txt>}<Button title="Voltar" tone="text" onPress={()=>setManual(false)}/></View></View></Modal></Frame>;
}
export function ReadyScreen(){
 const {name,interests,categories}=useApp();
 const {granted}=useLocationPermission();const {submit,pending,error}=useSubmit();
 return <Frame contentStyle={{paddingTop:40,paddingBottom:38}}><Progress step={3}/><View style={{alignItems:'center',paddingVertical:48}}><View style={styles.checkOuter}><View style={styles.check}><Ionicons name="checkmark" size={44} color="white"/></View></View></View><Txt heading style={{fontSize:28,lineHeight:38,textAlign:'center',marginTop:25}}>Tudo pronto, {name.split(' ')[0]}!</Txt><Txt style={{color:c.muted,textAlign:'center',marginTop:18}}>Agora é só encontrar uma atividade que combine com você.</Txt><View style={styles.summary}>{interests.slice(0,3).map(id=><View key={id} style={{alignItems:'center',gap:10}}><CategoryIcon id={id}/><Txt style={{fontSize:12,color:c.muted}}>{categories.find(cat=>cat.id===id)?.name.toLowerCase()}</Txt></View>)}</View><View style={{marginTop:'auto',paddingTop:30,gap:12}}><Txt style={{fontSize:12,color:c.muted,textAlign:'center'}}>Escolher interesses não faz nenhuma inscrição. Você decide de quais atividades quer participar.</Txt>{!granted&&<Button title="Permitir localização" disabled={pending} onPress={()=>submit(async()=>{if(await authorizeLocation())replace('/home');})}/>}<Button title={granted?'Descobrir atividades':'Continuar sem localização'} tone={granted?'orange':'outline'} onPress={()=>replace('/home')}/>{error!==''&&<Txt accessibilityLiveRegion="polite">{error}</Txt>}</View></Frame>;
}
export function InstitutionOnboardingScreen(){
 const {user,dashboard}=useApp();
 const profileReady=Boolean(user?.avatarUrl&&user.address);
 const published=Boolean(dashboard?.metrics.activityCount);
 const steps=[
  {title:'Conta criada',description:'Seu cadastro já está salvo.',done:true},
  {title:'Revise o perfil da instituição',description:'Confira a foto, o endereço e o contato.',done:profileReady,action:()=>go('/edit-profile')},
  {title:'Publique sua primeira atividade',description:'Defina modalidade, local, data e vagas.',done:published,action:()=>go('/institution/new-activity')},
 ];
 return <Frame contentStyle={{paddingHorizontal:18,paddingTop:24,paddingBottom:38,gap:14}}>
  <Logo style={{width:'82%'}}/>
  <Txt heading style={[s.sectionTitle,{fontSize:28,lineHeight:39,marginTop:32}]}>Vamos movimentar São Caetano?</Txt>
  <Txt style={s.muted}>Sua conta foi criada. Prepare sua instituição para receber os primeiros participantes.</Txt>
  <View style={[s.row,{justifyContent:'space-between',marginTop:28}]}>
   <Txt style={{fontFamily:f.semibold}}>Primeiros passos</Txt>
   <Txt style={{fontSize:11,color:c.blue}}>{steps.filter(step=>step.done).length} de 3 concluído</Txt>
  </View>
  <View style={{gap:10}}>{steps.map(({title,description,done,action},i)=>{
   const content=<>
    <View style={{width:34,height:34,borderRadius:20,backgroundColor:done?c.blue:'#EEF0FF',justifyContent:'center',alignItems:'center'}}>
     {done?<Ionicons name="checkmark" color="white" size={20}/>:<Txt style={{color:c.blue}}>{i+1}</Txt>}
    </View>
    <View style={{flex:1,gap:4}}>
     <Txt style={{fontFamily:f.medium,fontSize:14}}>{title}</Txt>
     <Txt style={{fontSize:12,color:c.muted}}>{description}</Txt>
    </View>
   </>;
   const layout=[s.panel,s.row,{minHeight:68,paddingHorizontal:14}];
   return action?<Pressable key={title} accessibilityRole="button" onPress={action} style={layout}>{content}</Pressable>:
    <View key={title} style={layout}>{content}</View>;
  })}</View>
  <View style={{marginTop:'auto',paddingTop:30,gap:10}}>
   <Button title="Criar primeira atividade" tone="blue" onPress={()=>go('/institution/new-activity')}/>
   <Button title="Ir para o painel" tone="outline" textStyle={{color:c.blue}} onPress={()=>replace('/institution/home')}/>
   <Txt style={{fontSize:11,textAlign:'center',color:c.muted}}>Você pode revisar os dados em Meu Perfil.</Txt>
  </View>
 </Frame>;
}
const styles=StyleSheet.create({
 choices:{backgroundColor:c.panel,padding:10,borderRadius:18},
 choice:{width:'48.7%',minHeight:68,borderRadius:18,borderWidth:1,backgroundColor:'#F3F3F3',padding:8,flexDirection:'row',alignItems:'center',gap:6},
 mapPreview:{height:230,borderRadius:30,overflow:'hidden',marginTop:24},
 locationPin:{position:'absolute',top:65,left:'40%',width:76,height:76,borderRadius:40,backgroundColor:'#FFF3E9',borderWidth:2,borderColor:c.orange,alignItems:'center',justifyContent:'center'},
 city:{position:'absolute',bottom:20,left:30,right:30,padding:9,backgroundColor:'white',borderRadius:22,alignItems:'center'},
 summary:{flexDirection:'row',justifyContent:'space-around',backgroundColor:c.panel,padding:20,borderRadius:60,marginTop:60},
 checkOuter:{width:132,height:132,borderRadius:66,backgroundColor:'#FFF3EC',alignItems:'center',justifyContent:'center'},
 check:{width:88,height:88,borderRadius:44,backgroundColor:c.orange,alignItems:'center',justifyContent:'center'},
 scrim:{flex:1,backgroundColor:'#0007',justifyContent:'flex-end',alignItems:'center'},
 sheet:{width:'100%',maxWidth:480,backgroundColor:'white',padding:24,borderTopLeftRadius:28,borderTopRightRadius:28,gap:20},
});
