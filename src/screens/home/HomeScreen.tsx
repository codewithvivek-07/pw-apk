import ENV from '@/config/env';
// src/screens/home/HomeScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  FlatList,
  Alert,
  Linking,
  RefreshControl,
} from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { Colors, Typography, Spacing, Radius } from '@/theme';
import { GlassCard, SectionHeader, EmptyState, PrimaryButton } from '@/components/common';
import LiveClassCard from '@/components/LiveClassCard';
import { ScheduleCardSkeleton } from '@/components/skeletons';
import { getTodaysSchedule, getUserDetailsList, getServerInfo } from '@/services/api';
import { useStore } from '@/store/useStore';
import { useNavigation } from '@react-navigation/native';

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const {
    enrolledBatches,
    selectedBatch,
    setSelectedBatch,
    serverInfo,
    setServerInfo,
    user,
  } = useStore();

  const [schedule, setSchedule] = useState<any[]>([]);
  const [teacherMap, setTeacherMap] = useState<Record<string, { name: string; imageUrl: string }>>({});
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [scheduleError, setScheduleError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [showBatchPicker, setShowBatchPicker] = useState(false);

  const tgChannel = serverInfo?.tg_channel || ENV.TG_CHANNEL;
  const appName = serverInfo?.webName || 'CODEWITH-VIVEK';

  useEffect(() => {
    StatusBar.setBarStyle('light-content');
    StatusBar.setBackgroundColor(Colors.background);
    if (!serverInfo) loadServerInfo();
  }, []);

  useEffect(() => {
    if (selectedBatch?.batchId) fetchSchedule(selectedBatch.batchId);
  }, [selectedBatch]);

  const loadServerInfo = async () => {
    try {
      const res = await getServerInfo();
      if (res.data) setServerInfo(res.data);
    } catch {}
  };

  const fetchSchedule = useCallback(async (batchId: string) => {
    setLoadingSchedule(true);
    setScheduleError('');
    try {
      const res = await getTodaysSchedule(batchId);
      const data: any[] = res.data?.data || [];
      const videoSchedule = data.filter((d) => d.isVideoLecture === true);

      // Collect teacher IDs
      const teacherIdSet = new Set<string>();
      videoSchedule.forEach((item) => {
        (item.teachers || []).forEach((id: string) => teacherIdSet.add(id));
      });

      const uniqueIds = Array.from(teacherIdSet);
      let teacherList: any[] = [];
      if (uniqueIds.length > 0) {
        const tRes = await getUserDetailsList(uniqueIds.join(','));
        teacherList = tRes.data?.data || [];
      }

      const tMap: Record<string, { name: string; imageUrl: string }> = {};
      teacherList.forEach((t) => {
        tMap[t._id] = {
          name: t.name,
          imageUrl: t.imageId ? `${t.imageId.baseUrl}${t.imageId.key}` : '',
        };
      });

      videoSchedule.forEach((item) => {
        const hasTeachers = Array.isArray(item.teachers) && item.teachers.length > 0;
        if (!hasTeachers && item.videoDetails?.image) {
          tMap[item._id] = { name: '', imageUrl: item.videoDetails.image };
        }
      });

      setSchedule(videoSchedule);
      setTeacherMap(tMap);
    } catch (e: any) {
      setScheduleError(e?.response?.data?.message || e?.message || 'Failed to fetch schedule');
      setSchedule([]);
    } finally {
      setLoadingSchedule(false);
    }
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    if (selectedBatch?.batchId) await fetchSchedule(selectedBatch.batchId);
    setRefreshing(false);
  };

  const handleClassPress = (cls: any) => {
    const now = new Date();
    const start = new Date(cls.startTime);
    const end = new Date(cls.endTime);
    const isBefore = now < start;
    const isDuring = now >= start && now <= end;
    const isAfter = now > end;
    const hoursLeft = Math.floor((start.getTime() - now.getTime()) / 3600000);
    const minutesLeft = Math.floor(((start.getTime() - now.getTime()) / 60000) % 60);

    if (cls.urlType === 'penpencilvdo') {
      navigation.navigate('Watch', {
        batchId: cls.batchId,
        SubjectId: cls.subjectId?._id,
        ContentId: cls._id,
        Type: 'penpencilvdo',
      });
    } else if (cls.urlType === 'awsVideo') {
      if (isDuring) {
        navigation.navigate('Watch', {
          batchId: cls.batchId,
          SubjectId: cls.subjectId?._id,
          ContentId: cls._id,
          Type: 'awsVideo',
        });
      } else if (isBefore) {
        Alert.alert('Upcoming Class', `Class starts in ${hoursLeft > 0 ? `${hoursLeft}h ` : ''}${minutesLeft}m`);
      } else {
        Alert.alert('Ended', 'This live session has ended.');
      }
    } else {
      Alert.alert('Info', 'This class type is not available in the app yet.');
    }
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />
        }
      >
        {/* Header */}
        <Animated.View entering={FadeIn.duration(600)} style={styles.pageHeader}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>{user?.name || appName} 👋</Text>
          </View>
          <TouchableOpacity
            style={styles.avatarBtn}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.avatarText}>
              {(user?.name || 'U')[0].toUpperCase()}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Today's Schedule Section */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)}>
          <GlassCard style={styles.card}>
            {/* Batch selector */}
            <View style={styles.batchSelectorRow}>
              <SectionHeader
                title="Today's Classes"
                subtitle="Drag to browse"
              />
              <TouchableOpacity
                style={styles.batchSelector}
                onPress={() => setShowBatchPicker(!showBatchPicker)}
              >
                <Text style={styles.batchSelectorText} numberOfLines={1}>
                  {selectedBatch?.name || 'Select Batch'}
                </Text>
                <Text style={styles.chevron}>{showBatchPicker ? '▲' : '▼'}</Text>
              </TouchableOpacity>
            </View>

            {/* Batch picker dropdown */}
            {showBatchPicker && enrolledBatches.length > 0 && (
              <View style={styles.batchDropdown}>
                {enrolledBatches.map((b) => (
                  <TouchableOpacity
                    key={b._id}
                    style={[styles.batchDropdownItem, selectedBatch?._id === b._id && styles.batchDropdownItemActive]}
                    onPress={() => {
                      setSelectedBatch(b);
                      setShowBatchPicker(false);
                    }}
                  >
                    <Text style={[styles.batchDropdownText, selectedBatch?._id === b._id && styles.batchDropdownTextActive]}>
                      {b.name}
                    </Text>
                    {selectedBatch?._id === b._id && <Text style={styles.checkMark}>✓</Text>}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Schedule list */}
            {loadingSchedule ? (
              <FlatList
                data={[1, 2, 3]}
                keyExtractor={(item) => String(item)}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={() => <ScheduleCardSkeleton />}
              />
            ) : scheduleError ? (
              <View style={styles.errorState}>
                <Text style={styles.errorText}>⚠ {scheduleError}</Text>
              </View>
            ) : schedule.length === 0 ? (
              <EmptyState
                icon="📅"
                title="No classes scheduled"
                subtitle="Check back later or select a different batch"
              />
            ) : (
              <FlatList
                data={schedule}
                keyExtractor={(item) => item._id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 4 }}
                renderItem={({ item }) => {
                  const teacherId = item.teachers?.[0];
                  const teacher = teacherMap[teacherId] || teacherMap[item._id];
                  const now = new Date();
                  const start = new Date(item.startTime);
                  const end = new Date(item.endTime);
                  let tag = 'UPCOMING';
                  if (now >= start && now <= end) tag = 'LIVE';
                  else if (now > end) tag = 'ENDED';

                  return (
                    <LiveClassCard
                      teacherName={teacher?.name || ''}
                      teacherImage={teacher?.imageUrl}
                      subject={item.subjectId?.name || 'Subject'}
                      startTime={start.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      tag={tag}
                      onClick={() => handleClassPress({ ...item, urlType: item.urlType || 'penpencilvdo' })}
                    />
                  );
                }}
              />
            )}

            {/* View all button */}
            {schedule.length > 0 && selectedBatch?.batchId && (
              <TouchableOpacity
                style={styles.viewAllBtn}
                onPress={() => navigation.navigate('BatchDetail', {
                  batchId: selectedBatch.batchId,
                  batchName: selectedBatch.name,
                })}
              >
                <Text style={styles.viewAllText}>View Full Schedule →</Text>
              </TouchableOpacity>
            )}
          </GlassCard>
        </Animated.View>

        {/* Enrolled batches quick access */}
        {enrolledBatches.length > 0 && (
          <Animated.View entering={FadeInDown.delay(200).duration(500)}>
            <GlassCard style={styles.card}>
              <SectionHeader title="My Batches" subtitle={`${enrolledBatches.length} enrolled`} />
              {enrolledBatches.slice(0, 3).map((b, i) => (
                <TouchableOpacity
                  key={b._id}
                  style={styles.batchListItem}
                  onPress={() => navigation.navigate('BatchDetail', { batchId: b.batchId, batchName: b.name })}
                >
                  <View style={styles.batchListIcon}>
                    <Text style={styles.batchListIconText}>{b.name[0].toUpperCase()}</Text>
                  </View>
                  <Text style={styles.batchListName} numberOfLines={1}>{b.name}</Text>
                  <Text style={styles.batchListArrow}>›</Text>
                </TouchableOpacity>
              ))}
              {enrolledBatches.length > 3 && (
                <TouchableOpacity
                  style={styles.viewAllBtn}
                  onPress={() => navigation.navigate('MyBatches')}
                >
                  <Text style={styles.viewAllText}>See all {enrolledBatches.length} batches →</Text>
                </TouchableOpacity>
              )}
            </GlassCard>
          </Animated.View>
        )}

        {/* Community section */}
        <Animated.View entering={FadeInDown.delay(300).duration(500)}>
          <GlassCard style={styles.card}>
            <View style={styles.communityHeader}>
              <Text style={styles.communityIcon}>🚀</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.communityTitle}>Join Our Community</Text>
                <Text style={styles.communityDesc}>
                  Get latest updates, batch info & announcements on Telegram
                </Text>
              </View>
            </View>
            <PrimaryButton
              title="Join Telegram Channel"
              onPress={() => Linking.openURL(tgChannel)}
              variant="outline"
              style={styles.tgBtn}
            />
          </GlassCard>
        </Animated.View>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.base, paddingTop: Spacing.lg, paddingBottom: 80 },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  greeting: { color: Colors.textSecondary, fontSize: Typography.sm },
  userName: { color: Colors.text, fontSize: Typography.xl, fontWeight: Typography.bold },
  avatarBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.accentDim,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.accent,
  },
  avatarText: { color: Colors.accent, fontSize: Typography.base, fontWeight: Typography.bold },
  card: { marginBottom: Spacing.base },
  batchSelectorRow: { marginBottom: Spacing.md },
  batchSelector: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surfaceElevated,
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
    borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.border,
    marginTop: Spacing.sm,
  },
  batchSelectorText: {
    flex: 1, color: Colors.text, fontSize: Typography.sm, fontWeight: Typography.medium,
  },
  chevron: { color: Colors.textSecondary, fontSize: 11 },
  batchDropdown: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.base,
    overflow: 'hidden',
  },
  batchDropdownItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  batchDropdownItemActive: { backgroundColor: Colors.accentDim },
  batchDropdownText: { flex: 1, color: Colors.textSecondary, fontSize: Typography.sm },
  batchDropdownTextActive: { color: Colors.accent, fontWeight: Typography.semibold },
  checkMark: { color: Colors.accent, fontSize: Typography.base },
  errorState: {
    padding: Spacing.base,
    backgroundColor: `${Colors.error}10`,
    borderRadius: Radius.md,
    marginBottom: Spacing.base,
  },
  errorText: { color: Colors.error, fontSize: Typography.sm },
  viewAllBtn: { marginTop: Spacing.base, alignSelf: 'center' },
  viewAllText: { color: Colors.accent, fontSize: Typography.sm, fontWeight: Typography.medium },
  batchListItem: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  batchListIcon: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: Colors.accentDim,
    alignItems: 'center', justifyContent: 'center',
  },
  batchListIconText: { color: Colors.accent, fontWeight: Typography.bold, fontSize: Typography.base },
  batchListName: { flex: 1, color: Colors.text, fontSize: Typography.sm, fontWeight: Typography.medium },
  batchListArrow: { color: Colors.textMuted, fontSize: Typography.lg },
  communityHeader: { flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start', marginBottom: Spacing.base },
  communityIcon: { fontSize: 28, marginTop: 2 },
  communityTitle: { color: Colors.text, fontSize: Typography.base, fontWeight: Typography.semibold, marginBottom: 4 },
  communityDesc: { color: Colors.textSecondary, fontSize: Typography.sm, lineHeight: 20 },
  tgBtn: { alignSelf: 'stretch' },
});

export default HomeScreen;
