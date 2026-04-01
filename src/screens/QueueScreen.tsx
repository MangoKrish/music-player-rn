import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { usePlayerStore } from '../store/usePlayerStore';
import { QueueItem } from '../components/QueueItem';
import { MiniPlayer } from '../components/MiniPlayer';
import { Song } from '../types';
import { colors } from '../theme/colors';

export function QueueScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { queue, currentIndex, removeFromQueue, playTrack } =
    usePlayerStore();

  const currentSong = queue[currentIndex];

  const renderItem = useCallback(
    ({ item, index }: { item: Song; index: number }) => {
      return (
        <TouchableOpacity
          onPress={() => playTrack(index)}
          activeOpacity={0.7}
        >
          <QueueItem
            song={item}
            isActive={index === currentIndex}
            onRemove={() => removeFromQueue(index)}
          />
        </TouchableOpacity>
      );
    },
    [currentIndex, removeFromQueue, playTrack]
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={28} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Queue</Text>
        <View style={styles.placeholder} />
      </View>

      {queue.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="musical-notes-outline" size={64} color={colors.textMuted} />
          <Text style={styles.emptyText}>Your queue is empty</Text>
          <Text style={styles.emptySubtext}>
            Search and play songs to build your queue
          </Text>
        </View>
      ) : (
        <FlatList
          data={queue}
          renderItem={renderItem}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          contentContainerStyle={
            currentSong ? styles.listWithMiniPlayer : undefined
          }
        />
      )}

      {currentSong && (
        <MiniPlayer onPress={() => navigation.navigate('Player' as never)} />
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  placeholder: {
    width: 40,
  },
  listWithMiniPlayer: {
    paddingBottom: 64,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 8,
    textAlign: 'center',
  },
});
