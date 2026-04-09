const getToken = () => localStorage.getItem('inkventory_token')

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = { ...options?.headers as Record<string, string> }
  if (token) headers['Authorization'] = `Bearer ${token}`
  if (options?.body && typeof options.body === 'string') {
    headers['Content-Type'] = 'application/json'
  }
  const res = await fetch(`/api${path}`, { ...options, headers })
  if (res.status === 204) return undefined as T
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || res.statusText)
  }
  return res.json()
}

export const api = {
  // Auth
  login: (username: string, password: string) =>
    request<{ token: string }>('/auth/login', {
      method: 'POST', body: JSON.stringify({ username, password })
    }),
  checkAuth: () => request<{ authenticated: boolean }>('/auth/check'),

  // Stats
  getStats: () => request<import('./types').Stats>('/stats'),

  // Pens
  listPens: () => request<import('./types').Pen[]>('/pens'),
  getPen: (id: number) => request<import('./types').Pen>(`/pens/${id}`),
  createPen: (pen: Partial<import('./types').Pen>) =>
    request<import('./types').Pen>('/pens', { method: 'POST', body: JSON.stringify(pen) }),
  updatePen: (id: number, pen: Partial<import('./types').Pen>) =>
    request<import('./types').Pen>(`/pens/${id}`, { method: 'PUT', body: JSON.stringify(pen) }),
  deletePen: (id: number) =>
    request<void>(`/pens/${id}`, { method: 'DELETE' }),

  // Inks
  listInks: () => request<import('./types').Ink[]>('/inks'),
  getInk: (id: number) => request<import('./types').Ink>(`/inks/${id}`),
  createInk: (ink: Partial<import('./types').Ink>) =>
    request<import('./types').Ink>('/inks', { method: 'POST', body: JSON.stringify(ink) }),
  updateInk: (id: number, ink: Partial<import('./types').Ink>) =>
    request<import('./types').Ink>(`/inks/${id}`, { method: 'PUT', body: JSON.stringify(ink) }),
  deleteInk: (id: number) =>
    request<void>(`/inks/${id}`, { method: 'DELETE' }),

  // Fills
  listFills: (activeOnly?: boolean) =>
    request<import('./types').Fill[]>(`/fills${activeOnly ? '?active=true' : ''}`),
  getFill: (id: number) => request<import('./types').Fill>(`/fills/${id}`),
  listPenFills: (penId: number) => request<import('./types').Fill[]>(`/pens/${penId}/fills`),
  listInkFills: (inkId: number) => request<import('./types').Fill[]>(`/inks/${inkId}/fills`),
  createFill: (fill: Partial<import('./types').Fill>) =>
    request<import('./types').Fill>('/fills', { method: 'POST', body: JSON.stringify(fill) }),
  updateFill: (id: number, fill: Partial<import('./types').Fill>) =>
    request<import('./types').Fill>(`/fills/${id}`, { method: 'PUT', body: JSON.stringify(fill) }),
  cleanFill: (id: number) =>
    request<import('./types').Fill>(`/fills/${id}/clean`, { method: 'POST' }),
  deleteFill: (id: number) =>
    request<void>(`/fills/${id}`, { method: 'DELETE' }),

  // Photos
  listPhotos: (entityType: string, entityId: number) =>
    request<import('./types').PhotoMeta[]>(`/${entityType}/${entityId}/photos`),
  uploadPhoto: (entityType: string, entityId: number, file: File, caption?: string) => {
    const form = new FormData()
    form.append('file', file)
    if (caption) form.append('caption', caption)
    const token = getToken()
    return fetch(`/api/${entityType}/${entityId}/photos`, {
      method: 'POST',
      body: form,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).then(r => {
      if (!r.ok) throw new Error('Upload failed')
      return r.json() as Promise<import('./types').PhotoMeta>
    })
  },
  deletePhoto: (id: number) =>
    request<void>(`/photos/${id}`, { method: 'DELETE' }),
  photoUrl: (id: number) => `/api/photos/${id}/data`,

  // Papers
  listPapers: () => request<import('./types').Paper[]>('/papers'),
  getPaper: (id: number) => request<import('./types').Paper>(`/papers/${id}`),
  createPaper: (paper: Partial<import('./types').Paper>) =>
    request<import('./types').Paper>('/papers', { method: 'POST', body: JSON.stringify(paper) }),
  updatePaper: (id: number, paper: Partial<import('./types').Paper>) =>
    request<import('./types').Paper>(`/papers/${id}`, { method: 'PUT', body: JSON.stringify(paper) }),
  deletePaper: (id: number) =>
    request<void>(`/papers/${id}`, { method: 'DELETE' }),

  // Writing Samples
  listWritingSamples: () => request<import('./types').WritingSample[]>('/writing-samples'),
  getWritingSample: (id: number) => request<import('./types').WritingSample>(`/writing-samples/${id}`),
  writingSampleImageUrl: (id: number) => `/api/writing-samples/${id}/image`,
  createWritingSample: (file: File, caption?: string, notes?: string) => {
    const form = new FormData()
    form.append('file', file)
    if (caption) form.append('caption', caption)
    if (notes) form.append('notes', notes)
    const token = getToken()
    return fetch('/api/writing-samples', {
      method: 'POST',
      body: form,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).then(r => {
      if (!r.ok) throw new Error('Upload failed')
      return r.json() as Promise<import('./types').WritingSample>
    })
  },
  updateWritingSample: (id: number, data: { caption: string; notes: string }) =>
    request<import('./types').WritingSample>(`/writing-samples/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteWritingSample: (id: number) =>
    request<void>(`/writing-samples/${id}`, { method: 'DELETE' }),

  // Sample Regions
  listSampleRegions: (wsId: number) =>
    request<import('./types').SampleRegion[]>(`/writing-samples/${wsId}/regions`),
  createSampleRegion: (wsId: number, region: Partial<import('./types').SampleRegion>) =>
    request<import('./types').SampleRegion>(`/writing-samples/${wsId}/regions`, { method: 'POST', body: JSON.stringify(region) }),
  updateSampleRegion: (wsId: number, regionId: number, region: Partial<import('./types').SampleRegion>) =>
    request<import('./types').SampleRegion>(`/writing-samples/${wsId}/regions/${regionId}`, { method: 'PUT', body: JSON.stringify(region) }),
  deleteSampleRegion: (wsId: number, regionId: number) =>
    request<void>(`/writing-samples/${wsId}/regions/${regionId}`, { method: 'DELETE' }),
}
