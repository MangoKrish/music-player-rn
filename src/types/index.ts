export interface ImageUrl {
  quality: string;
  url: string;
}

export interface DownloadUrl {
  quality: string;
  url: string;
}

export interface ArtistInfo {
  id: string;
  name: string;
  image?: ImageUrl[];
  url?: string;
}

export interface Album {
  id: string;
  name: string;
  url?: string;
}

export interface Song {
  id: string;
  name: string;
  type: string;
  year: string;
  duration: number;
  language: string;
  playCount?: number;
  hasLyrics?: boolean;
  album: Album;
  artists: {
    primary: ArtistInfo[];
    all?: ArtistInfo[];
  };
  primaryArtists?: string;
  image: ImageUrl[];
  downloadUrl: DownloadUrl[];
}

export interface SearchResponse {
  success: boolean;
  data: {
    total: number;
    start: number;
    results: Song[];
  };
}

export interface SongResponse {
  success: boolean;
  data: Song[];
}

export interface SuggestionsResponse {
  success: boolean;
  data: Song[];
}

export type RepeatMode = 'off' | 'track' | 'queue';

export type RootStackParamList = {
  Home: undefined;
  Player: undefined;
  Queue: undefined;
};
