import React from 'react';
import {ActivityIndicator,View} from 'react-native';
import {Stack} from 'expo-router';
import {StatusBar} from 'expo-status-bar';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {useFonts,Inter_300Light,Inter_400Regular,Inter_500Medium,Inter_600SemiBold,Inter_700Bold} from '@expo-google-fonts/inter';
import {PlusJakartaSans_400Regular,PlusJakartaSans_600SemiBold} from '@expo-google-fonts/plus-jakarta-sans';
import {DemoProvider} from '../context/DemoContext';
export default function RootLayout(){
 const [loaded,error]=useFonts({Inter_300Light,Inter_400Regular,Inter_500Medium,Inter_600SemiBold,Inter_700Bold,PlusJakartaSans_400Regular,PlusJakartaSans_600SemiBold});
 if(!loaded&&!error)return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'white'}}><ActivityIndicator color="#FF6835"/></View>;
 return <SafeAreaProvider><DemoProvider><StatusBar style="dark"/><Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:'white'},animation:'slide_from_right'}}/></DemoProvider></SafeAreaProvider>;
}
