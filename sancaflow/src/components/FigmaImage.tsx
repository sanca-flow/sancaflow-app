import {Image,type ImageProps} from 'expo-image';
import {StyleSheet,View,type StyleProp,type ViewStyle,type ImageSourcePropType} from 'react-native';

export function FigmaImage({source,style,label}:{source:ImageSourcePropType;style?:StyleProp<ViewStyle>;label?:string}){
 return <View style={[{overflow:'hidden'},style]}>
  <Image source={source as ImageProps['source']} accessibilityLabel={label} accessible={!!label}
   contentFit="cover" contentPosition="center" style={StyleSheet.absoluteFill}/>
 </View>;
}
