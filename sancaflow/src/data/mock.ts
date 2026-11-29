import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';
export type IconName = ComponentProps<typeof Ionicons>['name'];
export const assets = {
  logo: require('../../assets/images/SancaFlow logo.png'),
  avatar: require('../../assets/images/figma/avatar.png'),
  futsal: require('../../assets/figma/images/futsal.jpg'),
  parque: require('../../assets/figma/images/parque.jpg'),
  basquete: require('../../assets/figma/images/quadra-foto.jpg'),
  welcome: [
    require('../../assets/images/Background.png'),
    require('../../assets/images/Background-1.png'),
    require('../../assets/images/Background-2.png'),
    require('../../assets/images/Background-3.png'),
    require('../../assets/images/Background-4.png'),
    require('../../assets/images/image.png'),
  ],
};
export const categories: {id:string; name:string; icon:IconName; color:string}[] = [
  {id:'basquete',name:'Basquete',icon:'basketball-outline',color:'#FF6835'},
  {id:'natacao',name:'Natação',icon:'water-outline',color:'#FF5369'},
  {id:'futebol',name:'Futebol',icon:'football-outline',color:'#FFAE3B'},
  {id:'tenis',name:'Tênis',icon:'tennisball-outline',color:'#08CF35'},
  {id:'beach',name:'Beach tênis',icon:'tennisball-outline',color:'#D58E32'},
  {id:'handebol',name:'Handebol',icon:'walk-outline',color:'#D63A22'},
  {id:'ginastica',name:'Ginástica',icon:'body-outline',color:'#FC5C96'},
  {id:'volei',name:'Vôlei',icon:'football-outline',color:'#425FF7'},
  {id:'mesa',name:'Tênis de mesa',icon:'tennisball-outline',color:'#CB306E'},
  {id:'lazer',name:'Lazer',icon:'leaf-outline',color:'#08BE38'},
  {id:'corrida',name:'Corrida',icon:'walk-outline',color:'#BA16F2'},
];
export type Activity = {
  id:string; title:string; category:string; institution:string; type:'Atividades'|'Instituições'|'Parques';
  image: import('react-native').ImageSourcePropType; institutionLogo?:number; date:string; time:string; address:string; schedule:string;
  latitude:number|null; longitude:number|null; ownerId:string; createdAt:string; participants:number; capacity?:number|null; minimumAge?:number|null; maximumAge?:number|null; description:string;
};
export const categoryFor = (id:string) => categories.find(c=>c.id===id) ?? categories[0];
export const formatDate = (date:string) => date.split('-').reverse().slice(0,2).join('/');
