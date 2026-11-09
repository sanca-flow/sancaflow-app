import React, {useState} from 'react';
import {Image, View, StyleSheet, type ImageSourcePropType, type StyleProp, type ViewStyle} from 'react-native';

// Normalized crop copied from the image fill of feed-post / Variant3 in Figma.
// Keep the image separate from its slot so resizing never stretches the photograph.
export type ImageCrop = {m00:number; m02:number; m11:number; m12:number};
export const parkFeedCrop:ImageCrop = {m00:0.2827676832675934,m02:0.4770990312099457,m11:0.5861616134643555,m12:0.39454492926597595};
export const avatarCrop:ImageCrop={m00:0.2568780779838562,m02:0.13940775394439697,m11:0.2569686770439148,m12:0.04234237223863602};
export const logoCrop:ImageCrop={m00:0.664197564125061,m02:0.1716049462556839,m11:0.24074073135852814,m12:0.3740740716457367};
export function FigmaImage({source,style,crop,label}:{source:ImageSourcePropType;style?:StyleProp<ViewStyle>;crop?:ImageCrop;label?:string}) {
 const [box,setBox]=useState({width:0,height:0});
 const imageStyle=crop&&box.width&&box.height
  ? {position:'absolute' as const,width:box.width/crop.m00,height:box.height/crop.m11,left:-box.width*crop.m02/crop.m00,top:-box.height*crop.m12/crop.m11}
  : StyleSheet.absoluteFill;
 return <View style={[{overflow:'hidden'},style]} onLayout={({nativeEvent:{layout}})=>setBox(previous=>previous.width===layout.width&&previous.height===layout.height?previous:{width:layout.width,height:layout.height})}>
  <Image source={source} accessibilityLabel={label} accessible={!!label} resizeMode={crop?'stretch':'cover'} style={imageStyle}/>
 </View>;
}
