import {Image as ExpoImage} from 'expo-image';
import React,{useState} from 'react';
import {View,Image,StyleSheet,Pressable,ScrollView} from 'react-native';
import {useLocalSearchParams} from 'expo-router';
import {Frame,Logo,Txt,Button,Field,Header,Avatar,go,replace} from '../components/ui';
import {useDemo} from '../context/DemoContext';
import {assets} from '../data/mock';
import {WelcomeCollage} from '../components/WelcomeCollage';
import {colors as c,fonts as f} from '../theme';
export function WelcomeScreen(){
 return <Frame contentStyle={{paddingHorizontal:10,paddingTop:56,paddingBottom:56,justifyContent:'space-between'}}>
  <WelcomeCollage/>
  <View style={{gap:16}}>
   <View style={{gap:12,paddingHorizontal:10}}>
    <Txt heading style={{fontSize:30,lineHeight:42,letterSpacing:-.6,color:'#24262B',textAlign:'center'}}>Seu próximo movimento começa aqui.</Txt>
    <Txt style={{fontSize:14,lineHeight:19.6,color:'#656565',textAlign:'center'}}>Descubra esportes, atividades de lazer e parques em São Caetano do Sul. Perto de você, no seu ritmo.</Txt>
   </View>
   <View style={{gap:10}}>
    <Button title="Entrar" tone="blue" textStyle={{fontSize:17,lineHeight:23.8,letterSpacing:-.34}} style={{backgroundColor:"#2D6EFF",minHeight:39.8,paddingVertical:8}} onPress={()=>go('/login')}/>
    <Button title="Realizar Cadastro" textStyle={{fontSize:17,lineHeight:23.8,letterSpacing:-.34}} style={{backgroundColor:"#F95F2B",minHeight:39.8,paddingVertical:8}} onPress={()=>go('/register')}/>
   </View>
   <Button title="cadastre-se como instituição" tone="text" textStyle={{fontFamily:"PlusJakartaSans_400Regular",fontSize:13,lineHeight:18.2,color:"#AB380D"}} style={{minHeight:27,paddingVertical:0}} onPress={()=>go('/register-institution')}/>
  </View>
 </Frame>;
}
export function LoginScreen(){
 const params=useLocalSearchParams<{role?:string}>();const demo=useDemo();const institution=params.role==='institution';
 const [email,setEmail]=useState('');const [password,setPassword]=useState('');
 return <Frame contentStyle={{paddingHorizontal:0,paddingTop:150,paddingBottom:0,backgroundColor:'#F76029'}}><View style={{flex:1,minHeight:702,backgroundColor:'white',borderTopLeftRadius:30,borderTopRightRadius:20,paddingHorizontal:10,paddingVertical:40,justifyContent:'space-between'}}>
 <View style={{gap:24}}><Logo aspectRatio={269/65}/><View style={{gap:16}}>
 <Txt heading style={{fontSize:36,lineHeight:46.8,letterSpacing:-.72,color:'#210901'}}>Que bom{'\n'}te ver de novo!</Txt>
 <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholderTextColor="#919191" style={styles.loginField}/>
 <View style={{gap:4}}><Field label="Senha" value={password} onChangeText={setPassword} secureTextEntry placeholderTextColor="#919191" style={styles.loginField}/><Pressable accessibilityRole="button" onPress={()=>go('/forgot-password')} style={{paddingHorizontal:18,paddingVertical:4}}><Txt heading style={{fontSize:12,lineHeight:16.8,letterSpacing:-.24,color:'#919191'}}>Esqueceu sua senha?</Txt></Pressable></View>
 <Button title="Entrar" tone="blue" style={{backgroundColor:'#2D6EFF',minHeight:44,padding:8,borderRadius:20}} textStyle={{fontSize:20,lineHeight:28,letterSpacing:-.4}} onPress={()=>{demo.setRole(institution?'institution':'participant');replace(institution?'/institution/home':'/home');}}/>
 </View></View>
 <Button title="cadastre-se como instituição" tone="text" style={{height:27,minHeight:27,paddingVertical:0}} textStyle={{fontFamily:'PlusJakartaSans_400Regular',fontSize:13,lineHeight:18.2,color:'#AB380D'}} onPress={()=>go('/register-institution')}/>
 </View></Frame>;
}
export function ForgotPasswordScreen(){
 const [sent,setSent]=useState(false);const [email,setEmail]=useState('');
 return <Frame style={{backgroundColor:c.blue}} contentStyle={{paddingHorizontal:0,paddingTop:100,paddingBottom:0}}><View style={styles.authSheet}><Logo aspectRatio={269/65}/><View style={{gap:12,marginTop:65}}><Txt heading style={styles.title}>{sent?'Confira seu e-mail':'Esqueceu a senha?'}</Txt><Txt style={{fontSize:13,color:c.muted}}>{sent?'Esta é uma simulação de recuperação. Nenhum e-mail foi enviado.':'Entre com seu email para solicitar uma nova senha.'}</Txt>{!sent&&<Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"/>}<Button title={sent?'Voltar para entrar':'Solicitar nova senha'} tone="blue" onPress={()=>sent?replace('/login'):setSent(true)}/><Button title="Voltar" tone="text" onPress={()=>replace('/login')}/></View></View></Frame>;
}
export function RegisterScreen({institution=false}:{institution?:boolean}){
 const demo=useDemo();const [name,setName]=useState('');const [photo,setPhoto]=useState(false);
 const fields=<><Pressable accessibilityRole="button" accessibilityLabel="Selecionar foto demonstrativa" onPress={()=>setPhoto(!photo)} style={styles.photoPicker}>{photo?<Avatar size={78}/>:<ExpoImage source={require('../../assets/figma/icons/profile-plus.svg')} style={{width:78,height:78}} contentFit="contain"/>}<View style={{gap:4}}><Txt heading style={{fontSize:16,lineHeight:22.4,letterSpacing:-.32,color:'#3B3B3B'}}>Selecione uma foto de perfil</Txt><Txt heading style={{fontSize:12,lineHeight:16.8,letterSpacing:-.24,color:'#919191'}}>{institution?'De preferência a logo da sua instituição':'De preferência uma selfie'}</Txt></View></Pressable>
 <Field label={institution?'Nome da instituição':'Nome e sobrenome'} value={name} onChangeText={setName} placeholderTextColor="#919191" style={styles.registerField}/>
 {institution?<><Field label="CNPJ da instituição" keyboardType="numeric" placeholderTextColor="#919191" style={styles.registerField}/><Field label="Nome do responsável" placeholderTextColor="#919191" style={styles.registerField}/></>:<Field label="Telefone" keyboardType="phone-pad" placeholderTextColor="#919191" style={styles.registerField}/>}
 <Field label="Email" keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#919191" style={styles.registerField}/>
 {institution&&<Field label="Endereço da instituição" placeholderTextColor="#919191" style={styles.registerField}/>}
 <Field label="Senha" secureTextEntry placeholderTextColor="#919191" style={styles.registerField}/></>;
 return <Frame contentStyle={{paddingHorizontal:10,paddingTop:institution?99:100,paddingBottom:40,gap:60}}>
 <Logo aspectRatio={269/65}/><View style={{gap:18}}><View style={{gap:8}}><Txt heading style={{fontSize:36,lineHeight:46.8,letterSpacing:-.72,color:'#210901'}}>{institution?'Ficamos felizes em ter você aqui':'Ficamos felizes em ver você aqui'}</Txt><Txt style={{fontFamily:'PlusJakartaSans_400Regular',fontSize:18,lineHeight:23.4,letterSpacing:-.36,color:'#555'}}>{institution?'Preencha os campos abaixo e entre em uma nova era!':'Preencha os campos abaixo para criar sua conta e começar a usar o SancaFlow.'}</Txt></View>
 {institution?<ScrollView style={{height:346,flexGrow:0}} contentContainerStyle={{gap:18}} showsVerticalScrollIndicator={false}>{fields}</ScrollView>:<View style={{gap:18}}>{fields}</View>}
 <Button title={institution?'Próximo':'Entrar'} tone="blue" textStyle={{fontSize:20,lineHeight:28,letterSpacing:-.4}} style={{backgroundColor:'#2D6EFF',minHeight:44,paddingVertical:8,borderRadius:20}} onPress={()=>{demo.setName(name.trim()||(institution?'SCS Sharks':'Marrony Oliveira'));demo.setRole(institution?'institution':'participant');demo.setAvatar(photo);go(institution?'/institution/onboarding':'/onboarding/interests');}}/>
 </View></Frame>;
}
const styles=StyleSheet.create({
 registerField:{height:40,borderColor:"#FFB194",borderRadius:18,paddingHorizontal:18,paddingVertical:10,fontFamily:f.heading,fontSize:14,lineHeight:19.6,letterSpacing:-.28},
 loginField:{height:40,borderColor:"#FFB194",borderRadius:20,paddingHorizontal:18,paddingVertical:10,fontFamily:f.heading,fontSize:14,lineHeight:19.6,letterSpacing:-.28},
 collage:{height:405,marginTop:12,position:'relative'},
 photo:{position:'absolute',resizeMode:'contain'},
 authSheet:{flex:1,backgroundColor:'white',borderTopLeftRadius:28,borderTopRightRadius:28,padding:12,paddingTop:35,paddingBottom:20,minHeight:650},
 title:{fontSize:26,lineHeight:35,letterSpacing:-.52},
 photoPicker:{borderWidth:1,borderColor:'#FFB194',padding:18,borderRadius:18,flexDirection:'row',gap:10,alignItems:'center',overflow:'hidden'},
 plus:{width:66,height:66,borderRadius:33,backgroundColor:c.orange,alignItems:'center',justifyContent:'center'},
});
