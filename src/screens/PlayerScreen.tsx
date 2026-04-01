import React, { useCallback } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { usePlayerStore } from '../store/usePlayerStore';
import { colors } from '../theme/colors';
import { formatTime, getArtistNames, getImageUrl } from '../utils/formatTime';
import { RootStackParamList } from '../types';

type PlayerNavProp = StackNavigationProp<RootStackParamList, 'Player'>;
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ARTWORK_SIZE = SCREEN_WIDTH - 80;

export function PlayerScreen() {
  const navigation = useNavigation<PlayerNavProp>();
  const insets = useSafeAreaInsets();
  const {
    queue,
    currentIndex,
    isPlaying,
    position,
    duration,
    shuffleEnabled,
    repeatMode,
    togglePlay,
    skipNext,
    skipPrevious,
    toggleShuffle,
    cycleRepeatMode,
    seekTo,
  } = usePlayerStore();

  const currentSong = queue[currentIndex];

  const handleSeek = useCallback(async (value: number) => {
    await seekTo(value);
  }, [seekTo]);

  const getRepeatIcon = () => {
    switch (repeatMode) {
      case 'track':
        return 'repeat' as const;
      case 'queue':
        return 'repeat' as const;
      default:
        return 'repeat' as const;
    }
  };

  const getRepeatColor = () => {
    return repeatMode === 'off' ? colors.textMuted : colors.primary;
  };

  if (!currentSong) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="chevron-down" size={28} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No song playing</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-down" size={28} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.topTitle} numberOfLines={1}>
          Now Playing
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Queue')}
          style={styles.queueButton}
        >
          <Ionicons name="list" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={styles.artworkContainer}>
        <Image
          source={{ uri: getImageUrl(currentSong.image, '500x500') }}
          style={styles.artwork}
        />
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.songName} numberOfLines={1}>
          {currentSong.name}
        </Text>
        <Text style={styles.artistName} numberOfLines={1}>
          {getArtistNames(currentSong)}
        </Text>
      </View>

      <View style={styles.sliderContainer}>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={duration || 1}
          value={position}
          onSlidingComplete={handleSeek}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={colors.seekBarBackground}
          thumbTintColor={colors.primary}
        />
        <View style={styles.timeRow}>
          <Text style={styles.timeText}>{formatTime(position)}</Text>
          <Text style={styles.timeText}>{formatTime(duration)}</Text>
        </View>
      </View>

      <View style={styles.controlsContainer}>
        <TouchableOpacity onPress={toggleShuffle} style={styles.secondaryButton}>
          <Ionicons
            name="shuffle"
            size={24}
            color={shuffleEnabled ? colors.primary : colors.textMuted}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={skipPrevious} style={styles.controlButton}>
          <Ionicons name="play-skip-back" size={32} color={colors.textPrimary} />
        </TouchableOpacity>

        <TouchableOpacity onPress={togglePlay} style={styles.playButton}>
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={36}
            color={colors.background}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={skipNext} style={styles.controlButton}>
          <Ionicons name="play-skip-forward" size={32} color={colors.textPrimary} />
        </TouchableOpacity>

        <TouchableOpacity onPress={cycleRepeatMode} style={styles.secondaryButton}>
          <Ionicons name={getRepeatIcon()} size={24} color={getRepeatColor()} />
          {repeatMode === 'track' && (
            <Text style={styles.repeatOneIndicator}>1</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  queueButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artworkContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  artwork: {
    width: ARTWORK_SIZE,
    height: ARTWORK_SIZE,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  infoContainer: {
    paddingHorizontal: 40,
    alignItems: 'center',
    marginBottom: 24,
  },
  songName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 6,
    textAlign: 'center',
  },
  artistName: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  sliderContainer: {
    paddingHorizontal: 32,
    marginBottom: 16,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -4,
  },
  timeText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 20,
  },
  secondaryButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlButton: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 3,
  },
  repeatOneIndicator: {
    position: 'absolute',
    bottom: 4,
    right: 8,
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.primary,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
});
