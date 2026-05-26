// src/components/LiveClassCard.tsx
import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { LiveTag } from '@/components/common';

interface LiveClassCardProps {
  teacherName: string;
  teacherImage?: string;
  subject: string;
  startTime: string;
  tag: string;
  onClick?: () => void;
}

const LiveClassCard: React.FC<LiveClassCardProps> = ({
  teacherName,
  teacherImage,
  subject,
  startTime,
  tag,
  onClick,
}) => {
  const tagUpper = tag?.toUpperCase() || '';
  const isLive = tagUpper === 'LIVE';

  return (
    <TouchableOpacity
      onPress={onClick}
      activeOpacity={0.88}
      style={styles.wrapper}
    >
      <View style={[styles.card, isLive && styles.cardLive]}>
        {/* Live pulse indicator */}
        {isLive && (
          <View style={styles.livePulse}>
            <View style={styles.liveDot} />
          </View>
        )}

        {/* Teacher image */}
        <View style={styles.imageBox}>
          <Image
            source={{
              uri: teacherImage || 'https://via.placeholder.com/220x110/1C1C1C/A0A0A0?text=Teacher',
              cache: 'force-cache',
            }}
            style={styles.image}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(10,10,10,0.95)']}
            style={StyleSheet.absoluteFill}
          />
          {teacherName?.trim() ? (
            <Text style={styles.teacherName} numberOfLines={1}>{teacherName}</Text>
          ) : null}
        </View>

        {/* Bottom info */}
        <View style={styles.info}>
          <View style={styles.infoRow}>
            <LiveTag tag={tag} />
            <Text style={styles.time}>{startTime}</Text>
          </View>
          <Text style={styles.subject} numberOfLines={2}>{subject}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: 200,
    marginRight: Spacing.md,
  },
  card: {
    backgroundColor: Colors.surfaceCard,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    overflow: 'hidden',
    ...Shadows.md,
  },
  cardLive: {
    borderColor: `${Colors.accent}40`,
  },
  livePulse: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: `${Colors.accent}30`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent,
  },
  imageBox: {
    height: 110,
    backgroundColor: Colors.surfaceElevated,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  teacherName: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    color: Colors.text,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    textAlign: 'center',
    paddingVertical: 5,
    paddingHorizontal: Spacing.sm,
    backgroundColor: 'rgba(10,10,10,0.8)',
    textTransform: 'capitalize',
  },
  info: {
    padding: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  time: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.medium,
  },
  subject: {
    color: Colors.text,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    lineHeight: 18,
  },
});

export default LiveClassCard;
