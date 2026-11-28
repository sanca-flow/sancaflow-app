import type {Activity} from './mock';

const sportPhotos:Record<string,number>={
 basquete:require('../../assets/catalog/basquete.jpg'),
 natacao:require('../../assets/catalog/natacao.jpg'),
 futebol:require('../../assets/catalog/futebol.jpg'),
 tenis:require('../../assets/catalog/tenis.jpg'),
 beach:require('../../assets/catalog/beach.jpg'),
 handebol:require('../../assets/catalog/handebol.jpg'),
 ginastica:require('../../assets/catalog/ginastica.jpg'),
 volei:require('../../assets/catalog/volei.jpg'),
 mesa:require('../../assets/catalog/mesa.jpg'),
 lazer:require('../../assets/catalog/lazer.jpg'),
 corrida:require('../../assets/catalog/corrida.jpg'),
};

const movimento={
 photo:require('../../assets/catalog/instituto-movimento.jpg'),
 logo:require('../../assets/catalog/movimento-logo.png'),
};
const horizonte={
 photo:require('../../assets/catalog/centro-horizonte.jpg'),
 logo:require('../../assets/catalog/horizonte-logo.png'),
};
const parks={
 horizonte:require('../../assets/catalog/parque-horizonte.jpg'),
 veredas:require('../../assets/catalog/parque-veredas.jpg'),
};

export function catalogArtwork(item:Pick<Activity,'type'|'title'|'category'|'institution'>):{photo:number;logo?:number}{
 const institution=item.institution==='Instituto Movimento · Demonstração'?movimento
  :item.institution==='Centro Esportivo Horizonte · Demonstração'?horizonte:undefined;
 if(item.type==='Instituições'&&institution)return institution;
 if(item.type==='Parques')return {photo:item.title.startsWith('Parque das Veredas')?parks.veredas:parks.horizonte};
 return {photo:sportPhotos[item.category]??sportPhotos.lazer,logo:institution?.logo};
}
