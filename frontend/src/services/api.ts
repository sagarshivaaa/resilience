const API_URL = import.meta.env.VITE_API_URL || '/api/v1';

// ---------------------------------------------------------------------------
// Types — mirror backend Pydantic schemas (architecture.md §1)
// ---------------------------------------------------------------------------

export interface Profile {
  id: number;
  username: string;
  display_name: string;
  avatar: string;
  age?: number | null;
  exam_target: string;
  region: string;
  phone_number?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  created_at: string;
}

export interface SignupRequest {
  username: string;
  password: string;
  display_name: string;
  avatar: string;
  age?: number | null;
  exam_target: string;
  region: string;
  phone_number?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface ProfileUpdate {
  display_name?: string;
  avatar?: string;
  age?: number | null;
  exam_target?: string;
  region?: string;
  phone_number?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
}

export interface MoodCheckIn {
  id: number;
  profile_id: number;
  mood_score: number;
  note?: string | null;
  stress_triggers?: string | null;
  ai_summary?: string | null;
  created_at: string;
}

export interface MoodCheckInCreate {
  mood_score: number;
  note?: string;
}

export interface Intervention {
  id: number;
  name: string;
  category: string;
  description: string;
  duration_minutes: number;
  instructions: string;
  link?: string | null;
}

export interface CheckInResponse {
  checkin: MoodCheckIn;
  suggested_interventions: Intervention[];
}

export interface InterventionLog {
  id: number;
  profile_id: number;
  intervention_id: number;
  mood_checkin_id?: number | null;
  mood_before: number;
  mood_after?: number | null;
  started_at: string;
  completed_at?: string | null;
}

export interface InterventionLogCreate {
  intervention_id: number;
  mood_checkin_id?: number | null;
  mood_before: number;
}

export interface Helpline {
  id: number;
  region: string;
  org_name: string;
  phone_number: string;
  description?: string | null;
}

export interface SuccessStory {
  id: number;
  name: string;
  headline: string;
  story: string;
  image_url?: string | null;
}

export interface Quote {
  id: number;
  text: string;
  author?: string | null;
}

export interface ChatMessage {
  id: number;
  profile_id: number;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface ChatResponse {
  user_message: ChatMessage;
  assistant_message: ChatMessage;
}

export interface ResilienceTrendPoint {
  date: string;
  score: number;
}

export interface ResilienceScore {
  score: number;
  trend: ResilienceTrendPoint[];
}

// ---------------------------------------------------------------------------
// Typed error carrying the backend message (for inline form errors on 401/400)
// ---------------------------------------------------------------------------

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function extractMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data?.detail === 'string') return data.detail;
    if (Array.isArray(data?.detail) && data.detail[0]?.msg) return data.detail[0].msg;
    if (typeof data?.message === 'string') return data.message;
  } catch {
    /* response had no JSON body */
  }
  return fallback;
}

// Every request includes credentials so the httpOnly access_token cookie is sent.
async function request<T>(
  path: string,
  options: RequestInit = {},
  fallbackError = 'Request failed'
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!response.ok) {
    throw new ApiError(await extractMessage(response, fallbackError), response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// API surface
// ---------------------------------------------------------------------------

export const api = {
  // Auth
  signup(body: SignupRequest): Promise<Profile> {
    return request<Profile>('/auth/signup', { method: 'POST', body: JSON.stringify(body) }, 'Sign up failed');
  },
  login(body: LoginRequest): Promise<Profile> {
    return request<Profile>('/auth/login', { method: 'POST', body: JSON.stringify(body) }, 'Login failed');
  },
  logout(): Promise<void> {
    return request<void>('/auth/logout', { method: 'POST' }, 'Logout failed');
  },
  getMe(): Promise<Profile> {
    return request<Profile>('/auth/me', { method: 'GET' }, 'Not authenticated');
  },

  // Profile
  updateProfile(body: ProfileUpdate): Promise<Profile> {
    return request<Profile>('/profiles/me', { method: 'PUT', body: JSON.stringify(body) }, 'Could not update profile');
  },

  // Check-ins
  createCheckIn(body: MoodCheckInCreate): Promise<CheckInResponse> {
    return request<CheckInResponse>('/checkins/', { method: 'POST', body: JSON.stringify(body) }, 'Could not save check-in');
  },
  getCheckIns(): Promise<MoodCheckIn[]> {
    return request<MoodCheckIn[]>('/checkins/', { method: 'GET' }, 'Could not load check-ins');
  },

  // Interventions
  getInterventions(): Promise<Intervention[]> {
    return request<Intervention[]>('/interventions/', { method: 'GET' }, 'Could not load interventions');
  },
  createInterventionLog(body: InterventionLogCreate): Promise<InterventionLog> {
    return request<InterventionLog>('/intervention-logs/', { method: 'POST', body: JSON.stringify(body) }, 'Could not start intervention');
  },
  recheckInterventionLog(id: number, moodAfter: number): Promise<InterventionLog> {
    return request<InterventionLog>(
      `/intervention-logs/${id}/recheck`,
      { method: 'PUT', body: JSON.stringify({ mood_after: moodAfter }) },
      'Could not record re-check'
    );
  },
  getInterventionLogs(): Promise<InterventionLog[]> {
    return request<InterventionLog[]>('/intervention-logs/', { method: 'GET' }, 'Could not load history');
  },

  // Resilience
  getResilienceScore(): Promise<ResilienceScore> {
    return request<ResilienceScore>('/resilience/me', { method: 'GET' }, 'Could not load resilience score');
  },

  // Public data
  getHelplines(region?: string): Promise<Helpline[]> {
    const q = region ? `?region=${encodeURIComponent(region)}` : '';
    return request<Helpline[]>(`/helplines/${q}`, { method: 'GET' }, 'Could not load helplines');
  },
  getSuccessStories(): Promise<SuccessStory[]> {
    return request<SuccessStory[]>('/success-stories/', { method: 'GET' }, 'Could not load stories');
  },
  getQuotes(): Promise<Quote[]> {
    return request<Quote[]>('/quotes/', { method: 'GET' }, 'Could not load quotes');
  },

  // Chat
  sendChatMessage(content: string): Promise<ChatResponse> {
    return request<ChatResponse>('/chat/', { method: 'POST', body: JSON.stringify({ content }) }, 'Message failed to send');
  },
  getChatHistory(): Promise<ChatMessage[]> {
    return request<ChatMessage[]>('/chat/', { method: 'GET' }, 'Could not load chat history');
  },
};
