import React,{useCallback,useEffect,useRef,useState} from 'react';
import {Platform,View,Pressable,ScrollView,StyleSheet,Keyboard,TextInput,Modal} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useFocusEffect} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {Frame,Txt,Button,Avatar,Navbar,Header,Field,CategoryIcon,EmptyState,ProfileBanner,ProfileShortcuts,IconButton,go,s} from '../components/ui';
import {CalendarPager} from '../components/CalendarPager';
import {ActivityCard} from '../components/ActivityCard';
import {FigmaImage} from '../components/FigmaImage';
import NativeMap from '../components/NativeMap';
import {categoryFor,formatDate,type Activity} from '../data/mock';
import {useApp} from '../context/AppContext';
import {distanceKm,hasCoordinates,placeKey} from '../data/coordinates';
import {useDiscoveryLocation} from '../hooks/use-discovery-location';
import {useLocationPermission} from '../hooks/use-location-permission';
import {colors as c,fonts as f} from '../theme';
const homeTabs=[
 {type:'Atividades',color:'#F76029'},
 {type:'Instituições',color:'#0088FF'},
 {type:'Parques',color:'#50DB10'},
] as const;
type HomeType=(typeof homeTabs)[number]['type'];
const homeOrder=[['relevance','Relevância'],['newest','Mais recente'],['oldest','Mais antiga']] as const;
type HomeFilters={order:(typeof homeOrder)[number][0];limit:string;modalities:string[]};
const defaultHomeFilters:HomeFilters={order:'newest',limit:'',modalities:[]};
const filterNumber=(text:string)=>Number(text.trim().replace(',','.'));

