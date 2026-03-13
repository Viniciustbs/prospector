const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const request = async (path: string, options?: RequestInit) => {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const json = await response.json();

  if (!response.ok) throw new Error(json.error || 'Erro na requisição');

  return json.data;
};

export const api = {
  search: (segment: string, city: string) =>
    request('/api/search', {
      method: 'POST',
      body: JSON.stringify({ segment, city }),
    }),

  getLeads: (params?: Record<string, string>) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`/api/leads${query}`);
  },

  getLeadById: (id: string) => request(`/api/leads/${id}`),

  updateLeadStatus: (id: string, status: string) =>
    request(`/api/leads/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  updateLeadNotes: (id: string, notes: string) =>
    request(`/api/leads/${id}/notes`, {
      method: 'PATCH',
      body: JSON.stringify({ notes }),
    }),

  getDashboard: () => request('/api/dashboard'),

  getCostReport: (year: number, month: number) => request(`/api/costs?year=${year}&month=${month}`),

  searchStream: (segment: string, city: string, onEvent: (event: any) => void): Promise<void> => {
    return new Promise((resolve, reject) => {
      const wsUrl = API_URL.replace(/^http/, 'ws') + '/ws/search';
      const ws = new WebSocket(wsUrl);
      let settled = false;

      ws.onopen = () => {
        ws.send(JSON.stringify({ segment, city }));
      };

      ws.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          onEvent(parsed);
          if (parsed.type === 'done' || parsed.type === 'error') {
            settled = true;
            ws.close();
            resolve();
          }
        } catch {}
      };

      ws.onerror = () => {
        if (!settled) {
          settled = true;
          reject(new Error('Erro na conexão WebSocket'));
        }
      };

      ws.onclose = () => {
        if (!settled) {
          settled = true;
          resolve();
        }
      };
    });
  },
};
