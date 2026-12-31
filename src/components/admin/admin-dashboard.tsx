'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { UserManagement } from './user-management';
import { ReviewManagement } from './review-management';
import { ReportManagement } from './report-management';
import { SystemStats } from './system-stats';
import { SecuritySettings } from './security-settings';
import { AuditLogs } from './audit-logs';
import { GrowthStats } from './growth-stats';
import { CurationPanel } from './curation-panel';
import { OwnGamesReviewPanel } from './own-games-review-panel';
import { useOwnGamesReviewCopy } from './own-games-review-copy';
import { StudioPanel } from './studio-panel';
import { FeedbackPanel } from './feedback-panel';
import { GuideVideosAdmin, guideVideosTitle } from './guide-videos-admin';
import { MomentReportsPanel } from './moment-reports-panel';
import { LinkHealthPanel } from './link-health-panel';
import { useLinkHealthCopy } from './link-health-copy';
import { useFeedbackCopy } from '@/src/app/[lang]/feedback/copy';
import { FiUsers, FiFileText, FiFlag, FiBarChart2, FiLock, FiList, FiShare2, FiCheckSquare, FiPackage, FiAward, FiMessageSquare, FiHeart, FiLink, FiClipboard, FiVideo, FiTag } from 'react-icons/fi';
import Link from '@/src/components/locale-link';

/**
 * TabType - Available admin dashboard tabs
 * Defines the different sections available in the admin dashboard
 */
type TabType = 'curation' | 'ownGames' | 'studio' | 'links' | 'feedback' | 'guides' | 'moments' | 'users' | 'reviews' | 'reports' | 'stats' | 'growth' | 'security' | 'audit';

/**
 * AdminDashboard component - Main administrative interface
 * Provides a tabbed interface for accessing all administrative functions
 * Includes user management, review management, system statistics, security settings, and audit logs
 * Serves as the central hub for all administrative operations
 * 
 * @returns JSX element representing the complete admin dashboard interface
 */
