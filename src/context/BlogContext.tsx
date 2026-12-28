import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  where,
  increment,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  initFirebaseAnalytics,
  isAdminEmail,
} from '../lib/firebase';
import { applySeoMetadata } from '../lib/seo';
import {
  buildVisitEvent,
  isAdminAnalyticsPath,
  isOwnerBrowserExcluded,
  setOwnerBrowserExcluded,
} from '../lib/analytics';
import {
  DEFAULT_ADS,
  DEFAULT_AUTOMATION,
  DEFAULT_BRANDING,
  DEFAULT_SEO,
  INITIAL_ARTICLES,
  INITIAL_VIDEOS,
} from '../data/seedContent';
import {
  AdSettings,
  AnalyticsEvent,
  Article,
  ArticleComment,
  AutomationSettings,
  NewsletterSubscriber,
  SeoSettings,
  SiteBranding,
  UserProfile,
  VideoBriefing,
} from '../types/blog';

type CloudStatus = 'connecting' | 'connected' | 'needs-rules';

interface BlogContextValue {
  // Auth
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;

  // Data
  articles: Article[];
  videos: VideoBriefing[];
  branding: SiteBranding;
  seo: SeoSettings;
  ads: AdSettings;
  automation: AutomationSettings;
  analyticsEvents: AnalyticsEvent[];
  usersList: UserProfile[];
  adminEmails: string[];
  subscribers: NewsletterSubscriber[];
  comments: ArticleComment[];
  savedArticleIds: string[];
  cloudStatus: CloudStatus;
  cloudError: string | null;

  // Theme
  isDark: boolean;
  toggleDark: () => void;

  // Mutations
  saveArticle: (article: Omit<Article, 'id' | 'views' | 'publishedAt'> & { id?: string; publishedAt?: string; views?: number }) => Promise<Article>;
  deleteArticle: (id: string) => Promise<void>;
  recordArticleView: (article: Article) => Promise<void>;
  toggleBookmark: (articleId: string) => Promise<void>;
  saveVideo: (video: Omit<VideoBriefing, 'id' | 'views' | 'publishedAt'> & { id?: string }) => Promise<VideoBriefing>;
  deleteVideo: (id: string) => Promise<void>;
  updateBranding: (next: SiteBranding) => Promise<void>;
  updateSeo: (next: SeoSettings) => Promise<void>;
  updateAds: (next: AdSettings) => Promise<void>;
  updateAutomation: (next: AutomationSettings) => Promise<void>;
  subscribeNewsletter: (email: string, source?: string) => Promise<void>;
  loadCommentsForArticle: (postId: string) => Promise<void>;
  addComment: (postId: string, text: string) => Promise<void>;
  deleteComment: (commentId: string) => Promise<void>;
  trackPageView: (path: string, articleTitle?: string) => Promise<void>;
  refreshAdminData: () => Promise<void>;
  seedCloudContent: () => Promise<void>;
  addAdminEmail: (email: string) => Promise<void>;
  removeAdminEmail: (email: string) => Promise<void>;
}

const BlogContext = createContext<BlogContextValue | null>(null);

