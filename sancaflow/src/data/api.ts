import type { Activity } from './mock';
import {catalogArtwork} from './catalog-artwork';

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'participant' | 'institution';
  phone: string | null;
  address: string | null;
  avatarUrl: string | null;
  locationLabel: string | null;
  notificationsEnabled: boolean;
};

export type Session = { user: User; token: string };
export type Registration = Pick<User, 'role' | 'name' | 'email'> & {
  password: string;
  avatarUrl?: string;
  phone?: string;
  document?: string;
  responsibleName?: string;
  address?: string;
};
export type Profile = User & { interests: string[] };
export type ProfileChanges = Partial<Pick<User, 'name' | 'email' | 'phone' | 'address' | 'avatarUrl' | 'locationLabel' | 'notificationsEnabled'>>;
export type NewActivity = Pick<Activity, 'title' | 'category' | 'date' | 'time' | 'address' | 'description'> & {
  latitude?: number;
  longitude?: number;
  capacity?: number | null;
  minimumAge?: number | null;
  maximumAge?: number | null;
  imageUrl?: string;
};
type ApiActivity = Omit<Activity, 'image' | 'schedule' | 'institutionLogo'> & { imageUrl: string | null; schedule: string | null };
type DashboardResponse = {
  metrics: { activityCount: number; upcomingActivityCount: number; activeEnrollmentCount: number };
  categories: { category: string; activeEnrollmentCount: number }[];
  upcomingActivities: ApiActivity[];
};
export type Dashboard = Omit<DashboardResponse, 'upcomingActivities'> & { upcomingActivities: Activity[] };
export type Category = { id: string; name: string };

export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

function apiBase() {
  const origin = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
  if (!origin || !/^https?:\/\//i.test(origin)) {
    throw new ApiError('Configure EXPO_PUBLIC_API_URL com o endereço da API do SancaFlow.');
  }
  return origin.endsWith('/api/v1') ? origin : origin + '/api/v1';
}

async function request<T>(
  path: string,
  { method = 'GET', token, body }: { method?: string; token?: string; body?: object } = {},
) {
  const url = apiBase() + path;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), body&&('imageUrl' in body||'avatarUrl' in body)?90000:15000);
  try {
    const result = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: 'Bearer ' + token }),
      },
      body: body && JSON.stringify(body),
    });
    const payload = await result.json().catch(() => null);
    if (!result.ok) throw new ApiError(payload?.error?.message || 'A solicitação falhou.', result.status);
    if (result.status === 204) return undefined as T;
    if (!payload || typeof payload !== 'object' || !('data' in payload)) throw new ApiError('A API retornou uma resposta inesperada.');
    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(controller.signal.aborted
      ? 'A API demorou a responder. Tente novamente.'
      : 'Não foi possível acessar a API do SancaFlow.');
  } finally {
    clearTimeout(timer);
  }
}

async function data<T>(path: string, options?: Parameters<typeof request>[1]) {
  return (await request<{ data: T }>(path, options)).data;
}

export function mediaUrl(path:string){
  return path.startsWith('/')?apiBase()+path:path;
}

function mapActivity({ imageUrl, ...item }: ApiActivity): Activity {
  const artwork=catalogArtwork(item);
  return {
    ...item,
    image: imageUrl ? { uri: mediaUrl(imageUrl) } : artwork.photo,
    institutionLogo:artwork.logo,
    schedule: item.schedule || [item.date.split('-').reverse().join('/'), item.time].filter(Boolean).join(' • '),
  };
}

export const api = {
  login: (email: string, password: string, institution = false) =>
    data<Session>(institution ? '/auth/institution/login' : '/auth/login', { method: 'POST', body: { email, password } }),
  register: (body: Registration) => data<Session>('/auth/register', { method: 'POST', body }),
  forgotPassword: (email: string) => data<{ message: string }>('/auth/forgot-password', { method: 'POST', body: { email } }),
  resetPassword: (token: string, password: string) => data<{ message: string }>('/auth/reset-password', { method: 'POST', body: { token, password } }),
  profile: (token: string) => data<Profile>('/users/me', { token }),
  updateProfile: (token: string, body: ProfileChanges) => data<User>('/users/me', { method: 'PATCH', token, body }),
  updateInterests: (token: string, categories: string[]) => data<{ categories: string[] }>('/users/me/interests', { method: 'PUT', token, body: { categories } }),
  categories: () => data<Category[]>('/categories'),
  async activities() {
    const items = new Map<string, Activity>();
    let page = 1;
    let pages = 1;
    do {
      const result = await request<{ data: ApiActivity[]; pagination: { pages: number } }>('/activities?limit=100&page=' + page);
      for (const activity of result.data) items.set(activity.id, mapActivity(activity));
      pages = result.pagination.pages;
      page += 1;
    } while (page <= pages);
    return [...items.values()];
  },
  activity: async (id: string) => mapActivity(await data<ApiActivity>('/activities/' + encodeURIComponent(id))),
  async institutionActivities(token: string, date: string) {
    const query = new URLSearchParams({ dateFrom: date, dateTo: date, limit: '100' });
    const items: Activity[] = [];
    for (let page = 1; ; page += 1) {
      query.set('page', String(page));
      const result = await request<{ data: ApiActivity[]; pagination: { pages: number } }>(
        '/institution/activities?' + query.toString(), { token },
      );
      items.push(...result.data.map(mapActivity));
      if (page >= result.pagination.pages) return items;
    }
  },
  publish: async (token: string, body: NewActivity) => mapActivity(await data<ApiActivity>('/institution/activities', { method: 'POST', token, body })),
  editInstitutionActivity: async (token: string, id: string, body: NewActivity) =>
    mapActivity(await data<ApiActivity>('/institution/activities/' + encodeURIComponent(id), { method: 'PATCH', token, body })),
  removeInstitutionActivity: (token: string, id: string) =>
    request<void>('/institution/activities/' + encodeURIComponent(id), { method: 'DELETE', token }),
  enrollments: (token: string) => data<{ activityId: string }[]>('/me/enrollments', { token }),
  enrollment: (token: string, id: string, enrolled: boolean) => data(
    '/' + encodeURIComponent(id) + '/enrollments' + (enrolled ? '' : '/me'),
    { method: enrolled ? 'POST' : 'DELETE', token },
  ),
  review: (token: string, id: string, rating: number) => data('/' + encodeURIComponent(id) + '/review', { method: 'PUT', token, body: { rating } }),
  async dashboard(token: string): Promise<Dashboard> {
    const result = await data<DashboardResponse>('/institution/dashboard', { token });
    return { ...result, upcomingActivities: result.upcomingActivities.map(mapActivity) };
  },
};
