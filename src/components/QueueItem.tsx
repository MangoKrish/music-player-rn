import React, { memo } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Song } from '../types';
import { colors } from '../theme/colors';
import { getArtistNames, getImageUrl, formatTime } from '../utils/formatTime';

interface QueueItemProps {
  song: Song;
  isActive: boolean;
  onRemove: () => void;
}

export const QueueItem = memo(function QueueItem({
  song,
  isActive,
  onRemove,
}: QueueItemProps) {
  return (
    <View
      style={[
        styles.container,
        isActive && styles.activeContainer,
      ]}
    >
      <Image
        source={{ uri: getImageUrl(song.image, '50x50') }}
        style={styles.artwork}
      />
      <View style={styles.info}>
        <Text
          style={[styles.name, isActive && styles.activeName]}
          numberOfLines={1}
        >
          {song.name}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {getArtistNames(song)}
        </Text>
      </View>
      <Text style={styles.duration}>{formatTime(song.duration)}</Text>
      {!isActive && (
        <TouchableOpacity
          onPress={onRemove}
          style={styles.removeButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="close" size={20} color={colors.textMuted} />
        </TouchableOpacity>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: colors.background,
  },
  activeContainer: {
    backgroundColor: colors.surfaceLight,
  },
  artwork: {
    width: 44,
    height: 44,
    borderRadius: 6,
    backgroundColor: colors.surface,
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  activeName: {
    color: colors.primary,
  },
  artist: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  duration: {
    fontSize: 12,
    color: colors.textMuted,
    marginRight: 8,
  },
  removeButton: {
    padding: 4,
  },
});
