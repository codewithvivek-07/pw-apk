// src/screens/batches/MyBatchesScreen.tsx
import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, StatusBar, RefreshControl,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors, Typography, Spacing } from '@/theme';
import BatchCard, { BatchCardData } from '@/components/BatchCard';
import { BatchCardSkeleton } from '@/components/skeletons';
import { EmptyState, PrimaryButton } from '@/components/common';
import { getAboutMe, fetchBatchInfo } from '@/services/api';
import { useStore } from '@/store/useStore';
import { useNavigation } from '@react-navigation/native';

const MyBatchesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { setEnrolledBatches } = useStore();
  const [batches, setBatches] = useState<BatchCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    StatusBar.setBarStyle('light-content');
    loadMyBatches();
  }, []);

  const loadMyBatches = useCallback(async () => {
    setError('');
    try {
      const aboutRes = await getAboutMe();
      const enrolled = aboutRes.data?.enrolledBatches || [];

      // Update store
      setEnrolledBatches(enrolled);

      if (!enrolled.length) { setBatches([]); return; }

      // Fetch details for each
      const details = await Promise.all(
        enrolled.map(async (b: any) => {
          try {
            const r = await fetchBatchInfo(b.batchId, 'details');
            const info = r.data?.data || {};
            return {
              _id: b._id,
              batchId: b.batchId,
              batchName: b.name || info.batchName || 'Batch',
              batchImage: info.iosPreviewImageUrl
                || (info.previewImage?.baseUrl && info.previewImage?.key
                  ? `${info.previewImage.baseUrl}${info.previewImage.key}`
                  : undefined),
              startDate: info.startDate,
              endDate: info.endDate,
              language: info.language,
              batchPrice: info.batchPrice,
              byName: info.byName,
            } as BatchCardData;
          } catch { return null; }
        })
      );

      setBatches(details.filter(Boolean) as BatchCardData[]);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to load enrolled batches');
      setBatches([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    setLoading(true);
    loadMyBatches();
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <FlatList
          data={[1, 2, 3]}
          keyExtractor={(i) => String(i)}
          contentContainerStyle={styles.listContent}
          renderItem={() => (
            <View style={styles.fullWidthItem}>
              <BatchCardSkeleton />
            </View>
          )}
          scrollEnabled={false}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {error ? (
        <View style={styles.errorContainer}>
          <EmptyState
            icon="⚠️"
            title="Failed to load batches"
            subtitle={error}
            action={
              <PrimaryButton
                title="Retry"
                onPress={() => { setLoading(true); loadMyBatches(); }}
                variant="outline"
              />
            }
          />
        </View>
      ) : batches.length === 0 ? (
        <EmptyState
          icon="📚"
          title="No enrolled batches"
          subtitle="Browse all batches and enroll to get started"
          action={
            <PrimaryButton
              title="Browse Batches"
              onPress={() => navigation.navigate('Batches')}
            />
          }
        />
      ) : (
        <FlatList
          data={batches}
          keyExtractor={(item) => item.batchId}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />
          }
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Text style={styles.countText}>{batches.length} enrolled batch{batches.length !== 1 ? 'es' : ''}</Text>
            </View>
          }
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInDown.delay(index * 80).duration(400)}>
              <BatchCard
                batch={item}
                onPress={() => navigation.navigate('BatchDetail', {
                  batchId: item.batchId,
                  batchName: item.batchName,
                })}
                showEnroll={false}
                fullWidth
              />
            </Animated.View>
          )}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  listContent: { paddingHorizontal: Spacing.base, paddingBottom: 80 },
  listHeader: { paddingVertical: Spacing.base },
  countText: { color: Colors.textSecondary, fontSize: Typography.sm },
  fullWidthItem: { width: '100%' },
  errorContainer: { flex: 1, justifyContent: 'center' },
});

export default MyBatchesScreen;
