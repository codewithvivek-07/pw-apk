// src/screens/batches/BatchDetailScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, Image, RefreshControl, ActivityIndicator,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { GlassCard, EmptyState, Divider } from '@/components/common';
import { ListItemSkeleton } from '@/components/skeletons';
import { fetchBatchInfo } from '@/services/api';
import { useNavigation, useRoute } from '@react-navigation/native';

interface Subject {
  _id: string;
  subject: string;
  subjectSlug?: string;
  image?: { baseUrl: string; key: string };
  tag?: string;
}

const BatchDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { batchId, batchName } = route.params || {};

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [batchDetail, setBatchDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    StatusBar.setBarStyle('light-content');
    if (batchId) load();
  }, [batchId]);

  const load = async () => {
    setError('');
    try {
      const [detailRes, subjectRes] = await Promise.all([
        fetchBatchInfo(batchId, 'details'),
        fetchBatchInfo(batchId, 'subjects'),
      ]);
      setBatchDetail(detailRes.data?.data || {});
      setSubjects(subjectRes.data?.data || []);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to load batch details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => { setRefreshing(true); load(); };

  const coverImage = batchDetail?.iosPreviewImageUrl
    || (batchDetail?.previewImage?.baseUrl && batchDetail?.previewImage?.key
      ? `${batchDetail.previewImage.baseUrl}${batchDetail.previewImage.key}`
      : null);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <FlatList
        data={subjects}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 80 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />
        }
        ListHeaderComponent={
          <View>
            {/* Hero image */}
            <View style={styles.heroContainer}>
              {coverImage ? (
                <Image source={{ uri: coverImage, cache: 'force-cache' }} style={styles.heroImage} />
              ) : (
                <View style={styles.heroPlaceholder} />
              )}
              <LinearGradient
                colors={['transparent', Colors.background]}
                style={styles.heroGradient}
              />
            </View>

            {/* Batch info */}
            <View style={styles.infoSection}>
              <Text style={styles.batchTitle} numberOfLines={2}>
                {batchDetail?.batchName || batchName || 'Batch'}
              </Text>
              {batchDetail?.byName && (
                <Text style={styles.byName}>by {batchDetail.byName}</Text>
              )}

              <View style={styles.metaRow}>
                {batchDetail?.language && (
                  <View style={styles.metaBadge}>
                    <Text style={styles.metaText}>{batchDetail.language}</Text>
                  </View>
                )}
                {subjects.length > 0 && (
                  <View style={styles.metaBadge}>
                    <Text style={styles.metaText}>{subjects.length} Subjects</Text>
                  </View>
                )}
              </View>

              <Divider style={{ marginVertical: Spacing.base }} />
              <Text style={styles.sectionHeading}>📖 Subjects</Text>
            </View>

            {/* Loading or error */}
            {loading && (
              <View style={{ paddingHorizontal: Spacing.base }}>
                {[1, 2, 3, 4].map((i) => <ListItemSkeleton key={i} />)}
              </View>
            )}
            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠ {error}</Text>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          !loading ? (
            <EmptyState icon="📂" title="No subjects found" subtitle="This batch has no subjects yet" />
          ) : null
        }
        renderItem={({ item, index }) => {
          const subjectImage = item.image?.baseUrl && item.image?.key
            ? `${item.image.baseUrl}${item.image.key}`
            : null;

          return (
            <Animated.View
              entering={FadeInDown.delay(index * 60).duration(400)}
              style={styles.subjectItemWrapper}
            >
              <TouchableOpacity
                style={styles.subjectItem}
                activeOpacity={0.82}
                onPress={() => navigation.navigate('SubjectDetail', {
                  batchId,
                  subjectId: item._id,
                  subjectName: item.subject,
                })}
              >
                <View style={styles.subjectImageBox}>
                  {subjectImage ? (
                    <Image
                      source={{ uri: subjectImage, cache: 'force-cache' }}
                      style={styles.subjectImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <LinearGradient
                      colors={[Colors.accentDim, Colors.surfaceElevated]}
                      style={styles.subjectImageFallback}
                    >
                      <Text style={styles.subjectImageLetter}>
                        {item.subject[0].toUpperCase()}
                      </Text>
                    </LinearGradient>
                  )}
                </View>

                <View style={styles.subjectInfo}>
                  <Text style={styles.subjectName} numberOfLines={2}>{item.subject}</Text>
                  {item.tag && (
                    <View style={styles.tagBadge}>
                      <Text style={styles.tagText}>{item.tag}</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>
            </Animated.View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  heroContainer: { height: 220, position: 'relative', backgroundColor: Colors.surfaceElevated },
  heroImage: { width: '100%', height: '100%' },
  heroPlaceholder: { flex: 1, backgroundColor: Colors.surfaceElevated },
  heroGradient: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: 120,
  },
  infoSection: { paddingHorizontal: Spacing.base, paddingTop: Spacing.sm },
  batchTitle: {
    color: Colors.text, fontSize: Typography.xxl, fontWeight: Typography.bold,
    letterSpacing: 0.2, lineHeight: 34,
  },
  byName: { color: Colors.textSecondary, fontSize: Typography.sm, marginTop: 4, marginBottom: Spacing.md },
  metaRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md, flexWrap: 'wrap' },
  metaBadge: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  metaText: { color: Colors.textSecondary, fontSize: Typography.xs, fontWeight: Typography.medium },
  sectionHeading: {
    color: Colors.text, fontSize: Typography.lg, fontWeight: Typography.bold, marginBottom: Spacing.sm,
  },
  errorBox: {
    margin: Spacing.base, padding: Spacing.base,
    backgroundColor: `${Colors.error}10`,
    borderRadius: Radius.md,
  },
  errorText: { color: Colors.error, fontSize: Typography.sm },
  subjectItemWrapper: { paddingHorizontal: Spacing.base },
  subjectItem: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.surfaceCard,
    borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.glassBorder,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  subjectImageBox: {
    width: 52, height: 52, borderRadius: 14,
    overflow: 'hidden', backgroundColor: Colors.surfaceElevated,
  },
  subjectImage: { width: '100%', height: '100%' },
  subjectImageFallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  subjectImageLetter: { color: Colors.accent, fontSize: Typography.xl, fontWeight: Typography.bold },
  subjectInfo: { flex: 1 },
  subjectName: { color: Colors.text, fontSize: Typography.base, fontWeight: Typography.medium, lineHeight: 22 },
  tagBadge: {
    alignSelf: 'flex-start', marginTop: 4,
    backgroundColor: Colors.accentDim, borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 2,
    borderWidth: 1, borderColor: Colors.accentBorder,
  },
  tagText: { color: Colors.accent, fontSize: Typography.xs, fontWeight: Typography.semibold },
  arrow: { color: Colors.textMuted, fontSize: Typography.xl, fontWeight: Typography.light },
});

export default BatchDetailScreen;
