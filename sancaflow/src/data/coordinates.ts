export type Coordinates={latitude:number;longitude:number};

export function hasCoordinates<T extends {latitude:number|null;longitude:number|null}>(
  item:T,
):item is T & Coordinates {
  return typeof item.latitude==='number'&&Number.isFinite(item.latitude)&&Math.abs(item.latitude)<=90
    &&typeof item.longitude==='number'&&Number.isFinite(item.longitude)&&Math.abs(item.longitude)<=180;
}

export function placeKey({latitude,longitude}:Coordinates) {
  return latitude.toFixed(5)+','+longitude.toFixed(5);
}

export function distanceKm(from:Coordinates,to:Coordinates) {
  const radians=(degrees:number)=>degrees*Math.PI/180;
  const latitude=radians(to.latitude-from.latitude);
  const longitude=radians(to.longitude-from.longitude);
  const haversine=Math.sin(latitude/2)**2
    +Math.cos(radians(from.latitude))*Math.cos(radians(to.latitude))*Math.sin(longitude/2)**2;
  return 6371*2*Math.asin(Math.sqrt(Math.min(1,haversine)));
}
