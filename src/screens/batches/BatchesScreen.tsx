// src/screens/batches/BatchesScreen.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Colors, Typography, Spacing, Radius } from '@/theme';
import BatchCard, { BatchCardData } from '@/components/BatchCard';
import { BatchCardSkeleton } from '@/components/skeletons';
import { EmptyState } from '@/components/common';
import { fetchAllBatches, searchBatches } from '@/services/api';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const BatchesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [batches, setBatches] = useState<BatchCardData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const debouncedSearch = useRef(searchTerm);

  useEffect(() => {
    StatusBar.setBarStyle('light-content');
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      debouncedSearch.current = searchTerm;
      setPage(1);
      setBatches([]);
    }, 350);
    return () => { searchTimeout.current && clearTimeout(searchTimeout.current); };
  }, [searchTerm]);

  useEffect(() => {
    if (!hasMounted) return;
    fetchData();
  }, [page, hasMounted, debouncedSearch.current]);

  const fetchData = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    try {
      const query = debouncedSearch.current.trim();
      const res = query
        ? await searchBatches(query, page)
        : await fetchAllBatches(page);
      const newBatches = res.data?.data || [];
      const currentPage = res.data?.currentPage || 1;
      const totalPages = res.data?.totalPages || 1;
      setBatches((prev) => page === 1 ? newBatches : [...prev, ...newBatches]);
      setHasMore(currentPage < totalPages);
    } catch {
      if (page === 1) setBatches([]);
      setHasMore(false);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, loading]);

  const onRefresh = () => {
    setRefreshing(true);
    setPage(1);
    setBatches([]);
  };

  const onEndReached = () => {
    if (!loading && hasMore) setPage((p) => p + 1);
  };

  const renderBatch = ({ item }: { item: BatchCardData }) => (
    <BatchCard
      batch={item}
      onPress={() => navigation.navigate('BatchDetail', {
        batchId: item.batchId,
        batchName: item.batchName,
      })}
    />
  );

  const renderFooter = () => {
    if (!loading || page === 1) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator color={Colors.accent} />
      </View>
    );
  };

  const renderHeader = () => (
    <View style={styles.listHeader}>
      <Text style={styles.resultCount}>
        {batches.length > 0 ? `${batches.length}${hasMore ? '+' : ''} batches` : ''}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Search bar */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search batches..."
            placeholderTextColor={Colors.textMuted}
            value={searchTerm}
            onChangeText={setSearchTerm}
            selectionColor={Colors.accent}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
          />
          {searchTerm.length > 0 && (
            <TouchableOpacity onPress={() => setSearchTerm('')} style={styles.clearBtn}>
              <Text style={styles.clearText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      {/* Loading skeletons */}
      {loading && page === 1 ? (
        <FlatList
          data={[1, 2, 3, 4, 5, 6]}
          keyExtractor={(i) => String(i)}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          renderItem={() => <View style={styles.skeletonWrapper}><BatchCardSkeleton /></View>}
          scrollEnabled={false}
        />
      ) : batches.length === 0 && !loading ? (
        <EmptyState
          icon="📚"
          title="No batches found"
          subtitle={searchTerm ? `No results for "${searchTerm}"` : 'No batches available'}
        />
      ) : (
        <FlatList
          data={batches}
          keyExtractor={(item) => item.batchId || item._id || Math.random().toString()}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          renderItem={renderBatch}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={renderFooter}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.accent}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  searchContainer: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceCard,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.base,
    height: 48,
    gap: Spacing.sm,
  },
  searchIcon: { fontSize: 16 },
  searchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: Typography.base,
  },
  clearBtn: { padding: 4 },
  clearText: { color: Colors.textMuted, fontSize: Typography.sm },
  listContent: { paddingHorizontal: Spacing.base, paddingBottom: 80 },
  columnWrapper: { gap: Spacing.md },
  listHeader: { paddingVertical: Spacing.md },
  resultCount: { color: Colors.textMuted, fontSize: Typography.sm },
  skeletonWrapper: { flex: 1 },
  footer: { paddingVertical: Spacing.xl, alignItems: 'center' },
});

export default BatchesScreen;