export function HomeScreen(){
 const app=useApp();
 const {refreshCatalog}=app;
 useFocusEffect(useCallback(()=>{void refreshCatalog();},[refreshCatalog]));
 const [tab,setTab]=useState<HomeType>();
 const [filters,setFilters]=useState(defaultHomeFilters);
 const [draft,setDraft]=useState<HomeFilters>();
 const {location,busy,error,locate}=useDiscoveryLocation();
 const permission=useLocationPermission();
 const locationRequested=useRef(false);
 const typeTab=homeTabs.find(({type})=>type===tab);
 const useDistance=Boolean(tab&&tab!=='Atividades');
 const distanceRequested=Boolean(draft?.limit.trim())&&useDistance;
 useEffect(()=>{
  if(!distanceRequested||!permission.granted||location){locationRequested.current=false;return;}
  if(!locationRequested.current){locationRequested.current=true;void locate();}
 },[distanceRequested,permission.granted,location,locate]);
 const feed=app.items.filter(item=>{
  if(tab&&item.type!==tab)return false;
  if(!tab)return true;
  if(filters.modalities.length&&!filters.modalities.includes(item.category))return false;
  if(!filters.limit.trim())return true;
  const limit=filterNumber(filters.limit);
  if(tab==='Atividades')return item.maximumAge!=null&&item.maximumAge<=limit;
  return !!(permission.granted&&location&&hasCoordinates(item)&&distanceKm(location.coordinates,item)<=limit);
 });
 {
  const preferred=(item:Activity)=>Number(app.interests.includes(item.category));
  const created=(item:Activity)=>Date.parse(item.createdAt)||0;
  feed.sort((first,second)=>{
   if(!tab||filters.order==='newest')return created(second)-created(first);
   if(filters.order==='oldest')return created(first)-created(second);
   return preferred(second)-preferred(first)||second.participants-first.participants;
  });
 }
 const setType=(type:HomeType)=>{setTab(type===tab?undefined:type);setFilters(defaultHomeFilters);};
 const limit=draft?filterNumber(draft.limit):0;
 const invalidLimit=Boolean(draft?.limit.trim())&&(!Number.isFinite(limit)||limit<0||(!useDistance&&(!Number.isInteger(limit)||limit>130)));
 return <Frame contentStyle={{paddingHorizontal:8,paddingTop:Platform.OS==='web'?58:8}} footer={<Navbar active="home"/>}>
  <Pressable accessibilityRole="button" accessibilityLabel="Abrir meu perfil" onPress={()=>go('/profile')} style={styles.greeting}>
   <Avatar size={37} uri={app.user?.avatarUrl}/>
   <View><Txt style={{fontFamily:'Inter_300Light',fontSize:11,lineHeight:13,letterSpacing:-.22,color:'#656565'}}>Bem vindo de volta</Txt>
    <Txt style={{fontSize:20,lineHeight:24,letterSpacing:-.6,color:'#656565',fontFamily:f.semibold}}>{app.name.split(' ')[0]}</Txt></View>
  </Pressable>
  <CatalogStatus/>
  <View style={styles.filters}>
   {(typeTab?[typeTab]:homeTabs).map(({type,color})=><Pressable accessibilityRole="button" accessibilityLabel={type}
    accessibilityState={{selected:tab===type}} key={type} onPress={()=>setType(type)}
    style={[styles.filter,{backgroundColor:color},tab===type?styles.selectedFilter:styles.unselectedFilter]}>
    <Txt numberOfLines={1} style={styles.filterLabel}>{type}</Txt>
   </Pressable>)}
   {tab&&<IconButton icon="options-outline" label="Abrir filtros da Home" onPress={()=>setDraft(filters)}/>}
  </View>
  {feed.length?feed.map(item=><ActivityCard key={item.id} item={item}/>):
   app.loading||app.loadError?null:
   <View style={{paddingTop:42}}><EmptyState title={tab?'Nenhum resultado para estes filtros':'As novidades vêm aí'}
    description={tab?'Altere os filtros para encontrar outras opções.':'Explore as opções da cidade e encontre seu próximo movimento.'}
    action={tab?'Limpar filtros':'Explorar atividades'} onAction={()=>tab?setFilters(defaultHomeFilters):go('/explore')}/></View>}
  <Modal visible={!!draft} animationType="slide" transparent onRequestClose={()=>setDraft(undefined)}>
   {draft&&<View style={styles.scrim}><View style={styles.sheet}>
    <View style={[s.row,{justifyContent:'space-between'}]}>
     <Txt heading style={s.sectionTitle}>Filtrar {tab?.toLocaleLowerCase('pt-BR')}</Txt>
     <IconButton icon="close" label="Fechar filtros" onPress={()=>setDraft(undefined)}/>
    </View>
    <ScrollView keyboardShouldPersistTaps="handled" style={{maxHeight:365}} contentContainerStyle={{gap:8}}>
     <Txt style={{fontFamily:f.semibold}}>Filtre por</Txt>
     {homeOrder.map(([value,label])=><FilterOption key={value} label={label} selected={draft.order===value}
      onPress={()=>setDraft({...draft,order:value})}/>)}
     <Field label={useDistance?'Distância máxima em km':'Idade máxima em anos'} value={draft.limit}
      keyboardType={useDistance?'decimal-pad':'number-pad'} onChangeText={value=>setDraft({...draft,limit:value})}/>
     {invalidLimit&&<Txt>Informe {useDistance?'uma distância válida':'uma idade inteira de 0 a 130 anos'}.</Txt>}
     {distanceRequested&&!permission.granted&&<Button title="Autorizar localização" tone="outline"
      onPress={()=>{setDraft(undefined);go('/permissions');}}/>}
     {distanceRequested&&permission.granted&&!location&&<Txt>{busy?'Obtendo localização…':error}</Txt>}
     {useDistance&&<>
      <Txt style={{fontFamily:f.semibold}}>Modalidades</Txt>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:10,paddingVertical:4}}>
       {app.categories.map(category=>{
        const active=draft.modalities.includes(category.id);
        return <Pressable key={category.id} accessibilityRole="checkbox" accessibilityLabel={category.name}
         accessibilityState={{checked:active}} style={[styles.modality,active&&styles.activeModality]}
         onPress={()=>setDraft({...draft,modalities:active?draft.modalities.filter(id=>id!==category.id):[...draft.modalities,category.id]})}>
         <CategoryIcon id={category.id} size={34}/>
        </Pressable>;
       })}
      </ScrollView>
     </>}
    </ScrollView>
    <Button title="Mostrar resultados" disabled={invalidLimit||(distanceRequested&&(!permission.granted||!location))}
     onPress={()=>{setFilters(draft);setDraft(undefined);}}/>
    <Button title="Limpar filtros" tone="text" onPress={()=>setDraft(defaultHomeFilters)}/>
   </View></View>}
  </Modal>
 </Frame>;
}
function SportFilter({value,onChange}:{value:string;onChange:(id:string)=>void}){
 const {categories}=useApp();
 return <View style={[s.panel,{padding:10,marginVertical:12}]}><Txt style={{fontFamily:f.semibold,fontSize:15,marginBottom:8}}>Busque por esporte ou atividade</Txt><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{categories.filter(cat=>cat.id!=='lazer').map(cat=><Pressable accessibilityRole="button" accessibilityLabel={'Filtrar '+cat.name} accessibilityState={{selected:value===cat.id}} key={cat.id} onPress={()=>onChange(value===cat.id?'':cat.id)} style={{padding:2,borderWidth:1,borderColor:value===cat.id?c.blue:'transparent',borderRadius:30}}><CategoryIcon id={cat.id} size={35}/></Pressable>)}</ScrollView></View>;
}
export function CalendarScreen({institution=false}:{institution?:boolean}){
 const app=useApp();
 const [initialDate]=useState(()=>new Date());
 const [selected,setSelected]=useState(initialDate);
 const [category,setCategory]=useState('');
 const selectedDate=selected.getFullYear()+'-'+String(selected.getMonth()+1).padStart(2,'0')+'-'+String(selected.getDate()).padStart(2,'0');
 const items=app.items.filter(item=>item.type==='Atividades'&&(!institution||item.ownerId===app.user?.id)&&item.date===selectedDate&&(!category||item.category===category));
 return <Frame contentStyle={{paddingHorizontal:8}} footer={<Navbar active="calendar" institution={institution}/>}>
  <Header title="Calendário de atividades"/><CatalogStatus/>
  <CalendarPager initialDate={initialDate} selected={selected} onSelect={setSelected}/>
  {institution?<View style={{marginVertical:14}}><Txt>{selected.toLocaleDateString('pt-BR',{day:'numeric',month:'long'})}</Txt></View>:
   <SportFilter value={category} onChange={setCategory}/>}
  {items.length?items.map(item=>institution?<ActivityRow key={item.id} item={item}/>:<ActivityCard key={item.id} item={item} compact/>):
   <EmptyState title="Seu calendário está livre" description="Nenhuma atividade para os filtros e a data selecionados."
    icon="calendar-outline" action={institution?'Criar atividade':'Explorar atividades'} onAction={()=>go(institution?'/institution/new-activity':'/explore')}/>}
 </Frame>;
}
export function ActivityRow({item,status,onPress,subtitle=item.schedule}:{item:Activity;status?:string;onPress?:()=>void;subtitle?:string}){
 return <Pressable accessibilityRole="button" accessibilityLabel={'Ver '+item.title} onPress={onPress??(()=>go('/activity?id='+item.id))} style={styles.activityRow}><CategoryIcon id={item.category}/><View style={{flex:1,minWidth:0}}><Txt numberOfLines={2} style={{fontFamily:f.medium,fontSize:15,letterSpacing:-.3}}>{item.title}</Txt><Txt style={{color:c.muted,fontSize:12,lineHeight:17,marginTop:4}}>{subtitle}</Txt></View>{status&&<View style={{backgroundColor:status==='Ativa'?c.success:c.surface,paddingHorizontal:10,paddingVertical:4,borderRadius:16}}><Txt style={{fontSize:10,color:status==='Ativa'?'#075C43':'#586069'}}>{status}</Txt></View>}</Pressable>;
}
export function ProfileScreen({institution=false}:{institution?:boolean}){
 const app=useApp();const items=app.items.filter(a=>app.enrollmentIds.includes(a.id));
 return <Frame contentStyle={{paddingHorizontal:8}} footer={<Navbar active="profile" institution={institution}/>}><Header title="Meu Perfil" showBack={false}/><CatalogStatus/><ProfileBanner name={app.name} avatarUrl={app.user?.avatarUrl} institution={institution} onEdit={()=>go('/edit-profile')} onSettings={()=>go('/settings')}/>{!institution&&<ProfileShortcuts/>}{institution?<View style={{marginTop:32}}><SettingsRows institution/></View>:<><View style={[s.row,{justifyContent:'space-between',marginTop:42,marginBottom:16}]}><Txt heading style={{fontSize:24}}>Minhas Atividades</Txt></View>{items.length?items.map(item=><ActivityRow key={item.id} item={item} status="Ativa"/>):<EmptyState title="Seu próximo movimento está por vir" description="Quando você se inscrever em uma atividade, ela aparecerá aqui." icon="basketball-outline" action="Descobrir atividades" onAction={()=>go('/explore')}/>}</>}</Frame>;
}
export function SettingsRows({institution=false}:{institution?:boolean}){
 return <>{(institution?['Configurações','Permissões','Sobre','Ajuda']:['Permissões','Sobre','Ajuda']).map(label=><Pressable key={label} accessibilityRole="button" accessibilityLabel={label} onPress={()=>go(label==='Configurações'?'/settings':label==='Permissões'?'/permissions':'/info?topic='+encodeURIComponent(label))} style={styles.menu}><Txt style={{fontSize:17}}>{label}</Txt><Ionicons name="arrow-forward" size={20} color="#555"/></Pressable>)}</>;
}
export function ExploreScreen(){
 const insets=useSafeAreaInsets();
 const app=useApp();
 const {location:me,locate}=useDiscoveryLocation();
 const permission=useLocationPermission();
 const location=permission.granted?me:undefined;
 const hasLocated=useRef(false);
 const [searchActive,setSearchActive]=useState(false);
 const search=useRef<React.ComponentRef<typeof TextInput>>(null);
 useEffect(()=>{
  if(!permission.granted){hasLocated.current=false;return;}
  if(hasLocated.current)return;
  hasLocated.current=true;
  void locate();
 },[permission.granted,locate]);
 const [query,setQuery]=useState('');
 const [category,setCategory]=useState('');
 const [type,setType]=useState('');
 const [available,setAvailable]=useState(false);
 const [nearby,setNearby]=useState(false);
 const [filters,setFilters]=useState(false);
 const [selected,setSelected]=useState('');
 const today=new Date();
 const date=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
 const normalize=(text:string)=>text.normalize('NFD').replace(/\p{Diacritic}/gu,'').trim().toLowerCase();
 const term=normalize(query);
 const results=app.items.filter(item=>
  (!category||item.category===category)
  &&(!type||item.type===type)
  &&(!available||(item.type==='Atividades'&&item.date>=date&&(item.capacity==null||item.participants<item.capacity)))
  &&(!term||[item.title,item.address,item.institution].some(value=>normalize(value).includes(term)))
 ).map(item=>({item,distance:location&&hasCoordinates(item)?distanceKm(location.coordinates,item):undefined}));
 if(nearby&&location)results.sort((a,b)=>(a.distance??Number.MAX_VALUE)-(b.distance??Number.MAX_VALUE));
 const selectedEntry=results.find(({item})=>item.id===selected);
 const searchFailed=Boolean(term)&&!results.length&&!app.loading&&!app.loadError;
 function dismissSearch(){search.current?.blur();Keyboard.dismiss();setSearchActive(false);}
 const selectedItem=selectedEntry?.item;
 const locationKey=selectedItem&&hasCoordinates(selectedItem)?placeKey(selectedItem):undefined;
 const atPlace=locationKey?results.filter(({item})=>hasCoordinates(item)&&placeKey(item)===locationKey):[];
 function clearFilters(){
  setQuery('');setCategory('');setType('');setAvailable(false);setNearby(false);
 }
 return (
  <Frame scroll={false} edgeToEdge contentStyle={{overflow:'hidden'}} footer={searchActive?undefined:<Navbar active="explore" edgeToEdge/>}>
   <NativeMap items={results.map(({item})=>item)} selectedId={selectedItem?.id} onSelect={setSelected} location={location}/>
   {searchActive&&<Pressable accessibilityRole="button" accessibilityLabel="Fechar pesquisa"
    onPress={dismissSearch} style={styles.searchScrim}/>}
   <View style={[styles.searchDock,{top:20+insets.top}]}>
    <View style={styles.searchField}>
     <Ionicons name="search" size={22} color={c.ink}/>
     <TextInput ref={search} accessibilityLabel="Pesquisar parques, clubes e atividades"
      placeholder="Pesquisar: parques, clubes, atividades" placeholderTextColor="#555"
      value={query} onChangeText={setQuery} onFocus={()=>setSearchActive(true)}
      onBlur={()=>setSearchActive(false)} onSubmitEditing={dismissSearch}
      returnKeyType="search" underlineColorAndroid="transparent" selectionColor={c.orange}
      style={[styles.searchInput,Platform.OS==='web'&&{outlineStyle:'none' as never,outlineWidth:0,outlineColor:'transparent',boxShadow:'none'}]}/>
     {query!==''&&<IconButton icon="close" label="Limpar busca" onPress={()=>setQuery('')} style={styles.clearSearch}/>}
    </View>
    <IconButton icon="options-outline" label="Abrir filtros" color="white"
     onPress={()=>{dismissSearch();setFilters(true);}}/>
   </View>
   {app.loadError?<View style={styles.mapEmpty}><CatalogStatus/></View>:searchFailed?
    <View style={styles.mapEmpty}><EmptyState title={`Não encontramos “${query.trim()}”`}
     description="Tente outro termo ou limpe os filtros para ver todas as atividades."
     icon="search-outline" action="Limpar filtros" onAction={clearFilters}/></View>:
    permission.ready&&!permission.granted?
    <View style={styles.locationPrompt}>
     <Txt heading style={styles.locationPromptText}>Você ainda não autorizou sua localização.</Txt>
     <Button title="Autorizar agora" onPress={()=>go('/permissions')}/>
    </View>:selectedItem&&selectedEntry?
    <View style={[styles.mapCard,{bottom:100+insets.bottom}]}>
     {atPlace.length>1&&<ScrollView horizontal contentContainerStyle={{gap:8}}>
      {atPlace.map(({item})=><Pressable key={item.id} accessibilityRole="button"
       accessibilityState={{selected:item.id===selectedItem.id}} onPress={()=>setSelected(item.id)} style={{padding:8}}>
       <Txt style={{color:'white',fontFamily:item.id===selectedItem.id?f.semibold:f.regular}}>{item.title}</Txt>
      </Pressable>)}
     </ScrollView>}
     <Pressable accessibilityRole="button" accessibilityLabel={'Ver '+selectedItem.title} onPress={()=>go('/activity?id='+selectedItem.id)}>
      <View style={{minHeight:145,borderRadius:20,overflow:'hidden',justifyContent:'flex-end'}}>
       <FigmaImage source={selectedItem.image} style={StyleSheet.absoluteFill} label={selectedItem.title}/>
       <View style={{backgroundColor:'#0008',padding:12,gap:4}}>
        <Txt style={{fontSize:11,color:'white'}}>{selectedItem.type}</Txt>
        <Txt style={{fontFamily:f.semibold,fontSize:17,color:'white'}}>{selectedItem.title}</Txt>
        <Txt style={{color:'white',fontSize:12}}>{selectedItem.address}</Txt>
        {selectedEntry.distance!==undefined&&<Txt style={{color:'white',fontSize:12}}>
         Aprox. {selectedEntry.distance.toLocaleString('pt-BR',{maximumFractionDigits:1})} km em linha reta
        </Txt>}
       </View>
      </View>
     </Pressable>
    </View>:null}
   <Modal visible={filters} animationType="slide" transparent onRequestClose={()=>setFilters(false)}>
    <View style={styles.scrim}><View style={styles.sheet}>
     <View style={[s.row,{justifyContent:'space-between'}]}><Txt heading style={s.sectionTitle}>Filtrar atividades</Txt>
      <IconButton icon="close" label="Fechar filtros" onPress={()=>setFilters(false)}/></View>
     <Txt style={s.muted}>{app.user?.locationLabel??'São Caetano do Sul'}</Txt>
     <ScrollView style={{maxHeight:330}} contentContainerStyle={{gap:8}}>
      <Txt>Tipo de local</Txt>
      {['Atividades','Instituições','Parques'].map(value=><FilterOption key={value} label={value} selected={type===value} onPress={()=>setType(type===value?'':value)}/>)}
      <FilterOption label="Atividades disponíveis" selected={available} onPress={()=>setAvailable(!available)}/>
      {location&&<FilterOption label="Mais próximos" selected={nearby} onPress={()=>setNearby(!nearby)}/>}
      <Txt>Modalidade</Txt>
      {app.categories.map(cat=><FilterOption key={cat.id} label={cat.name} category={cat.id} selected={category===cat.id}
       onPress={()=>setCategory(category===cat.id?'':cat.id)}/>)}
     </ScrollView>
     <Button title="Mostrar resultados" onPress={()=>setFilters(false)}/>
     <Button title="Limpar filtros" tone="text" onPress={()=>{clearFilters();setFilters(false);}}/>
    </View></View>
   </Modal>
  </Frame>
 );
}

