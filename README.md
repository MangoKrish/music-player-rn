# Music Player - React Native

A full-featured music player app built with React Native (Expo) that streams music from the JioSaavn API. Features include search with infinite scroll, full audio playback with background support, queue management, and persistent queue storage.

## Features

- **Search**: Debounced search input with infinite scroll pagination
- **Audio Playback**: Full playback via `expo-av` with background audio support
- **Mini Player**: Persistent bottom bar visible across all screens, perfectly synced with the full player
- **Full Player**: Large album art, seek bar, play/pause, skip, shuffle, and repeat controls
- **Queue Management**: Tap to play, remove songs from queue
- **Persistence**: Queue saved locally with MMKV — survives app restarts
- **Shuffle & Repeat**: Shuffle mode, repeat-all, and repeat-one modes

## Tech Stack

| Library | Purpose |
|---------|---------|
| React Native (Expo SDK 54) | Cross-platform mobile framework |
| TypeScript | Type safety |
| React Navigation v7 (Stack) | Screen navigation (v6+ compatible API) |
| Zustand | Lightweight state management |
| expo-av | Audio playback with background support |
| react-native-mmkv | High-performance local storage (sync, O(1) reads) |
| @react-native-community/slider | Seek bar |

## Prerequisites

- Node.js >= 18
- EAS CLI: `npm install -g eas-cli`
- An Expo account (for EAS builds)
- Android device (audio playback is unreliable on emulators)

## Setup

```bash
# Clone the repository
git clone <repo-url>
cd MusicPlayer

# Install dependencies
npm install

# Login to Expo (required for EAS builds)
eas login

# Build a development client for Android
eas build --profile development --platform android

# Start the dev server
npx expo start --dev-client
```

> **Important**: This app uses native modules (MMKV, expo-av). You **cannot** use Expo Go — you must build a development client.

## Building the APK

```bash
# Build a standalone APK
eas build --profile preview --platform android
```

The APK will be available for download from the EAS dashboard after the build completes.

## Architecture

### Project Structure

```
src/
├── api/
│   └── saavn.ts              # API client with typed responses
├── components/
│   ├── MiniPlayer.tsx         # Persistent mini player bar
│   ├── SongItem.tsx           # Reusable song list item
│   ├── SearchBar.tsx          # Debounced search input
│   └── QueueItem.tsx          # Queue item with remove action
├── navigation/
│   └── AppNavigator.tsx       # Stack navigator setup
├── screens/
│   ├── HomeScreen.tsx         # Search + song list
│   ├── PlayerScreen.tsx       # Full player UI
│   └── QueueScreen.tsx        # Queue management
├── store/
│   └── usePlayerStore.ts      # Zustand store for all player state
├── services/
│   └── trackPlayerService.ts  # Audio mode configuration (expo-av)
├── types/
│   └── index.ts               # TypeScript interfaces
├── utils/
│   └── formatTime.ts          # Duration formatting + helpers
└── theme/
    └── colors.ts              # Color constants
```

### State Management: Single Source of Truth

The app follows a unidirectional data flow pattern:

```
API Response → expo-av (Audio.Sound) → onPlaybackStatusUpdate → Zustand Store → UI Components
```

1. **expo-av `Audio.Sound`** handles native audio playback
2. **`onPlaybackStatusUpdate` callback** feeds position, duration, and playback state into the Zustand store
3. **Zustand store** is the single source of truth for all UI
4. **Both Mini Player and Full Player** read from the same store — no separate state, no sync issues

### Queue Persistence

Queue state is persisted using MMKV (synchronous, O(1) key-value storage):
- On queue change: songs and current index are serialized to MMKV
- On app start: persisted queue is loaded into the store
- No autoplay on restart — user must explicitly press play

## API

The app uses the [JioSaavn API](https://saavn.sumit.co/) (no API key required):

- `GET /api/search/songs?query={query}&page={page}&limit={limit}` — Search songs
- `GET /api/songs/{id}` — Get song by ID
- `GET /api/songs/{id}/suggestions` — Get song suggestions

Default streaming quality: **160kbps** (balances audio quality vs data usage).

## Trade-offs & Design Decisions

| Decision | Rationale |
|----------|-----------|
| **expo-av over react-native-track-player** | See [compatibility note](#why-expo-av-instead-of-react-native-track-player) below |
| **Zustand over Redux Toolkit** | Less boilerplate, simpler async handling, no action creators or reducers needed for this scale |
| **MMKV over AsyncStorage** | Synchronous reads, ~30x faster than AsyncStorage, O(1) performance |
| **160kbps default quality** | Balances audio quality and data usage; 320kbps available but doubles bandwidth |
| **Expo Dev Client over bare RN** | Keeps Expo ecosystem benefits (OTA updates, EAS builds) while allowing native modules |
| **React Navigation Stack over Native Stack** | Better modal/transition customization support, needed for vertical swipe-to-dismiss on Player screen |
| **No offline downloads** | Time constraint — streaming-only. Would require file system management, download queue, and storage tracking |

### Why expo-av Instead of react-native-track-player?

The original design called for `react-native-track-player`, which provides lock screen controls, notification media widgets, and deep OS integration. However, a **fundamental compatibility issue** made it unusable with the current Expo ecosystem:

- **React Native 0.81** (shipped with Expo SDK 54) enforces the **New Architecture** with **TurboModules**
- `react-native-track-player` v4.1 uses the legacy **Bridge-based native module** system
- These are **binary incompatible** — the app crashes on launch with:
  ```
  Unable to parse @ReactMethod annotations from native module: TrackPlayerModule.
  TurboModule system assumes returnType == void iff the method is synchronous.
  ```
- Setting `newArchEnabled: false` in `app.json` does not resolve this because RN 0.81 still initializes TurboModules internally

**What was attempted:**
1. Built with `newArchEnabled: true` — Kotlin compilation errors in track-player's `MusicModule.kt` (nullability mismatches). Fixed with `patch-package`, APK built successfully, but crashed at runtime due to TurboModule incompatibility.
2. Built with `newArchEnabled: false` — Same TurboModule runtime crash. RN 0.81 forces TurboModules regardless of this flag.
3. Investigated downgrading to Expo SDK 51 (RN 0.74) where track-player works, but this would require reinitializing the project with outdated dependencies.

**Resolution:** Migrated to `expo-av`, which is fully compatible with Expo SDK 54 and provides all core audio functionality. The trade-off is the absence of lock screen/notification media controls — a cosmetic gap that does not affect the app's core functionality (search, playback, queue management, persistence).

## Screens

### Home Screen
- Search bar with 300ms debounce
- Song list with artwork, name, artist, album, duration
- Infinite scroll pagination
- Default content loaded on launch

### Player Screen
- Large album artwork (500x500)
- Song info (name, artist)
- Seek bar with time display (mm:ss)
- Controls: Previous, Play/Pause, Next
- Shuffle toggle, Repeat mode cycle (off → all → one)
- Queue button

### Queue Screen
- Currently playing song highlighted
- Remove songs (except currently playing)
- Tap to play any song in queue

### Mini Player
- Visible on all screens when a song is loaded
- Album art thumbnail, song name, artist
- Play/Pause button
- Progress bar (thin line)
- Tap to open full Player
