import React,{useState} from 'react';
import {View,StyleSheet,Pressable,ScrollView,useWindowDimensions} from 'react-native';
import {useLocalSearchParams} from 'expo-router';
import {Frame,Logo,Txt,Button,Field,Header,go,replace} from '../components/ui';
import {useApp} from '../context/AppContext';
import {api} from '../data/api';
import {useSubmit} from '../hooks/use-submit';
import {ProfilePhotoField} from '../components/ProfilePhotoField';
import {WelcomeCollage} from '../components/WelcomeCollage';
import {colors as c,fonts as f} from '../theme';
export function WelcomeScreen(){
 const {width,height}=useWindowDimensions();
 const titleSize=Math.min(30,(Math.min(width,440)-42)/12.6);
 const compact=height<680;
 return <Frame scroll={false} contentStyle={{paddingHorizontal:12,paddingTop:8,paddingBottom:compact?4:14,gap:10}}>
  <WelcomeCollage/>
  <View style={{gap:compact?8:14}}>
   <View style={{gap:compact?4:8,paddingHorizontal:6}}>
    <Txt heading style={{fontSize:titleSize,lineHeight:titleSize*1.22,letterSpacing:-.6,color:'#24262B',textAlign:'center'}}>{'Seu próximo movimento\ncomeça aqui.'}</Txt>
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
export function LoginScreen({institution=false}:{institution?:boolean}){
 const app=useApp();const {submit,pending,error}=useSubmit();
 const [email,setEmail]=useState('');const [password,setPassword]=useState('');
 return <Frame contentStyle={{paddingHorizontal:0,paddingTop:150,paddingBottom:0,backgroundColor:'#F76029'}}><View style={{flex:1,minHeight:702,backgroundColor:'white',borderTopLeftRadius:30,borderTopRightRadius:20,paddingHorizontal:10,paddingVertical:40,justifyContent:'space-between'}}>
 <View style={{gap:24}}><Logo aspectRatio={269/65}/><View style={{gap:16}}>
 {institution&&<Txt heading style={{color:c.blue}}>Acesso da instituição</Txt>}
 <Txt heading style={{fontSize:36,lineHeight:46.8,letterSpacing:-.72,color:'#210901'}}>Que bom{'\n'}te ver de novo!</Txt>
 <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholderTextColor="#919191" style={styles.loginField}/>
 <View style={{gap:4}}><Field label="Senha" value={password} onChangeText={setPassword} secureTextEntry placeholderTextColor="#919191" style={styles.loginField}/><Pressable accessibilityRole="button" onPress={()=>go('/forgot-password')} style={{paddingHorizontal:18,paddingVertical:4}}><Txt heading style={{fontSize:12,lineHeight:16.8,letterSpacing:-.24,color:'#919191'}}>Esqueceu sua senha?</Txt></Pressable></View>
 {error!==''&&<Txt accessibilityLiveRegion="polite">{error}</Txt>}
 <Button title="Entrar" tone="blue" style={{backgroundColor:'#2D6EFF',minHeight:44,padding:8,borderRadius:20}} textStyle={{fontSize:20,lineHeight:28,letterSpacing:-.4}} disabled={pending} onPress={()=>submit(async()=>{const user=await app.login(email.trim(),password,institution);replace(user.role==='institution'?'/institution/home':'/home');})}/>
 </View></View>
 {!institution&&<Button title="Entrar como instituição" tone="text" onPress={()=>go('/institution/login')}/>}
 <Button title="cadastre-se como instituição" tone="text" style={{height:27,minHeight:27,paddingVertical:0}} textStyle={{fontFamily:'PlusJakartaSans_400Regular',fontSize:13,lineHeight:18.2,color:'#AB380D'}} onPress={()=>go('/register-institution')}/>
 </View></Frame>;
}
export function ForgotPasswordScreen(){
 const {token}=useLocalSearchParams<{token?:string}>();
 const [sent,setSent]=useState(false);const [email,setEmail]=useState('');const [password,setPassword]=useState('');
 const {submit,pending,error}=useSubmit();
 return <Frame style={{backgroundColor:c.blue}} contentStyle={{paddingHorizontal:0,paddingTop:100,paddingBottom:0}}><View style={styles.authSheet}><Logo aspectRatio={269/65}/><View style={{gap:12,marginTop:65}}><Txt heading style={styles.title}>{sent?(token?'Senha atualizada':'Confira seu e-mail'):token?'Redefinir senha':'Esqueceu a senha?'}</Txt><Txt style={{fontSize:13,color:c.muted}}>{sent?(token?'Entre com sua nova senha.':'Se o e-mail estiver cadastrado, você receberá instruções.'):token?'Escolha uma nova senha.':'Entre com seu email para solicitar uma nova senha.'}</Txt>{!sent&&(token?<Field label="Nova senha" value={password} onChangeText={setPassword} secureTextEntry/>:<Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"/>)}{error!==''&&<Txt accessibilityLiveRegion="polite">{error}</Txt>}<Button title={sent?'Voltar para entrar':token?'Salvar nova senha':'Solicitar nova senha'} tone="blue" disabled={pending} onPress={()=>sent?replace('/login'):submit(async()=>{if(token)await api.resetPassword(token,password);else await api.forgotPassword(email.trim());setSent(true);})}/><Button title="Voltar" tone="text" onPress={()=>replace('/login')}/></View></View></Frame>;
}
export function RegisterScreen({institution=false}:{institution?:boolean}){
 const app=useApp();const [name,setName]=useState('');const {submit,pending,error}=useSubmit();
 const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [phone,setPhone]=useState('');
 const [avatarUrl,setAvatarUrl]=useState<string>();
 const [document,setDocument]=useState('');const [responsibleName,setResponsibleName]=useState('');const [address,setAddress]=useState('');
 const fields=<><ProfilePhotoField value={avatarUrl} onChange={setAvatarUrl}/>
 <Field label={institution?'Nome da instituição':'Nome e sobrenome'} value={name} onChangeText={setName} placeholderTextColor="#919191" style={styles.registerField}/>
 {institution?<><Field label="CNPJ da instituição" value={document} onChangeText={setDocument} keyboardType="numeric" placeholderTextColor="#919191" style={styles.registerField}/><Field label="Nome do responsável" value={responsibleName} onChangeText={setResponsibleName} placeholderTextColor="#919191" style={styles.registerField}/></>:<Field label="Telefone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholderTextColor="#919191" style={styles.registerField}/>}
 <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#919191" style={styles.registerField}/>
 {institution&&<Field label="Endereço da instituição" value={address} onChangeText={setAddress} placeholderTextColor="#919191" style={styles.registerField}/>}
 <Field label="Senha" value={password} onChangeText={setPassword} secureTextEntry placeholderTextColor="#919191" style={styles.registerField}/></>;
 return <Frame contentStyle={{paddingHorizontal:10,paddingTop:institution?99:100,paddingBottom:40,gap:60}}>
 <Logo aspectRatio={269/65}/><View style={{gap:18}}><View style={{gap:8}}><Txt heading style={{fontSize:36,lineHeight:46.8,letterSpacing:-.72,color:'#210901'}}>{institution?'Ficamos felizes em ter você aqui':'Ficamos felizes em ver você aqui'}</Txt><Txt style={{fontFamily:'PlusJakartaSans_400Regular',fontSize:18,lineHeight:23.4,letterSpacing:-.36,color:'#555'}}>{institution?'Preencha os campos abaixo e entre em uma nova era!':'Preencha os campos abaixo para criar sua conta e começar a usar o SancaFlow.'}</Txt></View>
 {institution?<ScrollView style={{height:346,flexGrow:0}} contentContainerStyle={{gap:18}} showsVerticalScrollIndicator={false}>{fields}</ScrollView>:<View style={{gap:18}}>{fields}</View>}
 {error!==''&&<Txt accessibilityLiveRegion="polite">{error}</Txt>}
 <Button title={institution?'Próximo':'Entrar'} tone="blue" textStyle={{fontSize:20,lineHeight:28,letterSpacing:-.4}} style={{backgroundColor:'#2D6EFF',minHeight:44,paddingVertical:8,borderRadius:20}} disabled={pending} onPress={()=>submit(async()=>{await app.register({name:name.trim(),email:email.trim(),password,avatarUrl,role:institution?'institution':'participant',...(institution?{document,responsibleName,address}:{phone})});replace(institution?'/institution/onboarding':'/onboarding/interests');})}/>
 </View></Frame>;
}
const styles=StyleSheet.create({
 registerField:{height:40,borderColor:"#FFB194",borderRadius:18,paddingHorizontal:18,paddingVertical:10,fontFamily:f.heading,fontSize:14,lineHeight:19.6,letterSpacing:-.28},
 loginField:{height:40,borderColor:"#FFB194",borderRadius:20,paddingHorizontal:18,paddingVertical:10,fontFamily:f.heading,fontSize:14,lineHeight:19.6,letterSpacing:-.28},
 collage:{height:405,marginTop:12,position:'relative'},
 photo:{position:'absolute',resizeMode:'contain'},
 authSheet:{flex:1,backgroundColor:'white',borderTopLeftRadius:28,borderTopRightRadius:28,padding:12,paddingTop:35,paddingBottom:20,minHeight:650},
 title:{fontSize:26,lineHeight:35,letterSpacing:-.52},
 plus:{width:66,height:66,borderRadius:33,backgroundColor:c.orange,alignItems:'center',justifyContent:'center'},
});
