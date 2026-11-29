import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { api, ApiError, type Category, type Dashboard, type NewActivity, type ProfileChanges, type Registration, type Session } from '../data/api';
import type { Activity } from '../data/mock';
import {readToken,writeToken} from '../data/session-store';

function useAppState() {
  const [restoring,setRestoring]=useState(true);
  const [restoreError,setRestoreError]=useState('');
  const [restoreAttempt,setRestoreAttempt]=useState(0);
  const storageWrites=useRef(Promise.resolve());
  const persist=useCallback((value?:string)=>{
    const update=storageWrites.current.then(()=>writeToken(value));
    storageWrites.current=update.catch(()=>{});
    return update;
  },[]);
  const [session, setSession] = useState<Session>();
  const [unauthenticatedRoute, setUnauthenticatedRoute] = useState<'/' | '/login'>('/login');
  const [interests, setInterests] = useState<string[]>([]);
  const [enrollmentIds, setEnrollmentIds] = useState<string[]>([]);
  const [items, setItems] = useState<Activity[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dashboard, setDashboard] = useState<Dashboard>();
  const [loading, setLoading] = useState(true);
  const [accountLoading,setAccountLoading]=useState(false);
  const [accountError,setAccountError]=useState('');
  const catalogRequest=useRef<Promise<void>|undefined>(undefined);
  const [loadError, setLoadError] = useState('');
  const token = useRef<string | undefined>(undefined);
  const refreshId = useRef(0);
  const profileRevision = useRef(0);

  const signOut = useCallback((destination: '/' | '/login' = '/login') => {
    void persist().catch(()=>{});
    setRestoring(false);
    setRestoreError('');
    setUnauthenticatedRoute(destination);
    token.current = undefined;
    refreshId.current += 1;
    setSession(undefined);
    setAccountLoading(false);
    setAccountError('');
    setInterests([]);
    setEnrollmentIds([]);
    setDashboard(undefined);
  }, [persist]);

  async function startSession(value: Session) {
    await persist(value.token);
    token.current = value.token;
    setSession(value);
    return value.user;
  }

  useEffect(()=>{
    let active=true;
    async function restore(){
      try{
        const stored=await readToken();
        if(!stored||!active)return;
        const user=await api.profile(stored);
        if(active){token.current=stored;setSession({token:stored,user});setInterests(user.interests);}
      }catch(error){
        if(!active)return;
        if(error instanceof ApiError&&error.status===401)await persist().catch(()=>{});
        else setRestoreError('Não foi possível confirmar sua sessão. Verifique a conexão e tente novamente.');
      }finally{if(active)setRestoring(false);}
    }
    void restore();
    return ()=>{active=false;};
  },[persist,restoreAttempt]);

  function authenticated<T>(operation: (activeToken: string) => Promise<T>) {
    const activeToken = token.current;
    if (!activeToken) return Promise.reject(new Error('Entre na sua conta para continuar.'));
    return operation(activeToken).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 401 && token.current === activeToken) signOut();
      throw error;
    });
  }

  const refreshCatalog=useCallback(()=>{
    if(catalogRequest.current)return catalogRequest.current;
    setLoading(true);
    setLoadError('');
    const request=api.activities().then(setItems,error=>{
      setLoadError(error instanceof Error?error.message:'Não foi possível carregar as atividades.');
    }).finally(()=>{catalogRequest.current=undefined;setLoading(false);});
    catalogRequest.current=request;
    return request;
  },[]);

  useEffect(()=>{
    void refreshCatalog();
    api.categories().then(setCategories,()=>{});
  },[refreshCatalog]);

  const refreshAccount = useCallback(async () => {
    const activeToken = session?.token;
    if (!activeToken || token.current !== activeToken) return;
    const request = ++refreshId.current;
    const profileVersion = profileRevision.current;
    setAccountLoading(true);
    setAccountError('');
    try {
      const [profile, enrollments, metrics] = await Promise.all([
        api.profile(activeToken),
        session.user.role === 'participant' ? api.enrollments(activeToken) : [],
        session.user.role === 'institution' ? api.dashboard(activeToken) : undefined,
      ]);
      if (token.current !== activeToken || request !== refreshId.current) return;
      if (profileVersion === profileRevision.current) {
        setSession((current) => current && { ...current, user: profile });
        setInterests(profile.interests);
      }
      setEnrollmentIds(enrollments.map(({ activityId }) => activityId));
      setDashboard(metrics);
    } catch (error) {
      if (token.current !== activeToken || request !== refreshId.current) return;
      if (error instanceof ApiError && error.status === 401) signOut();
      else setAccountError(error instanceof Error ? error.message : 'Não foi possível atualizar o perfil.');
    } finally {
      if (token.current === activeToken && request === refreshId.current) setAccountLoading(false);
    }
  }, [session?.token, session?.user.role, signOut]);

  useEffect(() => { void refreshAccount(); }, [refreshAccount]);

  const refresh=useCallback(async()=>{
    await Promise.all([refreshCatalog(),refreshAccount(),api.categories().then(setCategories,()=>{})]);
  },[refreshCatalog,refreshAccount]);

  async function updateProfile(changes: ProfileChanges) {
    const currentToken = token.current;
    const user = await authenticated((key) => api.updateProfile(key, changes));
    if (currentToken !== token.current) return;
    profileRevision.current += 1;
    setSession((current) => current && { ...current, user });
  }

  async function saveInterests(selected: string[]) {
    const currentToken = token.current;
    const result = await authenticated((key) => api.updateInterests(key, selected));
    if (currentToken !== token.current) return;
    profileRevision.current += 1;
    setInterests(result.categories);
  }

  async function updateEnrollment(id: string, enrolled: boolean) {
    const currentToken = token.current;
    await authenticated((key) => api.enrollment(key, id, enrolled));
    if (currentToken !== token.current) return;
    setEnrollmentIds((ids) => enrolled ? [...new Set([...ids, id])] : ids.filter((value) => value !== id));
    void refresh();
  }

  async function publish(activity: NewActivity, id?: string) {
    const currentToken = token.current;
    const item = await authenticated((key) => id ? api.editInstitutionActivity(key, id, activity) : api.publish(key, activity));
    if (currentToken !== token.current) return;
    setItems((current) => [item, ...current.filter(({ id }) => id !== item.id)]);
    void refresh();
  }

  async function removeInstitutionActivity(id: string) {
    const currentToken = token.current;
    await authenticated((key) => api.removeInstitutionActivity(key, id));
    if (currentToken !== token.current) return;
    setItems((current) => current.filter((item) => item.id !== id));
    void refresh();
  }

  return {
    removeInstitutionActivity,
    unauthenticatedRoute, restoring, restoreError, sessionToken:session?.token,
    retryRestore:()=>{setRestoreError('');setRestoring(true);setRestoreAttempt(attempt=>attempt+1);},
    user: session?.user, name: session?.user.name ?? '', role: session?.user.role,
    items, categories, enrollmentIds, interests, dashboard, loading, loadError, accountLoading, accountError, refresh, refreshCatalog,
    login: async (email: string, password: string, institution = false) => startSession(await api.login(email, password, institution)),
    register: async (body: Registration) => startSession(await api.register(body)),
    signOut, updateProfile, saveInterests, updateEnrollment, publish,
    saveReview: async (id: string, rating: number) => {
      await authenticated((key) => api.review(key, id, rating));
      void refresh();
    },
  };
}

const AppContext = createContext<ReturnType<typeof useAppState> | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  return <AppContext.Provider value={useAppState()}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('AppProvider ausente');
  return context;
}
