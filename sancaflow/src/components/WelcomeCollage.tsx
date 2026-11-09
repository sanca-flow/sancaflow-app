import React,{useState} from 'react';
import {View} from 'react-native';
import {FigmaImage,logoCrop} from './FigmaImage';
const photos=[
 {source:require('../../assets/figma/images/welcome/0.png'),x:32,y:46,bw:79.299,bh:100.588,w:63.629,h:90.344,angle:-10.7017,crop:{m00:0.4583590030670166,m02:0.44656872749328613,m11:1.00041925907135,m12:-0.0011992536019533873}},
 {source:require('../../assets/figma/images/welcome/1.png'),x:150,y:10,bw:74.974,bh:95.119,w:60.179,h:85.444,angle:10.68},
 {source:require('../../assets/figma/images/welcome/2.png'),x:48,y:287.43,bw:50.331,bh:71.102,w:49.829,h:70.749,angle:-0.41},
 {source:require('../../assets/figma/images/welcome/3.png'),x:144.99,y:323.54,bw:66.442,bh:81.235,w:49.829,h:70.749,angle:-15},
 {source:require('../../assets/figma/images/welcome/4.png'),x:255.16,y:262,bw:70.147,bh:83.117,w:49.829,h:70.749,angle:19},
 {source:require('../../assets/figma/images/welcome/5.png'),x:264,y:50,bw:75.562,bh:108.851,w:55,h:99.143,angle:-12.78},
];
export function WelcomeCollage(){
 const [width,setWidth]=useState(373);const scale=width/373;
 return <View onLayout={({nativeEvent:{layout}})=>setWidth(layout.width)} style={{width:'100%',aspectRatio:373/444,overflow:'hidden'}}>
  {photos.map((photo,index)=><View key={index} style={{position:'absolute',left:photo.x*scale,top:photo.y*scale,width:photo.bw*scale,height:photo.bh*scale,alignItems:'center',justifyContent:'center'}}>
   <FigmaImage source={photo.source} crop={photo.crop} style={{width:photo.w*scale,height:photo.h*scale,borderRadius:8*scale,transform:[{rotate:photo.angle+'deg'}]}}/>
  </View>)}
  <FigmaImage source={require('../../assets/figma/images/logo-original.png')} crop={logoCrop} label="SancaFlow" style={{position:'absolute',left:35*scale,top:168*scale,width:303*scale,height:73*scale}}/>
 </View>;
}
