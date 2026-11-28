import React,{useEffect,useState} from 'react';
import {View,Linking,Pressable,Modal,StyleSheet} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useLocalSearchParams} from 'expo-router';
import {Frame,Txt,Button,Header,Field,CategoryIcon,EmptyState,go,replace,s} from '../components/ui';
import {ActivityMeta,InstitutionBadge} from '../components/ActivityCard';
import {FigmaImage} from '../components/FigmaImage';
import {SettingsRows} from './ParticipantScreens';
import {useApp} from '../context/AppContext';
import {categoryFor,type Activity} from '../data/mock';
import {api,ApiError} from '../data/api';
import {hasCoordinates} from '../data/coordinates';
import {useSubmit} from '../hooks/use-submit';
import {ProfilePhotoField} from '../components/ProfilePhotoField';
import {colors as c,fonts as f} from '../theme';
export function ActivityScreen(){
 const {id}=useLocalSearchParams<{id:string}>();const app=useApp();
 const [detail,setDetail]=useState<Activity>();
 const [detailError,setDetailError]=useState('');
 const [attempt,setAttempt]=useState(0);
 const {submit,pending,error,setError}=useSubmit();
 const [confirm,setConfirm]=useState(false);const [review,setReview]=useState(false);const [rating,setRating]=useState(0);const [rated,setRated]=useState(false);
 useEffect(()=>{
  if(!id)return;
  let current=true;
  api.activity(id).then(
   value=>{if(current)setDetail(value);},
   failure=>{if(current)setDetailError(failure instanceof ApiError&&failure.status===404?'Atividade não encontrada.':failure.message);},
  );
  return ()=>{current=false;};
 },[id,attempt]);
 const item=app.items.find(a=>a.id===id)??(detail?.id===id?detail:undefined);
 if(!item&&id&&detailError)return <Frame><Header title="Atividade"/><EmptyState title={detailError} description="Verifique a conexão ou volte para a lista." action="Tentar novamente" onAction={()=>{setDetailError('');setAttempt(value=>value+1);}}/></Frame>;
 if(!item&&id)return <Frame><Header title="Atividade"/><Txt>Carregando atividade…</Txt></Frame>;
 if(!item)return <Frame><Header title="Atividade"/><EmptyState title="Atividade não encontrada" description="Volte para explorar outras atividades." action="Explorar" onAction={()=>replace('/explore')}/></Frame>;
 const enrolled=app.enrollmentIds.includes(item.id);const category=categoryFor(item.category);
 return <Frame contentStyle={{paddingHorizontal:12,paddingBottom:32}}><Header title={item.type==='Instituições'?'Instituição':item.type==='Parques'?'Local esportivo':'Detalhes da atividade'}/><FigmaImage source={item.image} label={item.title} style={{width:'100%',aspectRatio:369/285,borderRadius:28}}/><View style={[s.row,{marginTop:22}]}><InstitutionBadge item={item}/><View><Txt style={{fontSize:12,color:c.muted}}>{category.name}</Txt><Txt style={{fontFamily:f.semibold}}>{item.institution}</Txt></View></View><Txt heading style={[s.sectionTitle,{marginVertical:20}]}>{item.title}</Txt><ActivityMeta item={item}/><View style={{gap:18,marginVertical:28}}><Txt heading style={{fontSize:20}}>Sobre {item.type==='Atividades'?'a atividade':'o local'}</Txt><Txt style={{color:c.muted,lineHeight:23}}>{item.description}</Txt><View style={s.panel}><Txt style={{fontFamily:f.semibold}}>Quando acontece</Txt><Txt style={{color:c.muted,marginTop:8}}>{item.schedule}</Txt></View><View style={s.panel}><Txt style={{fontFamily:f.semibold}}>Onde encontrar</Txt><Txt style={{color:c.muted,marginTop:8}}>{item.address}</Txt>{hasCoordinates(item)&&<Button title="Como chegar" tone="text" onPress={()=>submit(async()=>{try{await Linking.openURL('https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(item.latitude+','+item.longitude));}catch{throw new Error('Não foi possível abrir o mapa.');}})}/>}</View>{!confirm&&!review&&error!==''&&<Txt accessibilityLiveRegion="polite">{error}</Txt>}</View>{app.role==='participant'&&item.type==='Atividades'&&<><Button title={enrolled?'Cancelar inscrição':'Inscrever-se'} onPress={()=>{setError('');setConfirm(true);}}/><Button title={rated?'Avaliação registrada':'Avaliar atividade'} tone="outline" style={{marginTop:12}} onPress={()=>{setError('');setReview(true);}}/></>}<Button title="Voltar às atividades" tone="text" onPress={()=>replace(app.role==='institution'?'/institution/home':'/home')}/><Modal visible={confirm||review} transparent animationType="fade" onRequestClose={()=>{setConfirm(false);setReview(false);}}><View style={styles.scrim}><View style={styles.dialog}><Txt heading style={{fontSize:22,lineHeight:31}}>{review?'Como foi a sua experiência?':enrolled?'Cancelar participação?':'Participar desta atividade?'}</Txt><Txt style={s.muted}>{review?item.title:'Sua participação será atualizada no SancaFlow.'}</Txt>{review&&<View style={[s.row,{justifyContent:'center',gap:6}]}>{[1,2,3,4,5].map(star=><Pressable key={star} accessibilityRole="button" accessibilityLabel={star+' estrelas'} onPress={()=>setRating(star)} style={{padding:6}}><Ionicons name={star<=rating?'star':'star-outline'} size={28} color={c.orange}/></Pressable>)}</View>}{error!==''&&<Txt accessibilityLiveRegion="polite">{error}</Txt>}<Button title={review?'Salvar avaliação':enrolled?'Confirmar cancelamento':'Confirmar inscrição'} disabled={pending||(review&&rating===0)} onPress={()=>submit(async()=>{if(review){await app.saveReview(item.id,rating);setRated(true);setReview(false);}else{await app.updateEnrollment(item.id,!enrolled);setConfirm(false);}})}/><Button title="Voltar" tone="text" onPress={()=>{setConfirm(false);setReview(false);}}/></View></View></Modal></Frame>;
}
export function SettingsScreen(){
 const app=useApp();
 return <Frame><Header title="Configurações"/><SettingsRows/><Button title="Sair" tone="text" style={{marginTop:32}} onPress={()=>{app.signOut('/');replace('/');}}/></Frame>;
}
export function EditProfileScreen(){
 const app=useApp();
 const [name,setName]=useState(app.name);
 const [email,setEmail]=useState(app.user?.email??'');
 const [phone,setPhone]=useState(app.user?.phone??'');
 const [address,setAddress]=useState(app.user?.address??'');
 const [photo,setPhoto]=useState<string>();
 const avatarUrl=photo??app.user?.avatarUrl??undefined;
 const [saved,setSaved]=useState(false);
 const {submit,pending,error}=useSubmit();
 return <Frame contentStyle={{gap:14,paddingBottom:32}}><Header title="Editar meus dados"/><ProfilePhotoField value={avatarUrl} onChange={setPhoto}/><Field label={app.role==='institution'?'Nome da instituição':'Nome e sobrenome'} value={name} onChangeText={setName}/><Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"/><Field label="Telefone" value={phone} onChangeText={setPhone} keyboardType="phone-pad"/>{app.role==='institution'&&<Field label="Endereço" value={address} onChangeText={setAddress}/>}<Button title="Salvar alterações" disabled={pending} onPress={()=>submit(async()=>{setSaved(false);await app.updateProfile({name:name.trim(),email:email.trim(),phone,...(photo&&{avatarUrl:photo}),...(app.role==='institution'&&{address})});setSaved(true);})}/>{error!==''&&<Txt accessibilityLiveRegion="polite">{error}</Txt>}{saved&&<Txt style={{color:'#14835F',textAlign:'center'}}>Alterações salvas.</Txt>}{app.role==='participant'&&<Button title="Alterar interesses" tone="outline" onPress={()=>go('/onboarding/interests')}/>}<Button title="Configurações" tone="text" onPress={()=>go('/settings')}/></Frame>;
}
export function InfoScreen(){
 const {topic='Sobre'}=useLocalSearchParams<{topic:string}>();
 return <Frame><Header title={topic}/>{topic==='Ajuda'?<><Txt heading style={s.sectionTitle}>Como podemos ajudar?</Txt>{[['Como encontro uma atividade?','Abra Explorar, use os filtros e selecione um marcador.'],['Como acompanho minha participação?','As atividades selecionadas aparecem em Meu Perfil.'],['Como funciona esta versão?','Cadastros, inscrições e alterações de perfil são registrados no SancaFlow.']].map(([title,body])=><View key={title} style={[s.panel,{marginTop:18,gap:8}]}><Txt style={{fontFamily:f.semibold}}>{title}</Txt><Txt style={s.muted}>{body}</Txt></View>)}</>:<><Txt heading style={s.sectionTitle}>Seu próximo movimento começa aqui.</Txt><Txt style={{color:c.muted,lineHeight:24,marginTop:20}}>O SancaFlow conecta pessoas a esportes, atividades de lazer e espaços públicos de São Caetano do Sul.</Txt><Txt style={{color:c.muted,lineHeight:24,marginTop:20}}>Projeto acadêmico • USCS{'\n'}Análise e Desenvolvimento de Sistemas{'\n'}Versão 1.0</Txt></>}</Frame>;
}
const styles=StyleSheet.create({
 scrim:{flex:1,backgroundColor:'#0008',justifyContent:'center',alignItems:'center',padding:24},
 dialog:{backgroundColor:'white',borderRadius:28,padding:24,width:'100%',maxWidth:400,gap:18},
});
