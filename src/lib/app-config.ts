export const siteConfig = {
  name: 'Sunstone Lexicon',
  homeTitle: 'Học từ vựng TOEIC theo chủ đề với flashcard',
  description:
    'Học từ vựng TOEIC theo chủ đề văn phòng, tuyển dụng và du lịch. Xé thẻ xem nghĩa tiếng Việt, làm trắc nghiệm và ôn lại theo lịch.',
  origin: 'https://sunstonelexicon.cv',
  logo: '/logo.webp',
  mascot: '/sunny.webp',
} as const;

export const runtimeConfig = {
  development: 'development',
  localOrigin: 'http://localhost:3000',
} as const;

export const authConfig = {
  minimumPasswordLength: 8,
  clientIpHeader: 'cf-connecting-ip',
  checkEmailNotice: 'check-email',
  emailVerifiedNotice: 'email-verified',
  passwordResetNotice: 'password-reset',
  emailLinkExpiresInSeconds: 60 * 60,
  emailRequestTimeoutMs: 10_000,
} as const;

export const appRoutes = {
  home: '/',
  demo: '/demo',
  publicVocabulary: '/toeic-vocabulary',
  publicTopics: '/topics',
  publicWords: '/vocabulary',
  login: '/login',
  register: '/register',
  passwordRecovery: '/login/recover',
  library: '/library',
  learn: '/learn',
  words: '/words',
  practice: '/practice',
  review: '/review',
  authApi: '/api/auth',
  workspaceApi: '/api/workspace',
  searchMeasurementApi: '/api/search-measurement',
} as const;

export const topicStudyModes = {
  new: 'learn',
  cards: 'cards',
  quiz: 'practice',
} as const;

export function isTopicStudyMode(
  value: unknown,
): value is keyof typeof topicStudyModes {
  return typeof value === 'string' && Object.hasOwn(topicStudyModes, value);
}

export const reviewModes = ['scheduled', 'queue', 'practice'] as const;
export type ReviewMode = (typeof reviewModes)[number];

export function reviewHref(mode: ReviewMode) {
  return `${appRoutes.review}?mode=${mode}`;
}

export const locales = {
  vietnamese: 'vi',
  vietnameseFormat: 'vi-VN',
  english: 'en',
  learnerTimeZone: 'Asia/Ho_Chi_Minh',
} as const;

export const studyConfig = {
  maxAnswersPerRound: 500,
  maxMeaningLength: 300,
  newWordsPerRound: 10,
  scheduledWordsPerRound: 20,
  recentWordsPerRound: 20,
  practiceRoundCounts: [5, 10],
  distractorSampleSize: 80,
  reviewCalendarDays: 14,
  reviewIntervalsDays: [1, 3, 7, 14, 30, 60, 90] as const satisfies readonly [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ],
  incorrectReviewDelayMinutes: 10,
  incorrectChoice: '__incorrect__',
  minConfusionCount: 2,
} as const;

export type PracticeRoundCount =
  (typeof studyConfig.practiceRoundCounts)[number];
export const answerModes = ['learn', 'review', 'practice', 'queue'] as const;
export type AnswerMode = (typeof answerModes)[number];

export function parsePracticeRoundCount(
  value: unknown,
): PracticeRoundCount | undefined {
  return studyConfig.practiceRoundCounts.find(
    (count) => String(count) === value,
  );
}

export const workspaceConfig = {
  searchDebounceMs: 550,
  userHeader: 'X-Workspace-User',
  storagePrefix: 'toeic:workspace:v2:',
  cacheKey: 'workspace',
  snapshotLifetimeMs: 30 * 60_000,
  snapshotMaxLength: 500_000,
  dedupingIntervalMs: 1_000,
  errorRetryCount: 2,
  requestCacheMode: 'no-store',
  responseCacheControl: 'private, no-store',
  navigationTimeoutMs: 20_000,
  vocabularyPageSize: 1_000,
} as const;

export const httpStatus = {
  badRequest: 400,
  unauthorized: 401,
  notFound: 404,
  tooManyRequests: 429,
  internalServerError: 500,
  serviceUnavailable: 503,
} as const;

export const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
