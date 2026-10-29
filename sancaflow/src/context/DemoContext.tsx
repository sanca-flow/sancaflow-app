import React, { createContext, useContext, useState, type ReactNode } from 'react';
import { activities, initialEnrollmentIds, type Activity } from '../data/mock';
type Role = 'participant' | 'institution';
type DemoState = {
  name:string; setName:(value:string)=>void; role:Role; setRole:(value:Role)=>void;
  interests:string[]; setInterests:(value:string[])=>void;
  enrollmentIds:string[]; setEnrollmentIds:(value:string[])=>void;
  items:Activity[]; setItems:(value:Activity[])=>void;
  empty:boolean; setEmpty:(value:boolean)=>void;
  locationLabel:string; setLocationLabel:(value:string)=>void;
  avatar:boolean; setAvatar:(value:boolean)=>void; reset:()=>void;
};
const DemoContext=createContext<DemoState|null>(null);
export function DemoProvider({children}:{children:ReactNode}) {
  const [name,setName]=useState('Marrony Oliveira');
  const [role,setRole]=useState<Role>('participant');
  const [interests,setInterests]=useState(['basquete','volei','lazer']);
  const [enrollmentIds,setEnrollmentIds]=useState(initialEnrollmentIds);
  const [items,setItems]=useState(activities);
  const [empty,setEmpty]=useState(false);
  const [locationLabel,setLocationLabel]=useState('São Caetano do Sul');
  const [avatar,setAvatar]=useState(false);
  const reset=()=>{setName('Marrony Oliveira');setRole('participant');setInterests(['basquete','volei','lazer']);setEnrollmentIds(initialEnrollmentIds);setItems(activities);setEmpty(false);setAvatar(false);};
  return <DemoContext.Provider value={{name,setName,role,setRole,interests,setInterests,enrollmentIds,setEnrollmentIds,items,setItems,empty,setEmpty,locationLabel,setLocationLabel,avatar,setAvatar,reset}}>{children}</DemoContext.Provider>;
}
export function useDemo() {const context=useContext(DemoContext);if(!context)throw new Error('DemoProvider ausente');return context;}
