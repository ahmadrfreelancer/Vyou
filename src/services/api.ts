const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || '/api/v1';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  errors?: any[];
}

export async function apiRequest<T = any>(path: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  const contentType = res.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await res.json()
    : { success: false, message: await res.text(), data: null };

  if (!res.ok) {
    const error = new Error(payload?.message || `Request failed (${res.status})`) as Error & {
      status?: number;
      payload?: any;
    };
    error.status = res.status;
    error.payload = payload;
    throw error;
  }

  return payload as ApiResponse<T>;
}
