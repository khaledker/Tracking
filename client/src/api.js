const API = '/api';

async function request(url, options = {}) {
  const res = await fetch(`${API}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  habits: {
    list: () => request('/habits'),
    create: (data) => request('/habits', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/habits/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/habits/${id}`, { method: 'DELETE' }),
    log: (id, data) => request(`/habits/${id}/log`, { method: 'POST', body: JSON.stringify(data) }),
    removeLog: (id, logId) => request(`/habits/${id}/log/${logId}`, { method: 'DELETE' }),
    logs: (id) => request(`/habits/${id}/logs`),
  },
  dailyLogs: {
    list: () => request('/daily-logs'),
    create: (data) => request('/daily-logs', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id) => request(`/daily-logs/${id}`, { method: 'DELETE' }),
  },
  todos: {
    list: () => request('/todos'),
    create: (data) => request('/todos', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/todos/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/todos/${id}`, { method: 'DELETE' }),
  },
  rewards: {
    list: () => request('/rewards'),
    create: (data) => request('/rewards', { method: 'POST', body: JSON.stringify(data) }),
    claim: (id) => request(`/rewards/${id}/claim`, { method: 'POST' }),
    delete: (id) => request(`/rewards/${id}`, { method: 'DELETE' }),
  },
  achievements: {
    list: () => request('/achievements'),
  },
  analytics: {
    overview: () => request('/analytics/overview'),
  },
  phases: {
    list: () => request('/phases'),
    create: (data) => request('/phases', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/phases/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/phases/${id}`, { method: 'DELETE' }),
    addItem: (phaseId, data) => request(`/phases/${phaseId}/items`, { method: 'POST', body: JSON.stringify(data) }),
    updateItem: (phaseId, itemId, data) => request(`/phases/${phaseId}/items/${itemId}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteItem: (phaseId, itemId) => request(`/phases/${phaseId}/items/${itemId}`, { method: 'DELETE' }),
    toggleItem: (phaseId, itemId) => request(`/phases/${phaseId}/item/${itemId}/toggle`, { method: 'POST' }),
    passTest: (phaseId) => request(`/phases/${phaseId}/test`, { method: 'POST' }),
  },
};
