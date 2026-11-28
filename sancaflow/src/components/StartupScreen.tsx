import {useEffect,useRef} from 'react';
import {AccessibilityInfo,Animated,Easing,Platform,StyleSheet,View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {Logo} from './ui';

export function StartupScreen({overlay=false}:{overlay?:boolean}){
 const spin=useRef(new Animated.Value(0)).current;
 useEffect(()=>{
  let alive=true;
  const animation=Animated.loop(Animated.timing(spin,{toValue:1,duration:850,easing:Easing.linear,useNativeDriver:Platform.OS!=='web',isInteraction:false}));
  function update(reduced:boolean){animation.stop();spin.setValue(0);if(!reduced)animation.start();}
  AccessibilityInfo.isReduceMotionEnabled().then(value=>{if(alive)update(value);},()=>{if(alive)update(false);});
  const listener=AccessibilityInfo.addEventListener('reduceMotionChanged',update);
  return ()=>{alive=false;animation.stop();listener.remove();};
 },[spin]);

 const rotate=spin.interpolate({inputRange:[0,1],outputRange:['0deg','360deg']});
 return <View accessibilityLabel="Carregando o SancaFlow" accessibilityRole="progressbar" style={[styles.screen,overlay&&styles.overlay]}>
  <Logo style={styles.logo}/>
  <Animated.View style={{transform:[{rotate}]}}>
   <LinearGradient colors={['#FF6835','#365BFF']} style={styles.ring}>
    <View style={styles.center}/>
   </LinearGradient>
  </Animated.View>
 </View>;
}

const styles=StyleSheet.create({
 screen:{flex:1,width:'100%',backgroundColor:'white',justifyContent:'center',alignItems:'center',gap:26},
 overlay:{...StyleSheet.absoluteFill,zIndex:10},
 logo:{width:'89%',maxWidth:390},
 ring:{width:56,height:56,borderRadius:28,padding:5},
 center:{flex:1,borderRadius:24,backgroundColor:'white'},
});
