import React, { memo } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Song } from '../types';
import { colors } from '../theme/colors';
import { getArtistNames, getImageUrl, formatTime } from '../utils/formatTime';

interface SongItemProps {
  song: Song;
  onPress: (song: Song) => void;
  isPlaying?: boolean;
}

export const SongItem = memo(function SongItem({
  song,
  onPress,
  isPlaying,
}: SongItemProps) {
  return (
    <TouchableOpacity
      style={[styles.container, isPlaying && styles.activeContainer]}
      onPress={() => onPress(song)}
      activeOpacity={0.7}
    >
      <Image
        source={{ uri: getImageUrl(song.image, '150x150') }}
        style={styles.artwork}
      />
      <View style={styles.info}>
        <Text style={[styles.name, isPlaying && styles.activeName]} numberOfLines={1}>
          {song.name}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {getArtistNames(song)} • {song.album?.name}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.duration}>{formatTime(song.duration)}</Text>
        {isPlaying && (
          <Ionicons
            name="musical-notes"
            size={16}
            color={colors.primary}
            style={styles.playingIcon}
          />
        )}
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  activeContainer: {
    backgroundColor: colors.surfaceLight,
  },
  artwork: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  activeName: {
    color: colors.primary,
  },
  artist: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  right: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  duration: {
    fontSize: 13,
    color: colors.textMuted,
  },
  playingIcon: {
    marginTop: 4,
  },
});
