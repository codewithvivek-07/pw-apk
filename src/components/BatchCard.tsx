// src/components/BatchCard.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { enrollBatch, unenrollBatch } from '@/services/api';
import { useStore } from '@/store/useStore';
import { format, parseISO, isValid } from 'date-fns';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - Spacing.base * 2 - Spacing.md) / 2;

export interface BatchCardData {
  _id?: string;
  batchId: string;
  batchName: string;
  batchImage?: string;
  language?: string;
  startDate?: string;
  endDate?: string;
  batchPrice?: number;
  byName?: string;
}

interface BatchCardProps {
  batch: BatchCardData;
  onPress: () => void;
  showEnroll?: boolean;
  fullWidth?: boolean;
}

function safeFormatDate(dateStr?: string): string {
  if (!dateStr) return '';
  try {
    const d = parseISO(dateStr);
    return isValid(d) ? format(d, 'dd MMM yy') : '';
  } catch { return ''; }
}

const BatchCard: React.FC<BatchCardProps> = ({ batch, onPress, showEnroll = true, fullWidth }) => {
  const { enrolledBatches, setEnrolledBatches } = useStore();
  const isEnrolled = enrolledBatches.some((b) => b.batchId === batch.batchId);
  const [enrolling, setEnrolling] = useState(false);

  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handleEnroll = async () => {
    if (enrolling) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setEnrolling(true);
    try {
      if (isEnrolled) {
        await unenrollBatch(batch.batchId, batch.batchName);
        setEnrolledBatches(enrolledBatches.filter((b) => b.batchId !== batch.batchId));
      } else {
        const res = await enrollBatch(batch.batchId, batch.batchName);
        if (res.data?.success) {
          setEnrolledBatches([
            ...enrolledBatches,
            { _id: batch._id || '', batchId: batch.batchId, name: batch.batchName },
          ]);
        }
      }
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || 'Operation failed');
    } finally {
      setEnrolling(false);
    }
  };

  const cardWidth = fullWidth ? '100%' : CARD_WIDTH;

  return (
    <TouchableOpacity
      activeOpacity={0.92}
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.97); }}
      onPressOut={() => { scale.value = withSpring(1); }}
      style={{ width: cardWidth, marginBottom: Spacing.md }}
    >
      <Animated.View style={[styles.card, animStyle, fullWidth && styles.cardFull]}>
        {/* Image */}
        <View style={[styles.imageContainer, fullWidth && styles.imageContainerFull]}>
          <Image
            source={{
              uri: batch.batchImage || 'https://via.placeholder.com/300x160/141414/FFFFFF?text=Batch',
              cache: 'force-cache',
            }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(10,10,10,0.9)']}
            style={StyleSheet.absoluteFill}
          />
          {/* Language badge */}
          {batch.language && (
            <View style={styles.langBadge}>
              <Text style={styles.langText}>{batch.language}</Text>
            </View>
          )}
          {/* Price badge */}
          {batch.batchPrice !== undefined && (
            <View style={styles.priceBadge}>
              <Text style={styles.priceText}>
                {batch.batchPrice === 0 ? 'FREE' : `₹${batch.batchPrice}`}
              </Text>
            </View>
          )}
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>{batch.batchName}</Text>

          {batch.byName ? (
            <Text style={styles.byName} numberOfLines={1}>by {batch.byName}</Text>
          ) : null}

          {(batch.startDate || batch.endDate) && (
            <View style={styles.dateRow}>
              <Text style={styles.dateText}>
                {safeFormatDate(batch.startDate)}
                {batch.startDate && batch.endDate ? ' – ' : ''}
                {safeFormatDate(batch.endDate)}
              </Text>
            </View>
          )}

          {/* Enroll button */}
          {showEnroll && (
            <TouchableOpacity
              style={[styles.enrollBtn, isEnrolled && styles.enrolledBtn]}
              onPress={handleEnroll}
              disabled={enrolling}
            >
              <Text style={[styles.enrollText, isEnrolled && styles.enrolledText]}>
                {enrolling ? '...' : isEnrolled ? '✓ Enrolled' : '+ Enroll'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surfaceCard,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    overflow: 'hidden',
    ...Shadows.md,
  },
  cardFull: { borderRadius: Radius.xl },
  imageContainer: {
    height: 130,
    backgroundColor: Colors.surfaceElevated,
    position: 'relative',
  },
  imageContainerFull: { height: 180 },
  langBadge: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  langText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  priceBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.accent,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  priceText: {
    color: '#FFFFFF',
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  info: { padding: Spacing.md },
  title: {
    color: Colors.text,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    lineHeight: 18,
    marginBottom: 4,
  },
  byName: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    marginBottom: 6,
  },
  dateRow: { marginBottom: 8 },
  dateText: { color: Colors.textMuted, fontSize: Typography.xs },
  enrollBtn: {
    backgroundColor: Colors.accentDim,
    borderRadius: Radius.full,
    paddingVertical: 7,
    paddingHorizontal: 14,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: Colors.accentBorder,
    marginTop: 4,
  },
  enrolledBtn: {
    backgroundColor: 'rgba(0,230,118,0.1)',
    borderColor: 'rgba(0,230,118,0.3)',
  },
  enrollText: {
    color: Colors.accent,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  enrolledText: { color: Colors.success },
});

export default BatchCard;
