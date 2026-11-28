import * as SecureStore from 'expo-secure-store';

const key='sancaflow.session-token';
export const readToken=()=>SecureStore.getItemAsync(key);
export const writeToken=(value?:string)=>value===undefined
 ?SecureStore.deleteItemAsync(key):SecureStore.setItemAsync(key,value);