export const AdminDashboard: React.FC = () => {
  const { t, locale } = useLanguage();
  const feedbackCopy = useFeedbackCopy();
  const linkCopy = useLinkHealthCopy();
  const ownCopy = useOwnGamesReviewCopy();

  // State management for active tab and loading state
  const [activeTab, setActiveTab] = useState<TabType>('curation');
  const [isLoading, setIsLoading] = useState(true);

  // Initialize dashboard on component mount
  useEffect(() => {
    setIsLoading(false);
  }, []);

  // Doc 159: how many player guide videos wait for a yes, shown as the guides tab's badge.
  // Refetched on every tab change, so approving in the panel clears it on the way back.
  const [guidePending, setGuidePending] = useState(0);
  useEffect(() => {
    let live = true;
    fetch('/api/admin/guide-videos?status=PENDING', { cache: 'no-store' })
      .then((r) => (r.ok ? (r.json() as Promise<{ pending?: number }>) : null))
      .then((d) => { if (live && d) setGuidePending(typeof d.pending === 'number' ? d.pending : 0); })
      .catch(() => undefined);
    return () => { live = false; };
  }, [activeTab]);

  // Configuration for dashboard tabs
  const tabs = [
    // E5: game review first - the daily job of an admin in phase 1.
    { id: 'curation', name: t('adm.tabCuration'), icon: <FiCheckSquare /> },
    // Game tự làm: the five gates of each own game, saved through /api/admin/own-games/review.
    { id: 'ownGames', name: ownCopy.tab, icon: <FiClipboard /> },
    // E1: studio invites and the QA queue for games studios send.
    { id: 'studio', name: t('adm.tabStudio'), icon: <FiPackage /> },
    // Doc 33: games the nightly link check took off the shelves.
    { id: 'links', name: linkCopy.tab, icon: <LinkIcon /> },
    { id: 'feedback', name: feedbackCopy.adm_tab, icon: <FiMessageSquare /> },
    // Doc 159: guide videos players sent, on their own screen with the waiting count on the tab.
    { id: 'guides', name: guideVideosTitle(locale), icon: <FiVideo /> },
    { id: 'moments', name: t('moment.adm.tab'), icon: <FiFlag /> },
    { id: 'users', name: t('adm.tabUsers'), icon: <FiUsers /> },
    { id: 'reviews', name: t('adm.tabReviews'), icon: <FiFileText /> },
    { id: 'reports', name: t('adm.tabReports'), icon: <FiFlag /> },
    { id: 'stats', name: t('adm.tabStats'), icon: <FiBarChart2 /> },
    { id: 'growth', name: t('adm.tabGrowth'), icon: <FiShare2 /> },
    { id: 'security', name: t('adm.tabSecurity'), icon: <FiLock /> },
    { id: 'audit', name: t('adm.tabAudit'), icon: <FiList /> }
  ];

  // Loading state with skeleton animation
  if (isLoading) {
    return (
      <div className="bg-color_sec rounded-xl p-6 border border-border_detail">
        <div className="animate-pulse">
          <div className="h-8 bg-color_hover rounded-lg w-1/3 mb-6"></div>
          <div className="space-y-4">
            <div className="h-4 bg-color_hover rounded w-full"></div>
            <div className="h-4 bg-color_hover rounded w-3/4"></div>
            <div className="h-4 bg-color_hover rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tab navigation header */}
      <div className="bg-color_sec rounded-xl border border-border_detail overflow-hidden">
        <div className="flex overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex-1 whitespace-nowrap px-4 py-4 text-sm font-medium transition duration-200 ${
                activeTab === tab.id
                  ? 'bg-color_main text-color_text border-b-2 border-color_reverse_sec'
                  : 'text-color_text_sec hover:text-color_text hover:bg-color_hover'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <span className="text-lg">{tab.icon}</span>
                <span>{tab.name}</span>
                {tab.id === 'guides' && guidePending > 0 ? (
                  <span className="inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-semibold text-white">{guidePending}</span>
                ) : null}
              </div>
            </button>
          ))}
          {/* S4: the expert area has its own page (docs/nghiep-vu/17-tien-si-xac-nhan-game.md). */}
          <Link href="/admin/expert" className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap px-4 py-4 text-sm font-medium text-color_text_sec transition duration-200 hover:bg-color_hover hover:text-color_text"><span className="text-lg"><FiAward /></span><span>{t('xp.tab')}</span></Link>
          {/* S7: planet reports from the 9K map (docs/nghiep-vu/20-noi-con-lai-v5.md §2). */}
          <Link href="/admin/planets" className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap px-4 py-4 text-sm font-medium text-color_text_sec transition duration-200 hover:bg-color_hover hover:text-color_text"><span className="text-lg"><FiFlag /></span><span>{t('s7.admin.planetsTab')}</span></Link>
          {/* Doc 96: sharing and SEO of the articles. */}
          <Link href="/admin/share-seo" className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap px-4 py-4 text-sm font-medium text-color_text_sec transition duration-200 hover:bg-color_hover hover:text-color_text"><span className="text-lg"><FiShare2 /></span><span>{t('adm.tabShareSeo')}</span></Link>
          {/* Doc 36: sponsors that lend their name to a seasonal event (admin tool, Vietnamese). */}
          <Link href="/admin/sponsors" className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap px-4 py-4 text-sm font-medium text-color_text_sec transition duration-200 hover:bg-color_hover hover:text-color_text"><span className="text-lg"><FiHeart /></span><span>Nhà tài trợ</span></Link>
          <Link href="/admin/connector" className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap px-4 py-4 text-sm font-medium text-color_text_sec transition duration-200 hover:bg-color_hover hover:text-color_text"><span className="text-lg"><FiLink /></span><span>Connector Claude</span></Link>
          {/* Doc 143: offline mark drops and the kiosk screen (admin tool, Vietnamese). */}
          <Link href="/admin/marks" className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap px-4 py-4 text-sm font-medium text-color_text_sec transition duration-200 hover:bg-color_hover hover:text-color_text"><span className="text-lg"><FiAward /></span><span>Dấu ấn 9K</span></Link>
          {/* Doc 161: show or hide the planned item prices (admin tool, Vietnamese). */}
          <Link href="/admin/prices" className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap px-4 py-4 text-sm font-medium text-color_text_sec transition duration-200 hover:bg-color_hover hover:text-color_text"><span className="text-lg"><FiTag /></span><span>Báo giá</span></Link>
        </div>
      </div>

      {/* Tab content container */}
      <div className="bg-color_sec rounded-xl border border-border_detail">
        {/* Conditional rendering of tab content based on active tab */}
        {activeTab === 'links' && <LinkHealthPanel />}
        {activeTab === 'feedback' && <FeedbackPanel />}
        {activeTab === 'guides' && (
          <div className="p-4 sm:p-6">
            <GuideVideosAdmin />
          </div>
        )}
        {activeTab === 'moments' && <MomentReportsPanel />}
        {activeTab === 'users' && <UserManagement />}
        {activeTab === 'reviews' && <ReviewManagement />}
        {activeTab === 'reports' && <ReportManagement />}
        {activeTab === 'stats' && <SystemStats />}
        {activeTab === 'curation' && <CurationPanel />}
        {activeTab === 'ownGames' && <OwnGamesReviewPanel />}
        {activeTab === 'studio' && <StudioPanel />}
        {activeTab === 'growth' && <GrowthStats />}
        {activeTab === 'security' && <SecuritySettings />}
        {activeTab === 'audit' && <AuditLogs />}
      </div>
    </div>
  );
};

/** Inline so the shared react-icons chunk of other pages does not grow (npm run perf:budget). */
function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}