const LS_PREFIX = 'klorix_blog_';

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(LS_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T) {
  try {
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export function BlogProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [articles, setArticles] = useState<Article[]>(() => {
    const legacySeedViews: Record<string, number> = {
      'art-us-economy-2027': 4280,
      'art-ai-datacenter-power': 3150,
      'art-capitol-bipartisan-bill': 2640,
      'art-global-shipping-routes': 1985,
      'art-southwest-solar-storage': 1740,
      'art-biomedical-diagnostics': 1520,
    };
    const stored = readLocal<Article[]>('articles', INITIAL_ARTICLES);
    const normalized = stored.map((a) => ({
      ...a,
      views: legacySeedViews[a.id] === a.views ? 0 : a.views,
      coverImage: a.coverImage
        ? a.coverImage.replace(/^\/src\/assets\/images\//, '/images/')
        : a.coverImage,
    }));
    const existingIds = new Set(normalized.map((a) => a.id));
    const missingSeed = INITIAL_ARTICLES.filter((s) => !existingIds.has(s.id));
    return missingSeed.length > 0
      ? [...missingSeed, ...normalized].sort(
          (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
        )
      : normalized;
  });
  const [videos, setVideos] = useState<VideoBriefing[]>(() => readLocal('videos', INITIAL_VIDEOS));
  const [branding, setBranding] = useState<SiteBranding>(() => readLocal('branding', DEFAULT_BRANDING));
  const [seo, setSeo] = useState<SeoSettings>(() => {
    const stored = readLocal('seo', DEFAULT_SEO);
    return {
      ...DEFAULT_SEO,
      ...stored,
      googleSiteVerification:
        stored.googleSiteVerification || DEFAULT_SEO.googleSiteVerification,
    };
  });
  const [ads, setAds] = useState<AdSettings>(() => {
    const stored = readLocal<Partial<AdSettings>>('ads', DEFAULT_ADS);
    return {
      ...DEFAULT_ADS,
      ...stored,
      adsterraDirectLink: stored.adsterraDirectLink || DEFAULT_ADS.adsterraDirectLink,
      adsterraNativeScriptSrc:
        stored.adsterraNativeScriptSrc ?? DEFAULT_ADS.adsterraNativeScriptSrc,
      adsterraNativeContainerId:
        stored.adsterraNativeContainerId ?? DEFAULT_ADS.adsterraNativeContainerId,
      adsterraSocialBarSrc: stored.adsterraSocialBarSrc ?? DEFAULT_ADS.adsterraSocialBarSrc,
    };
  });
  const [automation, setAutomation] = useState<AutomationSettings>(() => readLocal('automation', DEFAULT_AUTOMATION));
  const [analyticsEvents, setAnalyticsEvents] = useState<AnalyticsEvent[]>(() => readLocal('analytics', []));
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [adminEmails, setAdminEmails] = useState<string[]>(() =>
    readLocal('admin_emails', [])
  );
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>(() => readLocal('subscribers', []));
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [localBookmarks, setLocalBookmarks] = useState<string[]>(() => readLocal('bookmarks', []));

  const [cloudStatus, setCloudStatus] = useState<CloudStatus>('connecting');
  const [cloudError, setCloudError] = useState<string | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LS_PREFIX + 'theme') === 'dark';
    } catch {
      return false;
    }
  });

  const isAdmin = Boolean(
    user && (
      isAdminEmail(user.email) ||
      profile?.role === 'admin' ||
      (user.email && adminEmails.includes(user.email.toLowerCase()))
    )
  );

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(LS_PREFIX + 'theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Apply baseline SEO tags on initial mount; view-level updates are managed by KlorixShell & ArticleDetailView
  useEffect(() => {
    if (!window.location.search.includes('article=')) {
      applySeoMetadata(seo, branding, null);
    }
  }, [seo, branding]);

  // Initialize Firebase Analytics once
  useEffect(() => {
    void initFirebaseAnalytics();
  }, []);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const ref = doc(db, 'users', currentUser.uid);
          const snap = await getDoc(ref);
          const now = new Date().toISOString();
          const emailLower = (currentUser.email || '').toLowerCase();

          // Check if this verified email was invited as an additional admin
          let isInvitedAdmin = false;
          if (emailLower && currentUser.emailVerified) {
            try {
              const inviteSnap = await getDoc(doc(db, 'admin_invites', emailLower));
              isInvitedAdmin = inviteSnap.exists();
            } catch {
              isInvitedAdmin = false;
            }
          }

          if (snap.exists()) {
            const data = snap.data() as UserProfile;
            const nextRole: 'admin' | 'reader' =
              data.role === 'admin' || isInvitedAdmin ? 'admin' : 'reader';
            const updated: UserProfile = { ...data, role: nextRole, lastLoginAt: now };
            setProfile(updated);
            await updateDoc(ref, {
              lastLoginAt: now,
              ...(nextRole !== data.role ? { role: nextRole } : {}),
            }).catch(() => undefined);
          } else {
            const newProfile: UserProfile = {
              uid: currentUser.uid,
              email: currentUser.email || '',
              displayName: currentUser.displayName || (currentUser.email?.split('@')[0] || 'Reader'),
              ...(currentUser.photoURL ? { photoURL: currentUser.photoURL } : {}),
              role: isInvitedAdmin ? 'admin' : 'reader',
              savedArticleIds: [],
              createdAt: now,
              lastLoginAt: now,
            };
            await setDoc(ref, newProfile);
            setProfile(newProfile);
          }
        } catch {
          // If Firestore rules aren't published yet, fall back to auth profile in memory
          setProfile({
            uid: currentUser.uid,
            email: currentUser.email || '',
            displayName: currentUser.displayName || 'Reader',
            ...(currentUser.photoURL ? { photoURL: currentUser.photoURL } : {}),
            role: isAdminEmail(currentUser.email) ? 'admin' : 'reader',
            savedArticleIds: localBookmarks,
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString(),
          });
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Initial public Firestore load
  useEffect(() => {
    let active = true;
    async function loadPublicData() {
      try {
        const [siteSnap, seoSnap, adsSnap, postsSnap, videosSnap] = await Promise.all([
          getDoc(doc(db, 'settings', 'site')),
          getDoc(doc(db, 'settings', 'seo')),
          getDoc(doc(db, 'settings', 'ads')),
          getDocs(
            query(
              collection(db, 'posts'),
              where('status', '==', 'published'),
              orderBy('publishedAt', 'desc'),
              limit(100)
            )
          ),
          getDocs(query(collection(db, 'videos'), orderBy('publishedAt', 'desc'), limit(24))),
        ]);

        if (!active) return;

        if (siteSnap.exists()) {
          const next = { ...DEFAULT_BRANDING, ...(siteSnap.data() as Partial<SiteBranding>) };
          setBranding(next);
          writeLocal('branding', next);
        }
        if (seoSnap.exists()) {
          const next = { ...DEFAULT_SEO, ...(seoSnap.data() as Partial<SeoSettings>) };
          setSeo(next);
          writeLocal('seo', next);
        }
        if (adsSnap.exists()) {
          const next = { ...DEFAULT_ADS, ...(adsSnap.data() as Partial<AdSettings>) };
          setAds(next);
          writeLocal('ads', next);
        }
        if (!postsSnap.empty) {
          const loaded = postsSnap.docs.map((d) => {
            const raw = d.data() as Omit<Article, 'id'>;
            return {
              id: d.id,
              ...raw,
              coverImage: raw.coverImage
                ? raw.coverImage.replace(/^\/src\/assets\/images\//, '/images/')
                : raw.coverImage,
            };
          });
          setArticles(loaded);
          writeLocal('articles', loaded);
        }
        if (!videosSnap.empty) {
          const loadedVids = videosSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<VideoBriefing, 'id'>),
          }));
          setVideos(loadedVids);
          writeLocal('videos', loadedVids);
        }

        setCloudStatus('connected');
        setCloudError(null);
      } catch (err) {
        if (!active) return;
        const msg = err instanceof Error ? err.message : 'Unable to reach Firestore';
        setCloudStatus('needs-rules');
        setCloudError(msg);
      }
    }
    void loadPublicData();
    return () => {
      active = false;
    };
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [allPostsSnap, eventsSnap, usersSnap, subsSnap, autoSnap, adminsSnap] = await Promise.all([
        getDocs(query(collection(db, 'posts'), orderBy('publishedAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'analytics_events'), orderBy('timestamp', 'desc'), limit(250))),
        getDocs(query(collection(db, 'users'), limit(100))),
        getDocs(query(collection(db, 'subscribers'), orderBy('subscribedAt', 'desc'), limit(100))),
        getDoc(doc(db, 'settings', 'automation')),
        getDoc(doc(db, 'settings', 'admins')),
      ]);

      if (!allPostsSnap.empty) {
        const list = allPostsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Article, 'id'>) }));
        setArticles(list);
        writeLocal('articles', list);
      }
      if (!eventsSnap.empty) {
        const list = eventsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnalyticsEvent, 'id'>) }));
        setAnalyticsEvents(list);
        writeLocal('analytics', list);
      }
      if (autoSnap.exists()) {
        const nextAuto = { ...DEFAULT_AUTOMATION, ...(autoSnap.data() as Partial<AutomationSettings>) };
        setAutomation(nextAuto);
        writeLocal('automation', nextAuto);
      }
      if (adminsSnap.exists()) {
        const rawList = (adminsSnap.data() as { emails?: string[] }).emails;
        if (Array.isArray(rawList)) {
          const cleaned = rawList.map((e) => e.toLowerCase().trim()).filter(Boolean);
          setAdminEmails(cleaned);
          writeLocal('admin_emails', cleaned);
        }
      }
      setUsersList(usersSnap.docs.map((d) => ({ ...(d.data() as UserProfile), uid: d.id })));
      setSubscribers(subsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NewsletterSubscriber, 'id'>) })));
      setCloudStatus('connected');
      setCloudError(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Admin Firestore sync requires published security rules.';
      setCloudStatus('needs-rules');
      setCloudError(msg);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin && authReady) {
      setOwnerBrowserExcluded(true);
      void refreshAdminData();
    }
  }, [isAdmin, authReady, refreshAdminData]);

  // Auth Actions
  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const signUpWithEmail = async (name: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
    }
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const logout = async () => {
    await signOut(auth);
  };

  const getIdToken = async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  };

  // Track real public reader page views only (exclude owner/admin browsers and admin routes)
  const trackPageView = useCallback(async (path: string, articleTitle?: string) => {
    if (isAdmin || isOwnerBrowserExcluded() || isAdminAnalyticsPath(path)) return;
    const payload = await buildVisitEvent(path, articleTitle);
    const localEvent: AnalyticsEvent = { id: `evt_${Date.now()}`, ...payload };
    setAnalyticsEvents((prev) => {
      const next = [localEvent, ...prev].slice(0, 250);
      writeLocal('analytics', next);
      return next;
    });
    try {
      await addDoc(collection(db, 'analytics_events'), payload);
    } catch {
      // Quietly continue if Firestore rules are pending
    }
  }, [isAdmin]);

  // Mutations
  const saveArticle = async (
    input: Omit<Article, 'id' | 'views' | 'publishedAt'> & {
      id?: string;
      publishedAt?: string;
      views?: number;
    }
  ): Promise<Article> => {
    const now = new Date().toISOString();
    const id = input.id || `art_${Date.now().toString(36)}`;
    const record: Article = {
      ...input,
      id,
      views: input.views ?? 0,
      publishedAt: input.publishedAt || now,
      updatedAt: now,
    };

    setArticles((prev) => {
      const exists = prev.some((a) => a.id === id);
      const next = exists ? prev.map((a) => (a.id === id ? record : a)) : [record, ...prev];
      writeLocal('articles', next);
      return next;
    });

    try {
      const { id: _ignore, ...docData } = record;
      await setDoc(doc(db, 'posts', id), docData, { merge: true });
      setCloudStatus('connected');
    } catch {
      setCloudStatus('needs-rules');
    }
    return record;
  };

  const deleteArticle = async (id: string) => {
    setArticles((prev) => {
      const next = prev.filter((a) => a.id !== id);
      writeLocal('articles', next);
      return next;
    });
    try {
      await deleteDoc(doc(db, 'posts', id));
    } catch {
      // Local deletion already applied
    }
  };

  const recordArticleView = async (article: Article) => {
    if (isAdmin || isOwnerBrowserExcluded()) return;
    setArticles((prev) =>
      prev.map((a) => (a.id === article.id ? { ...a, views: (a.views || 0) + 1 } : a))
    );
    try {
      await updateDoc(doc(db, 'posts', article.id), { views: increment(1) });
    } catch {
      // Ignore if offline or rule pending
    }
  };

  const savedArticleIds = user && profile ? profile.savedArticleIds || [] : localBookmarks;

  const toggleBookmark = async (articleId: string) => {
    const currentlySaved = savedArticleIds.includes(articleId);
    const nextLocal = currentlySaved
      ? savedArticleIds.filter((id) => id !== articleId)
      : [...savedArticleIds, articleId];

    setLocalBookmarks(nextLocal);
    writeLocal('bookmarks', nextLocal);

    if (user) {
      setProfile((prev) => (prev ? { ...prev, savedArticleIds: nextLocal } : prev));
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          savedArticleIds: currentlySaved ? arrayRemove(articleId) : arrayUnion(articleId),
        });
      } catch {
        // Already updated locally
      }
    }
  };

  const saveVideo = async (
    input: Omit<VideoBriefing, 'id' | 'views' | 'publishedAt'> & { id?: string }
  ): Promise<VideoBriefing> => {
    const id = input.id || `vid_${Date.now().toString(36)}`;
    const record: VideoBriefing = {
      ...input,
      id,
      views: 0,
      publishedAt: new Date().toISOString(),
    };
    setVideos((prev) => {
      const exists = prev.some((v) => v.id === id);
      const next = exists ? prev.map((v) => (v.id === id ? record : v)) : [record, ...prev];
      writeLocal('videos', next);
      return next;
    });
    try {
      const { id: _ignore, ...docData } = record;
      await setDoc(doc(db, 'videos', id), docData, { merge: true });
    } catch {
      setCloudStatus('needs-rules');
    }
    return record;
  };

  const deleteVideo = async (id: string) => {
    setVideos((prev) => {
      const next = prev.filter((v) => v.id !== id);
      writeLocal('videos', next);
      return next;
    });
    try {
      await deleteDoc(doc(db, 'videos', id));
    } catch {
      // Ignore
    }
  };

  const updateBranding = async (next: SiteBranding) => {
    setBranding(next);
    writeLocal('branding', next);
    try {
      await setDoc(doc(db, 'settings', 'site'), next, { merge: true });
      setCloudStatus('connected');
    } catch {
      setCloudStatus('needs-rules');
    }
  };

  const updateSeo = async (next: SeoSettings) => {
    setSeo(next);
    writeLocal('seo', next);
    try {
      await setDoc(doc(db, 'settings', 'seo'), next, { merge: true });
      setCloudStatus('connected');
    } catch {
      setCloudStatus('needs-rules');
    }
  };

  const updateAds = async (next: AdSettings) => {
    setAds(next);
    writeLocal('ads', next);
    try {
      await setDoc(doc(db, 'settings', 'ads'), next, { merge: true });
      setCloudStatus('connected');
    } catch {
      setCloudStatus('needs-rules');
    }
  };

  const updateAutomation = async (next: AutomationSettings) => {
    setAutomation(next);
    writeLocal('automation', next);
    try {
      await setDoc(doc(db, 'settings', 'automation'), next, { merge: true });
      setCloudStatus('connected');
    } catch {
      setCloudStatus('needs-rules');
    }
  };

  const subscribeNewsletter = async (email: string, source = 'sidebar') => {
    const clean = email.trim().toLowerCase();
    const record: Omit<NewsletterSubscriber, 'id'> = {
      email: clean,
      subscribedAt: new Date().toISOString(),
      source,
    };
    setSubscribers((prev) => {
      if (prev.some((s) => s.email === clean)) return prev;
      const next = [{ id: `sub_${Date.now()}`, ...record }, ...prev];
      writeLocal('subscribers', next);
      return next;
    });
    try {
      await addDoc(collection(db, 'subscribers'), record);
    } catch {
      // Stored locally if rules pending
    }
  };

  const loadCommentsForArticle = useCallback(async (postId: string) => {
    try {
      const snap = await getDocs(
        query(
          collection(db, 'comments'),
          where('postId', '==', postId),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      );
      setComments(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ArticleComment, 'id'>) })));
    } catch {
      setComments([]);
    }
  }, []);

  const addComment = async (postId: string, text: string) => {
    if (!user) throw new Error('Please sign in to post a comment.');
    const payload = {
      postId,
      userId: user.uid,
      authorName: profile?.displayName || user.displayName || user.email?.split('@')[0] || 'Reader',
      text: text.trim().slice(0, 1200),
      createdAt: new Date().toISOString(),
    };
    const localId = `cmt_${Date.now()}`;
    setComments((prev) => [{ id: localId, ...payload }, ...prev]);
    try {
      await addDoc(collection(db, 'comments'), payload);
    } catch {
      // Local comment shown
    }
  };

  const deleteComment = async (commentId: string) => {
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    try {
      await deleteDoc(doc(db, 'comments', commentId));
    } catch {
      // Ignore
    }
  };

  const seedCloudContent = async () => {
    if (!isAdmin) return;
    await Promise.all([
      setDoc(doc(db, 'settings', 'site'), branding, { merge: true }),
      setDoc(doc(db, 'settings', 'seo'), seo, { merge: true }),
      setDoc(doc(db, 'settings', 'ads'), ads, { merge: true }),
      setDoc(doc(db, 'settings', 'automation'), automation, { merge: true }),
      ...INITIAL_ARTICLES.map(({ id, ...data }) => setDoc(doc(db, 'posts', id), data, { merge: true })),
      ...INITIAL_VIDEOS.map(({ id, ...data }) => setDoc(doc(db, 'videos', id), data, { merge: true })),
    ]);
    await refreshAdminData();
  };

  const addAdminEmail = async (email: string) => {
    if (!isAdmin) return;
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@')) return;
    const next = Array.from(new Set([...adminEmails, clean]));
    setAdminEmails(next);
    writeLocal('admin_emails', next);
    try {
      await setDoc(doc(db, 'admin_invites', clean), {
        email: clean,
        invitedBy: user?.email || '',
        invitedAt: new Date().toISOString(),
      });
      await setDoc(doc(db, 'settings', 'admins'), { emails: next }, { merge: true });
      const matchingUser = usersList.find((u) => u.email.toLowerCase() === clean);
      if (matchingUser) {
        await updateDoc(doc(db, 'users', matchingUser.uid), { role: 'admin' }).catch(() => undefined);
        setUsersList((prev) =>
          prev.map((u) => (u.uid === matchingUser.uid ? { ...u, role: 'admin' } : u))
        );
      }
    } catch {
      setCloudStatus('needs-rules');
    }
  };

  const removeAdminEmail = async (email: string) => {
    if (!isAdmin) return;
    const clean = email.trim().toLowerCase();
    if (isAdminEmail(clean)) return; // Protect primary owner email
    const next = adminEmails.filter((e) => e !== clean);
    setAdminEmails(next);
    writeLocal('admin_emails', next);
    try {
      await deleteDoc(doc(db, 'admin_invites', clean));
      await setDoc(doc(db, 'settings', 'admins'), { emails: next }, { merge: true });
      const matchingUser = usersList.find((u) => u.email.toLowerCase() === clean);
      if (matchingUser) {
        await updateDoc(doc(db, 'users', matchingUser.uid), { role: 'reader' }).catch(() => undefined);
        setUsersList((prev) =>
          prev.map((u) => (u.uid === matchingUser.uid ? { ...u, role: 'reader' } : u))
        );
      }
    } catch {
      // ignore
    }
  };

  return (
    <BlogContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        resetPassword,
        logout,
        getIdToken,
        articles,
        videos,
        branding,
        seo,
        ads,
        automation,
        analyticsEvents,
        usersList,
        adminEmails,
        subscribers,
        comments,
        savedArticleIds,
        cloudStatus,
        cloudError,
        isDark,
        toggleDark: () => setIsDark((d) => !d),
        saveArticle,
        deleteArticle,
        recordArticleView,
        toggleBookmark,
        saveVideo,
        deleteVideo,
        updateBranding,
        updateSeo,
        updateAds,
        updateAutomation,
        subscribeNewsletter,
        loadCommentsForArticle,
        addComment,
        deleteComment,
        trackPageView,
        refreshAdminData,
        seedCloudContent,
        addAdminEmail,
        removeAdminEmail,
      }}
    >
      {children}
    </BlogContext.Provider>
  );
}

export function useBlog() {
  const ctx = useContext(BlogContext);
  if (!ctx) throw new Error('useBlog must be used inside BlogProvider');
  return ctx;
}
