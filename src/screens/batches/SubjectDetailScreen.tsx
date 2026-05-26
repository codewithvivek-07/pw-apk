// src/screens/batches/SubjectDetailScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, RefreshControl, ScrollView,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { EmptyState } from '@/components/common';
import { ListItemSkeleton } from '@/components/skeletons';
import { fetchSubjectInfo, fetchTopicInfo } from '@/services/api';
import { useNavigation, useRoute } from '@react-navigation/native';

type ContentType = 'Video' | 'Notes' | 'DppNotes' | 'DppVideo';

interface Topic {
  _id: string;
  name: string;
  type?: string;
  duration?: number;
  tag?: string;
}

const TABS: { label: string; value: ContentType; icon: string }[] = [
  { label: 'Videos', value: 'Video', icon: '▶' },
  { label: 'Notes', value: 'Notes', icon: '📄' },
  { label: 'DPP Videos', value: 'DppVideo', icon: '🎬' },
  { label: 'DPP Notes', value: 'DppNotes', icon: '📝' },
];

const SubjectDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { batchId, subjectId, subjectName } = route.params || {};

  const [topics, setTopics] = useState<Topic[]>([]);
  const [topicContent, setTopicContent] = useState<Record<string, any[]>>({});
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [activeContentTab, setActiveContentTab] = useState<ContentType>('Video');
  const [loadingTopics, setLoadingTopics] = useState(true);
  const [loadingContent, setLoadingContent] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    StatusBar.setBarStyle('light-content');
    if (batchId && subjectId) loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      const res = await fetchSubjectInfo(batchId, subjectId);
      const data: Topic[] = res.data?.data || [];
      setTopics(data);
      if (data.length > 0) {
        setActiveTopicId(data[0]._id);
        loadContent(data[0]._id, 'Video');
      }
    } catch {}
    finally { setLoadingTopics(false); setRefreshing(false); }
  };

  const loadContent = async (topicId: string, contentType: ContentType, page = 1) => {
    const key = `${topicId}_${contentType}`;
    if (topicContent[key] && page === 1) return;
    setLoadingContent(true);
    try {
      const res = await fetchTopicInfo(batchId, subjectId, topicId, contentType, page);
      setTopicContent((prev) => ({
        ...prev,
        [key]: [...(page > 1 ? (prev[key] || []) : []), ...(res.data?.data || [])],
      }));
    } catch {}
    finally { setLoadingContent(false); }
  };

  const handleTopicPress = (topicId: string) => {
    setActiveTopicId(topicId);
    setActiveContentTab('Video');
    loadContent(topicId, 'Video');
  };

  const handleTabPress = (tab: ContentType) => {
    setActiveContentTab(tab);
    if (activeTopicId) loadContent(activeTopicId, tab);
  };

  const contentKey = `${activeTopicId}_${activeContentTab}`;
  const contentItems = topicContent[contentKey] || [];

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const handleContentPress = (item: any) => {
    if (activeContentTab === 'Video' || activeContentTab === 'DppVideo') {
      navigation.navigate('Watch', {
        batchId,
        SubjectId: subjectId,
        ContentId: item._id,
        Type: item.urlType || 'penpencilvdo',
      });
    }
    // PDF handling could be added for Notes
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <View style={styles.layout}>
        {/* Left: Topics sidebar */}
        <View style={styles.sidebar}>
          <Text style={styles.sidebarTitle}>Topics</Text>
          {loadingTopics ? (
            [1, 2, 3].map((i) => (
              <View key={i} style={styles.topicSkeletonItem}>
                <View style={styles.topicSkeletonDot} />
                <View style={styles.topicSkeletonText} />
              </View>
            ))
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {topics.map((topic) => (
                <TouchableOpacity
                  key={topic._id}
                  style={[
                    styles.topicItem,
                    activeTopicId === topic._id && styles.topicItemActive,
                  ]}
                  onPress={() => handleTopicPress(topic._id)}
                >
                  <View style={[
                    styles.topicDot,
                    activeTopicId === topic._id && styles.topicDotActive,
                  ]} />
                  <Text
                    style={[
                      styles.topicName,
                      activeTopicId === topic._id && styles.topicNameActive,
                    ]}
                    numberOfLines={3}
                  >
                    {topic.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Right: Content */}
        <View style={styles.content}>
          {/* Content type tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.tabsScroll}
            contentContainerStyle={styles.tabsContent}
          >
            {TABS.map((tab) => (
              <TouchableOpacity
                key={tab.value}
                style={[styles.tab, activeContentTab === tab.value && styles.tabActive]}
                onPress={() => handleTabPress(tab.value)}
              >
                <Text style={[styles.tabText, activeContentTab === tab.value && styles.tabTextActive]}>
                  {tab.icon} {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Content list */}
          {loadingContent ? (
            <View style={{ paddingHorizontal: Spacing.md }}>
              {[1, 2, 3].map((i) => <ListItemSkeleton key={i} />)}
            </View>
          ) : contentItems.length === 0 ? (
            <EmptyState
              icon={activeContentTab === 'Video' || activeContentTab === 'DppVideo' ? '🎬' : '📄'}
              title="No content"
              subtitle={`No ${activeContentTab} available for this topic`}
            />
          ) : (
            <FlatList
              data={contentItems}
              keyExtractor={(item) => item._id || Math.random().toString()}
              contentContainerStyle={styles.contentList}
              showsVerticalScrollIndicator={false}
              renderItem={({ item, index }) => {
                const isVideo = activeContentTab === 'Video' || activeContentTab === 'DppVideo';
                return (
                  <Animated.View entering={FadeInDown.delay(index * 50).duration(300)}>
                    <TouchableOpacity
                      style={styles.contentItem}
                      activeOpacity={0.8}
                      onPress={() => handleContentPress(item)}
                    >
                      <View style={[styles.contentIconBox, !isVideo && styles.contentIconBoxNote]}>
                        <Text style={styles.contentIcon}>{isVideo ? '▶' : '📄'}</Text>
                      </View>
                      <View style={styles.contentInfo}>
                        <Text style={styles.contentTitle} numberOfLines={2}>
                          {item.topic || item.name || 'Content'}
                        </Text>
                        <View style={styles.contentMeta}>
                          {item.duration && (
                            <Text style={styles.contentMetaText}>
                              ⏱ {formatDuration(item.duration)}
                            </Text>
                          )}
                          {item.urlType && (
                            <Text style={styles.contentMetaText}>{item.urlType}</Text>
                          )}
                        </View>
                      </View>
                      {isVideo && <Text style={styles.contentArrow}>›</Text>}
                    </TouchableOpacity>
                  </Animated.View>
                );
              }}
            />
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  layout: { flex: 1, flexDirection: 'row' },
  sidebar: {
    width: 130,
    backgroundColor: Colors.surface,
    borderRightWidth: 1,
    borderRightColor: Colors.border,
    paddingTop: Spacing.md,
  },
  sidebarTitle: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    letterSpacing: 1,
    textTransform: 'uppercase',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  topicSkeletonItem: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.md, paddingVertical: 10,
  },
  topicSkeletonDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.surfaceElevated },
  topicSkeletonText: { flex: 1, height: 10, backgroundColor: Colors.surfaceElevated, borderRadius: 4 },
  topicItem: {
    flexDirection: 'row', alignItems: 'flex-start',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.md,
    borderLeftWidth: 2, borderLeftColor: 'transparent',
    gap: 8,
  },
  topicItemActive: {
    borderLeftColor: Colors.accent,
    backgroundColor: Colors.accentDim,
  },
  topicDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: Colors.textMuted, marginTop: 5, flexShrink: 0,
  },
  topicDotActive: { backgroundColor: Colors.accent },
  topicName: {
    flex: 1, color: Colors.textSecondary, fontSize: Typography.xs,
    fontWeight: Typography.medium, lineHeight: 16,
  },
  topicNameActive: { color: Colors.accent },
  content: { flex: 1 },
  tabsScroll: { maxHeight: 52, borderBottomWidth: 1, borderBottomColor: Colors.border },
  tabsContent: { paddingHorizontal: Spacing.md, gap: Spacing.sm, paddingVertical: 10 },
  tab: {
    paddingHorizontal: Spacing.md, paddingVertical: 7,
    borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.border,
    backgroundColor: Colors.surfaceCard,
  },
  tabActive: { backgroundColor: Colors.accentDim, borderColor: Colors.accent },
  tabText: { color: Colors.textSecondary, fontSize: Typography.xs, fontWeight: Typography.medium },
  tabTextActive: { color: Colors.accent },
  contentList: { padding: Spacing.md, paddingBottom: 80 },
  contentItem: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.surfaceCard,
    borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.glassBorder,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  contentIconBox: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: Colors.accentDim,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.accentBorder,
  },
  contentIconBoxNote: { backgroundColor: 'rgba(0,230,118,0.08)', borderColor: 'rgba(0,230,118,0.2)' },
  contentIcon: { fontSize: 14 },
  contentInfo: { flex: 1 },
  contentTitle: { color: Colors.text, fontSize: Typography.xs + 1, fontWeight: Typography.medium, lineHeight: 18 },
  contentMeta: { flexDirection: 'row', gap: Spacing.sm, marginTop: 4, flexWrap: 'wrap' },
  contentMetaText: { color: Colors.textMuted, fontSize: Typography.xs },
  contentArrow: { color: Colors.textMuted, fontSize: Typography.lg },
});

export default SubjectDetailScreen;
