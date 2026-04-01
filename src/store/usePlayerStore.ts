import { create } from 'zustand';
import { Audio, AVPlaybackStatus } from 'expo-av';
import { createMMKV } from 'react-native-mmkv';
import { Song, RepeatMode } from '../types';
import { getArtistNames, getImageUrl, getStreamUrl } from '../utils/formatTime';

const storage = createMMKV({ id: 'player-storage' });
const QUEUE_KEY = 'player_queue';
const INDEX_KEY = 'player_index';

let currentSound: Audio.Sound | null = null;

interface PlayerState {
  queue: Song[];
  currentIndex: number;
  isPlaying: boolean;
  repeatMode: RepeatMode;
  shuffleEnabled: boolean;
  position: number;
  duration: number;

  setQueue: (songs: Song[], startIndex?: number) => Promise<void>;
  addToQueue: (song: Song) => Promise<void>;
  removeFromQueue: (index: number) => void;
  playTrack: (index: number) => Promise<void>;
  togglePlay: () => Promise<void>;
  skipNext: () => Promise<void>;
  skipPrevious: () => Promise<void>;
  toggleShuffle: () => void;
  cycleRepeatMode: () => void;
  seekTo: (position: number) => Promise<void>;
  setCurrentIndex: (index: number) => void;
  setIsPlaying: (playing: boolean) => void;
  loadPersistedQueue: () => void;
  persistQueue: () => void;
}

async function loadAndPlayTrack(song: Song, store: PlayerState) {
  // Unload previous sound
  if (currentSound) {
    try {
      await currentSound.unloadAsync();
    } catch {}
    currentSound = null;
  }

  const url = getStreamUrl(song.downloadUrl);
  if (!url) return;

  try {
    const { sound } = await Audio.Sound.createAsync(
      { uri: url },
      { shouldPlay: true },
      (status: AVPlaybackStatus) => {
        if (!status.isLoaded) return;
        const state = usePlayerStore.getState();
        usePlayerStore.setState({
          position: status.positionMillis / 1000,
          duration: (status.durationMillis || 0) / 1000,
          isPlaying: status.isPlaying,
        });

        // Handle track completion
        if (status.didJustFinish) {
          const { repeatMode } = state;
          if (repeatMode === 'track') {
            sound.replayAsync();
          } else {
            state.skipNext();
          }
        }
      }
    );
    currentSound = sound;
  } catch (e) {
    console.error('Error loading audio:', e);
  }
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  queue: [],
  currentIndex: -1,
  isPlaying: false,
  repeatMode: 'off',
  shuffleEnabled: false,
  position: 0,
  duration: 0,

  setQueue: async (songs, startIndex = 0) => {
    set({ queue: songs, currentIndex: startIndex, position: 0, duration: 0 });
    get().persistQueue();
    await loadAndPlayTrack(songs[startIndex], get());
  },

  addToQueue: async (song) => {
    const { queue } = get();
    set({ queue: [...queue, song] });
    get().persistQueue();
  },

  removeFromQueue: (index) => {
    const { queue, currentIndex } = get();
    if (index === currentIndex) return;
    const newQueue = [...queue];
    newQueue.splice(index, 1);
    const newIndex = index < currentIndex ? currentIndex - 1 : currentIndex;
    set({ queue: newQueue, currentIndex: newIndex });
    get().persistQueue();
  },

  playTrack: async (index) => {
    const { queue } = get();
    if (index < 0 || index >= queue.length) return;
    set({ currentIndex: index, position: 0, duration: 0 });
    get().persistQueue();
    await loadAndPlayTrack(queue[index], get());
  },

  togglePlay: async () => {
    if (!currentSound) return;
    const { isPlaying } = get();
    if (isPlaying) {
      await currentSound.pauseAsync();
    } else {
      await currentSound.playAsync();
    }
  },

  skipNext: async () => {
    const { queue, currentIndex, shuffleEnabled, repeatMode } = get();
    if (queue.length === 0) return;

    let nextIndex: number;
    if (shuffleEnabled) {
      if (queue.length <= 1) {
        nextIndex = 0;
      } else {
        do {
          nextIndex = Math.floor(Math.random() * queue.length);
        } while (nextIndex === currentIndex);
      }
    } else if (currentIndex >= queue.length - 1) {
      if (repeatMode === 'queue') {
        nextIndex = 0;
      } else {
        return;
      }
    } else {
      nextIndex = currentIndex + 1;
    }

    set({ currentIndex: nextIndex, position: 0, duration: 0 });
    get().persistQueue();
    await loadAndPlayTrack(queue[nextIndex], get());
  },

  skipPrevious: async () => {
    const { queue, currentIndex, repeatMode } = get();
    if (queue.length === 0) return;

    let prevIndex: number;
    if (currentIndex <= 0) {
      if (repeatMode === 'queue') {
        prevIndex = queue.length - 1;
      } else {
        // Restart current track
        if (currentSound) await currentSound.setPositionAsync(0);
        return;
      }
    } else {
      prevIndex = currentIndex - 1;
    }

    set({ currentIndex: prevIndex, position: 0, duration: 0 });
    get().persistQueue();
    await loadAndPlayTrack(queue[prevIndex], get());
  },

  toggleShuffle: () => {
    set((state) => ({ shuffleEnabled: !state.shuffleEnabled }));
  },

  cycleRepeatMode: () => {
    const { repeatMode } = get();
    let newMode: RepeatMode;
    if (repeatMode === 'off') newMode = 'queue';
    else if (repeatMode === 'queue') newMode = 'track';
    else newMode = 'off';
    set({ repeatMode: newMode });
  },

  seekTo: async (position) => {
    if (!currentSound) return;
    await currentSound.setPositionAsync(position * 1000);
  },

  setCurrentIndex: (index) => set({ currentIndex: index }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),

  loadPersistedQueue: () => {
    try {
      const queueStr = storage.getString(QUEUE_KEY);
      const indexStr = storage.getString(INDEX_KEY);
      if (queueStr) {
        const songs: Song[] = JSON.parse(queueStr);
        const index = indexStr ? parseInt(indexStr, 10) : 0;
        if (songs.length > 0) {
          set({
            queue: songs,
            currentIndex: index >= 0 && index < songs.length ? index : 0,
          });
        }
      }
    } catch (e) {
      console.error('Error loading persisted queue:', e);
    }
  },

  persistQueue: () => {
    const { queue, currentIndex } = get();
    storage.set(QUEUE_KEY, JSON.stringify(queue));
    storage.set(INDEX_KEY, currentIndex.toString());
  },
}));
