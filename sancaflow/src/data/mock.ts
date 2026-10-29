import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';
export type IconName = ComponentProps<typeof Ionicons>['name'];
export const assets = {
  logo: require('../../assets/images/SancaFlow logo.png'),
  avatar: require('../../assets/images/figma/avatar.png'),
  futsal: require('../../assets/images/figma/futsal.png'),
  parque: require('../../assets/images/figma/parque.png'),
  basquete: require('../../assets/figma/images/basquete.png'),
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
  image: number; date:string; time:string; address:string; schedule:string;
  latitude:number; longitude:number; participants:number; description:string;
};
export const activities: Activity[] = [
  {id:'futsal',title:'Futsal São Caetano do Sul',category:'futebol',institution:'SCS Sharks',
   type:'Atividades',image:assets.futsal,date:'2026-10-19',time:'09:00 – 09:30',
   address:'Rua Amazonas, 18',schedule:'Segundas e quartas • 09:00 – 09:30',
   latitude:-23.6183,longitude:-46.5712,participants:24,
   description:'Uma oportunidade para se movimentar, conhecer pessoas e praticar futsal em São Caetano do Sul. Atividade demonstrativa do protótipo.'},
  {id:'parque',title:'Espaço Verde Chico Mendes',category:'lazer',institution:'São Caetano do Sul',
   type:'Parques',image:assets.parque,date:'2026-10-20',time:'06:00 – 18:00',
   address:'Av. Fernando Simonsen, 566',schedule:'Todos os dias • 06:00 – 18:00',
   latitude:-23.6334,longitude:-46.5683,participants:0,
   description:'Conheça os espaços de lazer e bem-estar da cidade. Local e horários apresentados como dados de demonstração, sujeitos a confirmação.'},
  {id:'basquete',title:'Peneira Basquete u15',category:'basquete',institution:'SCS Sharks',
   type:'Atividades',image:assets.basquete,date:'2026-10-19',time:'19:00 – 20:30',
   address:'Rua Amazonas, 18',schedule:'Segundas e quartas • 19:00 – 20:30',
   latitude:-23.6197,longitude:-46.575,participants:24,
   description:'Encontre sua próxima atividade e participe de uma experiência em equipe. Esta peneira é um exemplo para demonstrar a navegação do SancaFlow.'},
  {id:'volei',title:'Vôlei de Praia',category:'volei',institution:'SCS Sharks',
   type:'Atividades',image:assets.basquete,date:'2026-10-24',time:'08:00 – 10:00',
   address:'Ginásio principal',schedule:'Sábados • 08:00 – 10:00',
   latitude:-23.6227,longitude:-46.565,participants:16,
   description:'Atividade de demonstração para explorar modalidades e acompanhar a agenda.'},
  {id:'corrida',title:'Corrida de Manhã',category:'corrida',institution:'SCS Sharks',
   type:'Atividades',image:assets.parque,date:'2026-10-20',time:'06:30 – 07:30',
   address:'Rua Conceição',schedule:'Terças e quintas • 06:30 – 07:30',
   latitude:-23.6257,longitude:-46.571,participants:12,
   description:'Um encontro demonstrativo para quem quer começar o dia em movimento.'},
  {id:'instituicao',title:'SCS Sharks',category:'basquete',institution:'SCS Sharks',
   type:'Instituições',image:assets.basquete,date:'2026-10-19',time:'09:00 – 18:00',
   address:'São Caetano do Sul',schedule:'Confira as atividades da instituição',
   latitude:-23.616,longitude:-46.573,participants:24,
   description:'Perfil demonstrativo de uma instituição esportiva de São Caetano do Sul.'},
];
export const initialEnrollmentIds = ['basquete','volei','corrida'];
export const categoryFor = (id:string) => categories.find(c=>c.id===id) ?? categories[0];
export const formatDate = (date:string) => date.split('-').reverse().slice(0,2).join('/');
