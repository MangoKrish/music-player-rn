import { SearchResponse, SongResponse, SuggestionsResponse } from '../types';

const BASE_URL = 'https://saavn.sumit.co';

async function fetchApi<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`);
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return response.json();
}

export async function searchSongs(
  query: string,
  page: number = 1,
  limit: number = 20
): Promise<SearchResponse> {
  return fetchApi<SearchResponse>(
    `/api/search/songs?query=${encodeURIComponent(query)}&page=${page}&limit=${limit}`
  );
}

export async function getSongById(id: string): Promise<SongResponse> {
  return fetchApi<SongResponse>(`/api/songs/${id}`);
}

export async function getSongSuggestions(
  id: string
): Promise<SuggestionsResponse> {
  return fetchApi<SuggestionsResponse>(`/api/songs/${id}/suggestions`);
}
