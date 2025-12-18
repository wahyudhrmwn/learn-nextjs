import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

export type ContentType = 
  | 'application/json'
  | 'application/xml'
  | 'application/x-www-form-urlencoded'
  | 'text/plain'
  | 'multipart/form-data';

export interface Header {
  key: string;
  value: string;
  enabled: boolean;
}

export interface QueryParam {
  key: string;
  value: string;
  enabled: boolean;
}

export interface ApiRequest {
  id: string;
  name: string;
  method: HttpMethod;
  url: string;
  headers: Header[];
  queryParams: QueryParam[];
  body: string;
  contentType: ContentType;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  time: number;
  size: number;
}

export interface ApiTesterState {
  requests: ApiRequest[];
  activeRequestId: string | null;
  response: ApiResponse | null;
  isRequesting: boolean;
  history: ApiRequest[];
  
  // Request Management
  createRequest: (name?: string) => void;
  updateRequest: (id: string, updates: Partial<ApiRequest>) => void;
  deleteRequest: (id: string) => void;
  duplicateRequest: (id: string) => void;
  setActiveRequest: (id: string | null) => void;
  
  // Headers & Params
  addHeader: (id: string, key: string, value: string) => void;
  updateHeader: (id: string, headerIndex: number, updates: Partial<Header>) => void;
  removeHeader: (id: string, headerIndex: number) => void;
  
  addQueryParam: (id: string, key: string, value: string) => void;
  updateQueryParam: (id: string, paramIndex: number, updates: Partial<QueryParam>) => void;
  removeQueryParam: (id: string, paramIndex: number) => void;
  
  // Execution
  executeRequest: (id: string) => Promise<void>;
  cancelRequest: () => void;
  
  // History
  addToHistory: (request: ApiRequest) => void;
  clearHistory: () => void;
  
  // Utilities
  getActiveRequest: () => ApiRequest | undefined;
  buildUrl: (request: ApiRequest) => string;
  formatResponse: (body: string, contentType: string) => string;
}

