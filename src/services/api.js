import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const fetchWithError = async (endpoint, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }
  return response.json();
};

export const api = {
  // Dashboard
  useDashboard: (days = 7) => {
    return useQuery({
      queryKey: ['dashboard', days],
      queryFn: () => fetchWithError(`/api/analytics/dashboard?days=${days}`),
    });
  },

  // Brands
  useBrands: (secteur = '') => {
    return useQuery({
      queryKey: ['brands', secteur],
      queryFn: () => fetchWithError(`/api/brands${secteur ? `?secteur=${secteur}` : ''}`),
    });
  },

  useBrandDetails: (id) => {
    return useQuery({
      queryKey: ['brand', id],
      queryFn: () => fetchWithError(`/api/brands/${id}`),
      enabled: !!id,
    });
  },

  useCreateBrand: () => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: (newBrand) => fetchWithError('/api/brands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBrand),
      }),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['brands'] });
      },
    });
  },

  useUpdateBrand: () => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: ({ id, ...updateData }) => fetchWithError(`/api/brands/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      }),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['brands'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      },
    });
  },

  useDeleteBrand: () => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: (id) => fetchWithError(`/api/brands/${id}`, {
        method: 'DELETE',
      }),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['brands'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      },
    });
  },

  // Engagements
  useEngagementStats: (brandId) => {
    return useQuery({
      queryKey: ['engagement-stats', brandId],
      queryFn: () => fetchWithError(`/api/engagements/stats/${brandId}`),
      enabled: !!brandId,
    });
  },

  useEngagementTrend: (brandId, days = 30) => {
    return useQuery({
      queryKey: ['engagement-trend', brandId, days],
      queryFn: () => fetchWithError(`/api/engagements/trend/${brandId}?days=${days}`),
      enabled: !!brandId,
    });
  },

  // Mentions
  useMentions: (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value);
      }
    });
    return useQuery({
      queryKey: ['mentions', filters],
      queryFn: () => fetchWithError(`/api/mentions?${params.toString()}`),
    });
  },

  useMentionDetails: (id) => {
    return useQuery({
      queryKey: ['mention', id],
      queryFn: () => fetchWithError(`/api/mentions/${id}`),
      enabled: !!id,
    });
  },

  useMentionsStatsPlatform: (brandId) => {
    return useQuery({
      queryKey: ['mentions-stats-platform', brandId],
      queryFn: () => fetchWithError(`/api/mentions/stats/platform?brand_id=${brandId}`),
      enabled: !!brandId,
    });
  },

  useTopMentions: (brandId, limit = 10) => {
    return useQuery({
      queryKey: ['top-mentions', brandId, limit],
      queryFn: () => fetchWithError(`/api/mentions/top/${brandId}?limit=${limit}`),
      enabled: !!brandId,
    });
  },

  useMentionsTimeline: (brandId, days = 30) => {
    return useQuery({
      queryKey: ['mentions-timeline', brandId, days],
      queryFn: () => fetchWithError(`/api/mentions/timeline/${brandId}?days=${days}`),
      enabled: !!brandId,
    });
  },

  useMentionsOverview: (brandId) => {
    return useQuery({
      queryKey: ['mentions-overview', brandId],
      queryFn: () => fetchWithError(`/api/mentions/stats/overview/${brandId}`),
      enabled: !!brandId,
    });
  },

  // Posts
  usePosts: (brandId, limit = 20) => {
    const params = new URLSearchParams();
    if (brandId) params.append('brand_id', brandId);
    params.append('limit', limit);
    return useQuery({
      queryKey: ['posts', brandId, limit],
      queryFn: () => fetchWithError(`/api/posts?${params.toString()}`),
    });
  },

  // Sentiments
  useSentimentStats: (brandId) => {
    return useQuery({
      queryKey: ['sentiment-stats', brandId],
      queryFn: () => fetchWithError(`/api/sentiments/stats/${brandId}`),
      enabled: !!brandId,
    });
  },

  useSentimentTrend: (brandId, days = 30) => {
    return useQuery({
      queryKey: ['sentiment-trend', brandId, days],
      queryFn: () => fetchWithError(`/api/sentiments/trend/${brandId}?days=${days}`),
      enabled: !!brandId,
    });
  },

  // Sectors
  useSectors: () => {
    return useQuery({
      queryKey: ['sectors'],
      queryFn: () => fetchWithError('/api/sectors'),
    });
  },

  useCreateSector: () => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: (newSector) => fetchWithError('/api/sectors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSector),
      }),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['sectors'] });
      },
    });
  },

  useUpdateSector: () => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: ({ id, ...updateData }) => fetchWithError(`/api/sectors/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      }),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['sectors'] });
        queryClient.invalidateQueries({ queryKey: ['brands'] });
      },
    });
  },

  useDeleteSector: () => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: (id) => fetchWithError(`/api/sectors/${id}`, {
        method: 'DELETE',
      }),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['sectors'] });
        queryClient.invalidateQueries({ queryKey: ['brands'] });
      },
    });
  },
};
