'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { FiUsers, FiCheckCircle, FiFileText, FiStar, FiCalendar, FiUserPlus } from 'react-icons/fi';
import { FaBan, FaGamepad } from 'react-icons/fa';

/**
 * SystemStats interface - Represents platform statistics and metrics
 * Contains comprehensive data about user activity, reviews, and platform usage
 */
interface SystemStats {
  totalUsers: number;        // Total number of registered users
  totalReviews: number;      // Total number of reviews written
  totalGames: number;        // Total number of games with user status
  bannedUsers: number;       // Number of banned/suspended users
  activeUsers: number;       // Number of active (non-banned) users
  averageRating: number;     // Average rating across all reviews
  reviewsThisMonth: number;  // Number of reviews written this month
  usersThisMonth: number;    // Number of new users this month
}

/**
 * SystemStats component - Administrative system statistics dashboard
 * Displays comprehensive platform metrics and user activity statistics
 * Provides insights into platform usage, user engagement, and growth
 * Used for monitoring platform health and user activity trends
 * 
 * @returns JSX element representing the complete system statistics dashboard
 */
export const SystemStats: React.FC = () => {
  const { t } = useLanguage();

  // State management for statistics data
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch statistics on component mount
  useEffect(() => {
    fetchStats();
  }, []);

  /**
   * Fetches system statistics from the admin API
   * Retrieves comprehensive platform metrics and user activity data
   */
  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/getStats');
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Loading state with skeleton animation
  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-color_hover rounded-lg w-1/3 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-24 bg-color_hover rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error state when stats fail to load
  if (!stats) {
    return (
      <div className="p-6">
        <div className="text-center text-color_text_sec">
          {t('adm.statsFailed')}
        </div>
      </div>
    );
  }

  // Configuration for statistics cards
  const statCards = [
    {
      title: t('adm.totalUsers'),
      value: stats.totalUsers,
      icon: <FiUsers />,
      color: 'bg-blue-500',
      description: t('adm.registeredUsers')
    },
    {
      title: t('adm.activeUsers'),
      value: stats.activeUsers,
      icon: <FiCheckCircle />,
      color: 'bg-green-500',
      description: t('adm.nonBanned')
    },
    {
      title: t('adm.bannedUsers'),
      value: stats.bannedUsers,
      icon: <FaBan />,
      color: 'bg-red-500',
      description: t('adm.suspendedAccounts')
    },
    {
      title: t('adm.totalReviews'),
      value: stats.totalReviews,
      icon: <FiFileText />,
      color: 'bg-purple-500',
      description: t('adm.allReviewsLabel')
    },
    {
      title: t('adm.gamesTracked'),
      value: stats.totalGames,
      icon: <FaGamepad />,
      color: 'bg-orange-500',
      description: t('adm.gamesWithStatus')
    },
    {
      title: t('adm.averageRating'),
      value: stats.averageRating.toFixed(1),
      icon: <FiStar />,
      color: 'bg-yellow-500',
      description: t('adm.overallRating')
    },
    {
      title: t('adm.reviewsThisMonth'),
      value: stats.reviewsThisMonth,
      icon: <FiCalendar />,
      color: 'bg-indigo-500',
      description: t('adm.newReviews')
    },
    {
      title: t('adm.newUsersThisMonth'),
      value: stats.usersThisMonth,
      icon: <FiUserPlus />,
      color: 'bg-pink-500',
      description: t('adm.recentRegistrations')
    }
  ];

  return (
    <div className="p-6">
      {/* Header section */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-color_text mb-4">{t('adm.statsTitle')}</h2>
        <p className="text-color_text_sec">
          {t('adm.statsSubtitle')}
        </p>
      </div>

      {/* Statistics cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <div
            key={index}
            className="bg-color_main rounded-xl p-6 border border-border_detail hover:border-border_detail_sec transition duration-200"
          >
            <div className="flex items-center justify-between mb-4">
              {/* Card icon */}
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white ${card.color}`}>
                <span className="text-xl">{card.icon}</span>
              </div>
              {/* Card value and title */}
              <div className="text-right">
                <div className="text-2xl font-bold text-color_text">{card.value}</div>
                <div className="text-sm text-color_text_sec">{card.title}</div>
              </div>
            </div>
            <p className="text-xs text-color_text_sec">{card.description}</p>
          </div>
        ))}
      </div>

      {/* Additional insights section */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User activity insights */}
        <div className="bg-color_main rounded-xl p-6 border border-border_detail">
          <h3 className="text-lg font-semibold text-color_text mb-4">{t('adm.userActivity')}</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-color_text_sec">{t('adm.activeVsBanned')}</span>
              <span className="text-color_text font-medium">
                {t('adm.percentActive', { value: ((stats.activeUsers / stats.totalUsers) * 100).toFixed(1) })}
              </span>
            </div>
            {/* Progress bar showing active user percentage */}
            <div className="w-full bg-color_sec rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition duration-300"
                style={{ width: `${(stats.activeUsers / stats.totalUsers) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Review activity insights */}
        <div className="bg-color_main rounded-xl p-6 border border-border_detail">
          <h3 className="text-lg font-semibold text-color_text mb-4">{t('adm.reviewActivity')}</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-color_text_sec">{t('adm.reviewsPerUser')}</span>
              <span className="text-color_text font-medium">
                {(stats.totalReviews / stats.totalUsers).toFixed(1)} {t('adm.avgSuffix')}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-color_text_sec">{t('adm.monthlyGrowth')}</span>
              <span className="text-color_text font-medium">
                {t('adm.reviewsAdded', { count: stats.reviewsThisMonth })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}; 