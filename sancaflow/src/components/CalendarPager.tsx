import React,{useMemo,useRef,useState} from 'react';
import {Animated,FlatList,Pressable,StyleSheet,View,type NativeScrollEvent,type NativeSyntheticEvent} from 'react-native';

import {Txt} from './ui';
import {colors as c,fonts as f} from '../theme';

const weekdays=['SEG','TER','QUA','QUI','SEX','SÁB','DOM'];
const initialPage=120;

export function CalendarPager({initialDate,selected,onSelect}:{initialDate:Date;selected:Date;onSelect:(day:Date)=>void}){
 const months=useMemo(()=>Array.from({length:241},(_,index)=>new Date(initialDate.getFullYear(),initialDate.getMonth()+index-initialPage,1)),[initialDate]);
 const [width,setWidth]=useState(0);
 const [page,setPage]=useState(initialPage);
 const current=useRef(initialPage);
 const list=useRef<FlatList<Date>>(null);
 const position=useRef(new Animated.Value(0)).current;
 const label=(date:Date)=>date.toLocaleDateString('pt-BR',{month:'long'});
 const selectMonth=(index:number)=>{
  if(index===current.current||index<0||index>=months.length)return;
  current.current=index;
  setPage(index);
  onSelect(months[index]);
 };
 const onScroll=(event:NativeSyntheticEvent<NativeScrollEvent>)=>{
  const offset=event.nativeEvent.contentOffset.x;
  position.setValue(offset);
  selectMonth(Math.round(offset/width));
 };
 const selectPage=(index:number)=>list.current?.scrollToOffset({offset:index*width,animated:true});
 return <View onLayout={({nativeEvent:{layout}})=>{
  if(layout.width!==width){position.setValue(current.current*layout.width);setWidth(layout.width);}
 }}>
  <View style={styles.months}>
   {[page-1,page,page+1].map(index=>{
    const month=months[index];
    if(!month)return <View key={index} style={styles.month}/>;
    const color=width?position.interpolate({inputRange:[(index-1)*width,index*width,(index+1)*width],
     outputRange:[c.muted,c.ink,c.muted],extrapolate:'clamp'}):c.ink;
    return <Pressable key={index} style={styles.month} accessibilityRole="button"
     accessibilityLabel={index<page?'Mês anterior':index>page?'Próximo mês':label(month)}
     accessibilityState={{selected:index===page}} onPress={()=>selectPage(index)}>
     <Animated.Text style={[styles.monthText,{color,fontSize:index===page?19:13}]} numberOfLines={1}>{label(month)}</Animated.Text>
    </Pressable>;
   })}
  </View>
  <View style={styles.row}>{weekdays.map(weekday=><Txt key={weekday} style={styles.weekday}>{weekday}</Txt>)}</View>
  {width>0&&<FlatList key={width} ref={list} horizontal pagingEnabled snapToInterval={width} decelerationRate="fast"
   showsHorizontalScrollIndicator={false} data={months} keyExtractor={month=>String(month.getTime())}
   initialScrollIndex={current.current} getItemLayout={(_,index)=>({length:width,offset:width*index,index})}
   initialNumToRender={3} windowSize={5} scrollEventThrottle={16} onScroll={onScroll}
   renderItem={({item})=>{
    const year=item.getFullYear(),month=item.getMonth();
    const first=(item.getDay()+6)%7;
    const days=new Date(year,month+1,0).getDate();
    return <View style={[styles.grid,{width}]}>
     {Array.from({length:42},(_,index)=>{
      const day=index-first+1;
      if(day<1||day>days)return <View key={index} style={styles.cell}/>;
      const active=selected.getFullYear()===year&&selected.getMonth()===month&&selected.getDate()===day;
      return <View key={index} style={styles.cell}><Pressable accessibilityRole="button"
       accessibilityLabel={day+' de '+label(item)+' de '+year} accessibilityState={{selected:active}}
       onPress={()=>onSelect(new Date(year,month,day))} style={[styles.day,active&&{backgroundColor:c.orange}]}>
       <Txt style={{color:active?'white':c.ink,fontSize:13}}>{day}</Txt>
      </Pressable></View>;
     })}
    </View>;
   }}/>}
 </View>;
}

const styles=StyleSheet.create({
 months:{flexDirection:'row',alignItems:'center',marginBottom:12,minHeight:44},
 month:{flex:1,minHeight:44,justifyContent:'center',alignItems:'center',paddingHorizontal:4},
 monthText:{fontFamily:f.semibold,textTransform:'capitalize'},
 row:{flexDirection:'row',marginBottom:8},
 weekday:{width:'14.2857%',textAlign:'center',fontSize:11,color:c.muted},
 grid:{flexDirection:'row',flexWrap:'wrap'},
 cell:{width:'14.2857%',height:44,alignItems:'center',justifyContent:'center'},
 day:{width:36,height:36,borderRadius:18,alignItems:'center',justifyContent:'center',backgroundColor:c.surface},
});
