// src/screens/watch/WatchScreen.tsx
import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, StatusBar, TouchableOpacity,
  ActivityIndicator, BackHandler, Alert, Dimensions,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as SecureStore from 'expo-secure-store';
import { Colors, Typography, Spacing, Radius } from '@/theme';
import { useNavigation, useRoute } from '@react-navigation/native';
import { BASE_URL, getSchedule, getVideoUrl } from '@/services/api';

const { width, height } = Dimensions.get('window');

const WatchScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { batchId, SubjectId, ContentId, Type } = route.params || {};

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [videoData, setVideoData] = useState<{
    type: 'youtube' | 'penpencilvdo' | 'awsVideo' | 'iframe';
    url: string;
    title?: string;
    attachment?: any;
  } | null>(null);

  const webviewRef = useRef<WebView>(null);

  useEffect(() => {
    StatusBar.setHidden(false);
    StatusBar.setBarStyle('light-content');
    StatusBar.setBackgroundColor(Colors.background);

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      navigation.goBack();
      return true;
    });

    fetchVideoData();
    return () => backHandler.remove();
  }, []);

  const fetchVideoData = async () => {
    setLoading(true);
    setError('');
    try {
      // Step 1: Get schedule/meta info
      const scheduleRes = await getSchedule(batchId, SubjectId, ContentId);
      const scheduleData = scheduleRes.data?.data;

      if (!scheduleData) throw new Error('No video data found');

      const urlType: string = scheduleData.urlType || Type || 'penpencilvdo';
      const title: string = scheduleData.topic || scheduleData.name || '';

      // Handle YouTube
      if (urlType === 'youtube') {
        setVideoData({ type: 'youtube', url: scheduleData.url, title });
        return;
      }

      // Handle PenPencil DRM video
      if (urlType === 'penpencilvdo') {
        const penRes = await getVideoUrl(batchId, SubjectId, ContentId);
        const finalUrl = penRes.data?.data?.url;
        const signedUrl = penRes.data?.data?.signedUrl;

        if (!finalUrl) throw new Error('Video unavailable. Contact admin to add this batch.');

        const fullMPDUrl = `${finalUrl}${signedUrl || ''}`;

        setVideoData({
          type: 'penpencilvdo',
          url: fullMPDUrl,
          title,
        });
        return;
      }

      // Handle AWS live video
      if (urlType === 'awsVideo') {
        setVideoData({ type: 'awsVideo', url: scheduleData.url || '', title });
        return;
      }

      throw new Error(`Unsupported video type: ${urlType}`);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load video');
    } finally {
      setLoading(false);
    }
  };

  // Build embedded player HTML for DRM protected DASH video
  const buildDashPlayerHTML = (mpdUrl: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #0A0A0A; display: flex; align-items: center; justify-content: center; height: 100vh; overflow: hidden; }
    video { width: 100%; height: 100%; max-height: 100vh; object-fit: contain; background: #000; }
    #loading { position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%); color: #FF3131; font-family: sans-serif; font-size: 14px; }
    #err { position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%); color: #FF3131; font-family: sans-serif; font-size: 13px; text-align: center; padding: 20px; }
  </style>
</head>
<body>
  <div id="loading">Loading video...</div>
  <video id="video" controls playsinline webkit-playsinline autoplay></video>
  <script src="https://cdn.dashjs.org/latest/dash.all.min.js"></script>
  <script>
    const url = "${mpdUrl}";
    const video = document.getElementById('video');
    const loading = document.getElementById('loading');
    try {
      const player = dashjs.MediaPlayer().create();
      player.initialize(video, url, true);
      player.updateSettings({
        streaming: {
          abr: { autoSwitchBitrate: { video: true } },
          buffer: { fastSwitchEnabled: true }
        }
      });
      video.addEventListener('canplay', () => { loading.style.display = 'none'; });
      video.addEventListener('error', (e) => {
        loading.style.display = 'none';
        document.body.innerHTML = '<div id="err">Failed to play video.<br>Try again or contact support.</div>';
      });
    } catch(e) {
      loading.style.display = 'none';
      document.body.innerHTML = '<div id="err">Player error: ' + e.message + '</div>';
    }
  </script>
</body>
</html>`;

  const buildYouTubeHTML = (url: string) => {
    const videoId = url.includes('youtu.be/')
      ? url.split('youtu.be/')[1]?.split('?')[0]
      : url.includes('v=')
      ? url.split('v=')[1]?.split('&')[0]
      : url;
    return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { margin: 0; padding: 0; } body { background: #000; }
    .embed-container { position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; }
    .embed-container iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0; }
  </style>
</head>
<body>
  <div class="embed-container">
    <iframe src="https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1"
      allowfullscreen allow="autoplay; encrypted-media"></iframe>
  </div>
</body>
</html>`;
  };

  const getWebViewSource = () => {
    if (!videoData) return { html: '<html><body style="background:#0A0A0A"></body></html>' };
    if (videoData.type === 'youtube') return { html: buildYouTubeHTML(videoData.url) };
    if (videoData.type === 'penpencilvdo' || videoData.type === 'awsVideo') {
      return { html: buildDashPlayerHTML(videoData.url) };
    }
    return { uri: videoData.url };
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        {videoData?.title ? (
          <Text style={styles.videoTitle} numberOfLines={1}>{videoData.title}</Text>
        ) : null}
      </View>

      {/* Video area */}
      <View style={styles.playerContainer}>
        {loading ? (
          <View style={styles.loaderBox}>
            <ActivityIndicator color={Colors.accent} size="large" />
            <Text style={styles.loaderText}>Loading video...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorIcon}>⚠</Text>
            <Text style={styles.errorTitle}>Playback Error</Text>
            <Text style={styles.errorMsg}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={fetchVideoData}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <WebView
            ref={webviewRef}
            source={getWebViewSource()}
            style={styles.webview}
            javaScriptEnabled
            domStorageEnabled
            allowsFullscreenVideo
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            originWhitelist={['*']}
            mixedContentMode="always"
            onError={() => setError('WebView failed to load the video')}
            onLoadStart={() => {}}
            onLoadEnd={() => {}}
            userAgent="Mozilla/5.0 (Linux; Android 12; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Mobile Safari/537.36"
          />
        )}
      </View>

      {/* Info section below player */}
      {!loading && !error && videoData?.title && (
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>{videoData.title}</Text>
          <View style={styles.infoRow}>
            <View style={styles.infoBadge}>
              <Text style={styles.infoBadgeText}>
                {videoData.type === 'youtube' ? '▶ YouTube' : videoData.type === 'penpencilvdo' ? '🔒 DRM Video' : '📡 Live'}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  topBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  backIcon: { color: Colors.text, fontSize: 22, fontWeight: Typography.bold, lineHeight: 26 },
  videoTitle: { flex: 1, color: Colors.text, fontSize: Typography.sm, fontWeight: Typography.medium },
  playerContainer: {
    width: width,
    height: width * (9 / 16),
    backgroundColor: '#000',
  },
  webview: { flex: 1, backgroundColor: '#000' },
  loaderBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md },
  loaderText: { color: Colors.textSecondary, fontSize: Typography.sm },
  errorBox: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.xl },
  errorIcon: { fontSize: 36, marginBottom: Spacing.sm },
  errorTitle: { color: Colors.text, fontSize: Typography.lg, fontWeight: Typography.bold, marginBottom: Spacing.sm },
  errorMsg: { color: Colors.textSecondary, fontSize: Typography.sm, textAlign: 'center', lineHeight: 20, marginBottom: Spacing.lg },
  retryBtn: {
    backgroundColor: Colors.accentDim, borderRadius: Radius.full,
    paddingHorizontal: 28, paddingVertical: 12,
    borderWidth: 1, borderColor: Colors.accentBorder,
  },
  retryText: { color: Colors.accent, fontWeight: Typography.semibold, fontSize: Typography.sm },
  infoSection: {
    padding: Spacing.base,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  infoTitle: { color: Colors.text, fontSize: Typography.md, fontWeight: Typography.semibold, marginBottom: Spacing.sm },
  infoRow: { flexDirection: 'row', gap: Spacing.sm },
  infoBadge: {
    backgroundColor: Colors.surfaceElevated, borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm, paddingVertical: 4,
    borderWidth: 1, borderColor: Colors.border,
  },
  infoBadgeText: { color: Colors.textSecondary, fontSize: Typography.xs },
});

export default WatchScreen;