function FilterOption({label,category,selected,onPress}:{label:string;category?:string;selected:boolean;onPress:()=>void}){
 return <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{checked:selected}}
  onPress={onPress} style={[s.row,{padding:8,backgroundColor:selected?'#EEF0FF':c.surface,borderRadius:16}]}>
  {category&&<CategoryIcon id={category} size={32}/>}<Txt style={{flex:1}}>{label}</Txt>
  {selected&&<Ionicons name="checkmark" size={20} color={c.blue}/>}
 </Pressable>;
}

function CatalogStatus(){
 const {loading,loadError,items,refresh}=useApp();
 if(loadError)return <View><Txt accessibilityLiveRegion="polite">{loadError}</Txt><Button title="Tentar novamente" tone="text" onPress={refresh}/></View>;
 if(loading&&!items.length)return <Txt accessibilityLiveRegion="polite">Carregando dados…</Txt>;
 return null;
}
const styles=StyleSheet.create({
 greeting:{backgroundColor:c.surface,borderRadius:38,height:57,padding:10,flexDirection:'row',alignItems:'center',gap:10,marginBottom:22},
 filters:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:9,marginHorizontal:10,marginBottom:18},
 filter:{borderRadius:16,paddingHorizontal:4,alignItems:'center',justifyContent:'center',height:43},
 unselectedFilter:{flex:1,minWidth:0},selectedFilter:{width:'48%',minWidth:138,flexShrink:0},filterLabel:{color:'white',fontFamily:f.medium,fontSize:13,lineHeight:17},
 modality:{padding:5,borderWidth:1,borderColor:c.border,borderRadius:24},activeModality:{borderColor:c.blue,backgroundColor:'#EEF0FF'},
 activityRow:{flexDirection:'row',alignItems:'center',gap:14,padding:15,borderRadius:18,borderWidth:1,borderColor:c.border,marginBottom:14},
 menu:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',padding:15,paddingVertical:22},
 searchDock:{position:'absolute',top:20,left:20,right:20,zIndex:4,flexDirection:'row',
  alignItems:'center',gap:4,backgroundColor:c.orange,borderRadius:32,padding:9},
 searchField:{flex:1,minWidth:0,flexDirection:'row',alignItems:'center',gap:6,
  backgroundColor:c.surface,borderRadius:24,paddingHorizontal:11},
 searchInput:{flex:1,minWidth:0,height:42,borderWidth:0,fontFamily:f.regular,fontSize:12,color:c.ink},
 clearSearch:{width:25,height:40},
 searchScrim:{...StyleSheet.absoluteFill,backgroundColor:'rgba(29,23,20,0.42)',zIndex:3},
 locationPrompt:{position:'absolute',top:'50%',left:30,right:30,transform:[{translateY:-54}],
  alignItems:'center',gap:12,borderRadius:20,padding:16,backgroundColor:'#FFF'},
 locationPromptText:{fontSize:17,lineHeight:22,textAlign:'center'},
 mapCard:{position:'absolute',bottom:100,left:10,right:10,padding:10,borderRadius:28,backgroundColor:c.orange},
 mapEmpty:{position:'absolute',bottom:100,left:10,right:10},
 scrim:{flex:1,justifyContent:'flex-end',alignItems:'center',backgroundColor:'#0007'},
 sheet:{width:'100%',maxWidth:480,padding:24,gap:15,backgroundColor:'white',borderTopLeftRadius:28,borderTopRightRadius:28},
});