export const useApiTesterStore = create<ApiTesterState>()(
  persist(
    (set, get) => ({
      requests: [],
      activeRequestId: null,
      response: null,
      isRequesting: false,
      history: [],

      createRequest: (name) => {
        const newRequest: ApiRequest = {
          id: `req-${Date.now()}`,
          name: name || `New Request ${get().requests.length + 1}`,
          method: 'GET',
          url: '',
          headers: [
            { key: 'Content-Type', value: 'application/json', enabled: true },
          ],
          queryParams: [],
          body: '',
          contentType: 'application/json',
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        set((state) => ({
          requests: [...state.requests, newRequest],
          activeRequestId: newRequest.id,
        }));
      },

      updateRequest: (id, updates) => {
        set((state) => ({
          requests: state.requests.map((req) =>
            req.id === id ? { ...req, ...updates, updatedAt: new Date() } : req
          ),
        }));
      },

      deleteRequest: (id) => {
        set((state) => ({
          requests: state.requests.filter((req) => req.id !== id),
          activeRequestId: state.activeRequestId === id ? null : state.activeRequestId,
        }));
      },

      duplicateRequest: (id) => {
        const request = get().requests.find((r) => r.id === id);
        if (!request) return;

        const newRequest: ApiRequest = {
          ...request,
          id: `req-${Date.now()}`,
          name: `${request.name} (copy)`,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        set((state) => ({
          requests: [...state.requests, newRequest],
          activeRequestId: newRequest.id,
        }));
      },

      setActiveRequest: (id) => {
        set({ activeRequestId: id });
      },

      addHeader: (id, key, value) => {
        set((state) => ({
          requests: state.requests.map((req) =>
            req.id === id
              ? {
                  ...req,
                  headers: [...req.headers, { key, value, enabled: true }],
                  updatedAt: new Date(),
                }
              : req
          ),
        }));
      },

      updateHeader: (id, headerIndex, updates) => {
        set((state) => ({
          requests: state.requests.map((req) =>
            req.id === id
              ? {
                  ...req,
                  headers: req.headers.map((header, idx) =>
                    idx === headerIndex ? { ...header, ...updates } : header
                  ),
                  updatedAt: new Date(),
                }
              : req
          ),
        }));
      },

      removeHeader: (id, headerIndex) => {
        set((state) => ({
          requests: state.requests.map((req) =>
            req.id === id
              ? {
                  ...req,
                  headers: req.headers.filter((_, idx) => idx !== headerIndex),
                  updatedAt: new Date(),
                }
              : req
          ),
        }));
      },

      addQueryParam: (id, key, value) => {
        set((state) => ({
          requests: state.requests.map((req) =>
            req.id === id
              ? {
                  ...req,
                  queryParams: [...req.queryParams, { key, value, enabled: true }],
                  updatedAt: new Date(),
                }
              : req
          ),
        }));
      },

      updateQueryParam: (id, paramIndex, updates) => {
        set((state) => ({
          requests: state.requests.map((req) =>
            req.id === id
              ? {
                  ...req,
                  queryParams: req.queryParams.map((param, idx) =>
                    idx === paramIndex ? { ...param, ...updates } : param
                  ),
                  updatedAt: new Date(),
                }
              : req
          ),
        }));
      },

      removeQueryParam: (id, paramIndex) => {
        set((state) => ({
          requests: state.requests.map((req) =>
            req.id === id
              ? {
                  ...req,
                  queryParams: req.queryParams.filter((_, idx) => idx !== paramIndex),
                  updatedAt: new Date(),
                }
              : req
          ),
        }));
      },

      executeRequest: async (id) => {
        const request = get().requests.find((r) => r.id === id);
        if (!request || !request.url) return;

        set({ isRequesting: true, response: null });

        try {
          const url = get().buildUrl(request);
          const enabledHeaders = request.headers
            .filter((h) => h.enabled)
            .reduce((acc, h) => ({ ...acc, [h.key]: h.value }), {});

          const startTime = performance.now();
          
          const fetchOptions: RequestInit = {
            method: request.method,
            headers: enabledHeaders,
          };

          if (['POST', 'PUT', 'PATCH'].includes(request.method) && request.body) {
            fetchOptions.body = request.body;
          }

          const response = await fetch(url, fetchOptions);
          const endTime = performance.now();
          
          const responseText = await response.text();
          const contentType = response.headers.get('content-type') || '';
          const formattedBody = get().formatResponse(responseText, contentType);

          const responseHeaders: Record<string, string> = {};
          response.headers.forEach((value, key) => {
            responseHeaders[key] = value;
          });

          const apiResponse: ApiResponse = {
            status: response.status,
            statusText: response.statusText,
            headers: responseHeaders,
            body: formattedBody,
            time: endTime - startTime,
            size: new Blob([responseText]).size,
          };

          set({ response: apiResponse, isRequesting: false });
          get().addToHistory(request);
        } catch (error) {
          const errorResponse: ApiResponse = {
            status: 0,
            statusText: 'Error',
            headers: {},
            body: error instanceof Error ? error.message : 'Unknown error',
            time: 0,
            size: 0,
          };
          set({ response: errorResponse, isRequesting: false });
        }
      },

      cancelRequest: () => {
        set({ isRequesting: false });
      },

      addToHistory: (request) => {
        set((state) => ({
          history: [request, ...state.history].slice(0, 50),
        }));
      },

      clearHistory: () => {
        set({ history: [] });
      },

      getActiveRequest: () => {
        const { requests, activeRequestId } = get();
        return requests.find((req) => req.id === activeRequestId);
      },

      buildUrl: (request) => {
        let url = request.url;
        const enabledParams = request.queryParams.filter((p) => p.enabled && p.key);
        
        if (enabledParams.length > 0) {
          const params = enabledParams
            .map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`)
            .join('&');
          url += (url.includes('?') ? '&' : '?') + params;
        }
        
        return url;
      },

      formatResponse: (body, contentType) => {
        if (contentType.includes('application/json')) {
          try {
            return JSON.stringify(JSON.parse(body), null, 2);
          } catch {
            return body;
          }
        }
        return body;
      },
    }),
    {
      name: 'api-tester-storage',
    }
  )
);

