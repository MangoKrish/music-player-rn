import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Text,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { SearchBar } from '../components/SearchBar';
import { SongItem } from '../components/SongItem';
import { MiniPlayer } from '../components/MiniPlayer';
import { searchSongs } from '../api/saavn';
import { usePlayerStore } from '../store/usePlayerStore';
import { Song, RootStackParamList } from '../types';
import { colors } from '../theme/colors';

type HomeNavProp = StackNavigationProp<RootStackParamList, 'Home'>;

const DEFAULT_QUERY = 'bollywood hits';

export function HomeScreen() {
  const navigation = useNavigation<HomeNavProp>();
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const queryRef = useRef(DEFAULT_QUERY);

  const insets = useSafeAreaInsets();
  const { queue, currentIndex, setQueue } = usePlayerStore();
  const currentSong = queue[currentIndex];

  const fetchSongs = useCallback(
    async (query: string, pageNum: number, append: boolean = false) => {
      if (!query) {
        if (!append) {
          setSongs([]);
          setLoading(false);
        }
        return;
      }

      try {
        if (append) {
          setLoadingMore(true);
        } else {
          setLoading(true);
          setError(null);
        }

        const response = await searchSongs(query, pageNum, 20);

        if (response.success && response.data?.results) {
          const newSongs = response.data.results;
          if (append) {
            setSongs((prev) => [...prev, ...newSongs]);
          } else {
            setSongs(newSongs);
          }
          setHasMore(newSongs.length >= 20);
        } else {
          if (!append) setSongs([]);
          setHasMore(false);
        }
      } catch (err) {
        if (!append) {
          setError('Failed to load songs. Please try again.');
          setSongs([]);
        }
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchSongs(DEFAULT_QUERY, 1);
  }, [fetchSongs]);

  const handleSearch = useCallback(
    (query: string) => {
      const searchQuery = query || DEFAULT_QUERY;
      queryRef.current = searchQuery;
      setPage(1);
      setHasMore(true);
      fetchSongs(searchQuery, 1);
    },
    [fetchSongs]
  );

  const handleLoadMore = useCallback(() => {
    if (loadingMore || !hasMore) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchSongs(queryRef.current, nextPage, true);
  }, [loadingMore, hasMore, page, fetchSongs]);

  const handleSongPress = useCallback(
    async (song: Song) => {
      const songIndex = songs.findIndex((s) => s.id === song.id);
      await setQueue(songs, songIndex >= 0 ? songIndex : 0);
      navigation.navigate('Player');
    },
    [songs, setQueue, navigation]
  );

  const renderSong = useCallback(
    ({ item }: { item: Song }) => (
      <SongItem
        song={item}
        onPress={handleSongPress}
        isPlaying={currentSong?.id === item.id}
      />
    ),
    [handleSongPress, currentSong?.id]
  );

  const renderFooter = useCallback(() => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  }, [loadingMore]);

  const renderEmpty = useCallback(() => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          {error || 'No songs found. Try a different search.'}
        </Text>
      </View>
    );
  }, [loading, error]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <View style={styles.header}>
        <Text style={styles.title}>Music Player</Text>
      </View>
      <SearchBar onSearch={handleSearch} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={songs}
          renderItem={renderSong}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={[
            styles.listContent,
            currentSong ? styles.listWithMiniPlayer : undefined,
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}
      {currentSong && (
        <MiniPlayer onPress={() => navigation.navigate('Player')} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    flexGrow: 1,
  },
  listWithMiniPlayer: {
    paddingBottom: 64,
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
