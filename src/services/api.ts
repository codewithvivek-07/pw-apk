// src/services/api.ts
import axios, { AxiosInstance } from 'axios';
import * as SecureStore from 'expo-secure-store';
import ENV from '@/config/env';

// ─── CONFIG ─────────────────────────────────────────────────────────────────
export const BASE_URL = ENV.BASE_URL; // https://codewithvivek.qzz.io

// ─── AXIOS INSTANCE ──────────────────────────────────────────────────────────
const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: false,
});

// ─── REQUEST INTERCEPTOR — inject accessToken as Cookie ──────────────────────
api.interceptors.request.use(async (config) => {
  try {
    const token = await SecureStore.getItemAsync('accessToken');
    if (token) {
      config.headers['Cookie'] = `accessToken=${token}`;
    }
  } catch {}
  return config;
});

// ─── RESPONSE INTERCEPTOR — extract & persist Set-Cookie tokens ──────────────
api.interceptors.response.use(
  async (response) => {
    const setCookie = response.headers['set-cookie'];
    if (setCookie) {
      const raw = Array.isArray(setCookie) ? setCookie.join('; ') : setCookie;
      const accessMatch  = raw.match(/accessToken=([^;]+)/);
      const refreshMatch = raw.match(/refreshToken=([^;]+)/);
      if (accessMatch?.[1] && accessMatch[1] !== '') {
        await SecureStore.setItemAsync('accessToken', accessMatch[1]);
      }
      if (refreshMatch?.[1] && refreshMatch[1] !== '') {
        await SecureStore.setItemAsync('refreshToken', refreshMatch[1]);
      }
    }
    return response;
  },
  (error) => {
    if (error?.response?.status === 401) {
      SecureStore.deleteItemAsync('accessToken').catch(() => {});
      SecureStore.deleteItemAsync('refreshToken').catch(() => {});
    }
    return Promise.reject(error);
  }
);

// ─── AUTH ────────────────────────────────────────────────────────────────────
export const authLogin       = (phoneNumber: string) =>
  api.post('/api/auth/login', { phoneNumber });

export const authVerifyOtp   = (phoneNumber: string, otp: string) =>
  api.post('/api/auth/verify-otp', { phoneNumber, otp });

export const authResendOtp   = (phoneNumber: string, smsType: number) =>
  api.post(`/api/auth/resend-otp?smsType=${smsType}`, { phoneNumber });

export const authLogout      = () =>
  api.post('/api/logout');

export const getServerInfo   = () =>
  api.get('/api/auth/serverInfo');

// ─── USER ─────────────────────────────────────────────────────────────────────
export const getAboutMe      = () =>
  api.get('/api/AboutMe');

// ─── BATCHES ──────────────────────────────────────────────────────────────────
export const fetchAllBatches  = (page = 1) =>
  api.get(`/api/AllBatches?page=${page}`);

export const searchBatches    = (name: string, page = 1) =>
  api.get(`/api/searchBatch?name=${encodeURIComponent(name)}&page=${page}`);

export const enrollBatch      = (batchId: string, name: string) =>
  api.post('/api/enrollBatch', { batchId, name });

export const unenrollBatch    = (batchId: string, name: string) =>
  api.post('/api/UnenrollBatch', { batchId, name });

// ─── BATCH INFO ───────────────────────────────────────────────────────────────
export const fetchBatchInfo   = (batchId: string, type: string, page?: number) => {
  let url = `/api/BatchInfo?BatchId=${batchId}&Type=${type}`;
  if (type === 'announcement' && page !== undefined) url += `&page=${page}`;
  return api.get(url);
};

// ─── SUBJECTS ─────────────────────────────────────────────────────────────────
export const fetchSubjectInfo = (batchId: string, subjectId: string, page = 1) =>
  api.get(`/api/SubjectInfo?BatchId=${batchId}&SubjectId=${subjectId}&page=${page}`);

// ─── TOPICS ───────────────────────────────────────────────────────────────────
export const fetchTopicInfo   = (
  batchId: string, subjectId: string, topicId: string,
  contentType: string, page = 1
) =>
  api.get(`/api/TopicInfo?BatchId=${batchId}&SubjectId=${subjectId}&TopicId=${topicId}&ContentType=${contentType}&page=${page}`);

// ─── VIDEO ────────────────────────────────────────────────────────────────────
export const getVideoUrl      = (batchId: string, subjectId: string, childId: string) =>
  api.get(`/api/get-video-url?batchId=${batchId}&subjectId=${subjectId}&childId=${childId}`);

export const getSchedule      = (batchId: string, subjectId: string, contentId: string) =>
  api.get(`/api/Schedule?BatchId=${batchId}&SubjectId=${subjectId}&ContentId=${contentId}`);

export const getPdf           = (batchId: string, subjectId: string, pdfId: string) =>
  api.get(`/api/GetPdf?BatchId=${batchId}&SubjectId=${subjectId}&PdfId=${pdfId}`);

// ─── SCHEDULE ─────────────────────────────────────────────────────────────────
export const getTodaysSchedule   = (batchId: string) =>
  api.post('/api/todays-schedule', { batchId });

export const getUserDetailsList  = (idsParam: string) =>
  api.post('/api/get-user-details-list', { idsParam });

export default api;
