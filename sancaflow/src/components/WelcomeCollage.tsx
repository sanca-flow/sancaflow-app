import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,Easing,Platform,StyleSheet,View} from 'react-native';
import {Image} from 'expo-image';

import {Logo} from './ui';

const photos=[
 require('../../assets/figma/images/welcome/0.png'),
 require('../../assets/figma/images/welcome/1.png'),
 require('../../assets/figma/images/welcome/2.png'),
 require('../../assets/figma/images/welcome/3.png'),
 require('../../assets/figma/images/welcome/4.png'),
 require('../../assets/figma/images/welcome/5.png'),
];
const steps=Array.from({length:49},(_,index)=>index/48);
const turn=2*Math.PI;

export function WelcomeCollage(){
 const [{width,height},setSize]=useState({width:0,height:0});
 const progress=useRef(new Animated.Value(0)).current;
 useEffect(()=>{
  let mounted=true;
  const animation=Animated.loop(Animated.timing(progress,{toValue:1,duration:42000,easing:Easing.linear,useNativeDriver:Platform.OS!=='web',isInteraction:false}));
  function update(reduce:boolean){
   animation.stop();progress.setValue(0);
   if(!reduce)animation.start();
  }
  AccessibilityInfo.isReduceMotionEnabled().then(reduce=>{if(mounted)update(reduce);},()=>{});
  const subscription=AccessibilityInfo.addEventListener('reduceMotionChanged',update);
  return ()=>{mounted=false;animation.stop();subscription.remove();};
 },[progress]);

 const cardWidth=Math.min(78,width*.19,height*.24);
 const cardHeight=cardWidth*1.26;
 const radiusX=Math.max(0,width*.5-cardWidth*.67);
 const radiusY=Math.max(0,height*.5-cardHeight*.62);
 return <View style={styles.stage} onLayout={({nativeEvent:{layout}})=>setSize({width:layout.width,height:layout.height})}>
  {cardWidth>0&&photos.map((source,index)=>{
   const phase=(index+.45)*turn/photos.length;
   const translateX=progress.interpolate({inputRange:steps,outputRange:steps.map(step=>Math.cos(step*turn+phase)*radiusX)});
   const translateY=progress.interpolate({inputRange:steps,outputRange:steps.map(step=>Math.sin(step*turn+phase)*radiusY)});
   return <Animated.View key={index} accessible={false} style={[styles.photo,{
    width:cardWidth,height:cardHeight,left:(width-cardWidth)/2,top:(height-cardHeight)/2,
    transform:[{translateX},{translateY},{rotate:(index%2===0?-10:10)+'deg'}],
   }]}>
    <Image source={source} contentFit="cover" contentPosition="center" style={StyleSheet.absoluteFill}/>
   </Animated.View>;
  })}
  <Logo style={styles.logo} aspectRatio={303/73}/>
 </View>;
}

const styles=StyleSheet.create({
 stage:{flex:1,minHeight:0,width:'100%',alignItems:'center',justifyContent:'center',overflow:'hidden'},
 photo:{position:'absolute',overflow:'hidden',borderRadius:10,backgroundColor:'#F1EFEB'},
 logo:{width:'60%',maxWidth:260,zIndex:1},
});
