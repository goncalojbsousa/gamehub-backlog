'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import {
  enUS, vi as dfVi, zhCN as dfZh, es as dfEs, hi as dfHi, ar as dfAr,
  fr as dfFr, ptBR as dfPt, ru as dfRu, ja as dfJa, ko as dfKo, it as dfIt,
} from 'date-fns/locale';
import { useLanguage } from '@/src/context/languageContext';
import { apiErrorMessage } from '@/src/constants/errorCodes';
import { Notification } from '@/src/components/notification';
import { useToast } from '@/src/components/use-toast';

/** Maps an app locale onto the matching date-fns locale for relative timestamps. */
const DATE_FNS_LOCALES = {
  vi: dfVi, en: enUS, zh: dfZh, es: dfEs, hi: dfHi, ar: dfAr,
  fr: dfFr, pt: dfPt, ru: dfRu, ja: dfJa, ko: dfKo, it: dfIt,
} as const;

/**
 * User interface - Represents user data for management
 * Contains all user information needed for administrative operations
 */
interface User {
  id: string;                    // Unique user identifier
  name: string;                  // User's display name
  email: string;                 // User's email address
  username: string;              // User's username
  image: string | null;          // User's profile image URL
  role: 'USER' | 'ADMIN';        // User's role in the system
  isBanned: boolean;             // Whether the user is banned
  createdAt: string;             // Account creation timestamp
  _count: {                      // User activity counts
    reviews: number;             // Number of reviews written
    gameStatus: number;          // Number of games with status
  };
}

/**
 * UserManagement component - Administrative user management interface
 * Provides comprehensive user management functionality for administrators
 * Includes user listing, filtering, searching, and ban/unban operations
 * 
 * @returns JSX element representing the complete user management interface
 */
export const UserManagement: React.FC = () => {
  const { t, locale } = useLanguage();
  const { toast, showError, clear } = useToast();

  // State management for user data and UI
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<'ALL' | 'USER' | 'ADMIN'>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ACTIVE' | 'BANNED'>('ALL');
  
  // State management for ban modal
  const [showBanModal, setShowBanModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [banReason, setBanReason] = useState('');
  const [isBanning, setIsBanning] = useState(false);

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  /**
   * Fetches all users from the admin API
   * Retrieves user data including activity counts and ban status
   */
  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/getUsers');
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handles the ban user operation
   * Sends ban request to API and updates user list on success
   */
  const handleBanUser = async () => {
    if (!selectedUser || !banReason.trim()) return;

    setIsBanning(true);
    try {
      const response = await fetch('/api/user/banUser', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: selectedUser.id,
          reason: banReason.trim()
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setShowBanModal(false);
        setSelectedUser(null);
        setBanReason('');
        fetchUsers(); // Refresh the list
      } else {
        showError(apiErrorMessage(result, t, 'adm.banError'));
      }
    } catch (error) {
      console.error('Error banning user:', error);
      showError(t('adm.banError'));
    } finally {
      setIsBanning(false);
    }
  };

  /**
   * Handles the unban user operation
   * Sends unban request to API and updates user list on success
   * 
   * @param userId - The ID of the user to unban
   */
  const handleUnbanUser = async (userId: string) => {
    try {
      const response = await fetch('/api/user/unbanUser', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId })
      });

      const result = await response.json();
      
      if (result.success) {
        fetchUsers(); // Refresh the list
      } else {
        showError(apiErrorMessage(result, t, 'adm.unbanError'));
      }
    } catch (error) {
      console.error('Error unbanning user:', error);
      showError(t('adm.unbanError'));
    }
  };

  // Filter users based on search term, role, and status
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.username.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = filterRole === 'ALL' || user.role === filterRole;
    
    const matchesStatus = filterStatus === 'ALL' || 
                         (filterStatus === 'ACTIVE' && !user.isBanned) ||
                         (filterStatus === 'BANNED' && user.isBanned);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Loading state
  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-color_hover rounded-lg w-1/3"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-color_hover rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header and filters section */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-color_text mb-4">{t('adm.tabUsers')}</h2>
        
        {/* Search and filter controls */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <input
            type="text"
            placeholder={t('adm.searchUsers')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 border border-border_detail rounded-lg bg-color_main text-color_text placeholder-color_text_sec"
          />
          
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value as any)}
            className="px-4 py-2 border border-border_detail rounded-lg bg-color_main text-color_text"
          >
            <option value="ALL">{t('adm.allRoles')}</option>
            <option value="USER">{t('adm.roleUsers')}</option>
            <option value="ADMIN">{t('adm.roleAdmins')}</option>
          </select>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-4 py-2 border border-border_detail rounded-lg bg-color_main text-color_text"
          >
            <option value="ALL">{t('adm.allStatus')}</option>
            <option value="ACTIVE">{t('adm.statusActive')}</option>
            <option value="BANNED">{t('adm.statusBanned')}</option>
          </select>
          
          <div className="text-sm text-color_text_sec flex items-center justify-center">
            {t('adm.usersFound', { count: filteredUsers.length })}
          </div>
        </div>
      </div>

      {/* Users list */}
      <div className="space-y-4">
        {filteredUsers.map((user) => (
          <div
            key={user.id}
            className={`p-4 rounded-lg border transition-all duration-200 ${
              user.isBanned
                ? 'bg-red-50 border-red-200'
                : 'bg-color_main border-border_detail hover:border-border_detail_sec'
            }`}
          >
            <div className="flex items-center justify-between">
              {/* User information */}
              <div className="flex items-center gap-4">
                <Image
                  src={user.image || '/placeholder-user.webp'}
                  alt={user.name}
                  width={48}
                  height={48}
                  className="rounded-full"
                />
                
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-color_text">{user.name}</h3>
                    {user.role === 'ADMIN' && (
                      <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                        {t('adm.adminBadge')}
                      </span>
                    )}
                    {user.isBanned && (
                      <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">
                        {t('adm.bannedBadge')}
                      </span>
                    )}
                  </div>
                  
                  <p className="text-sm text-color_text_sec">{user.email}</p>
                  <p className="text-xs text-color_text_sec">
                    @{user.username} • {t('adm.joined', {
                      when: formatDistanceToNow(new Date(user.createdAt), {
                        addSuffix: true,
                        locale: DATE_FNS_LOCALES[locale]
                      })
                    })}
                  </p>
                  
                  {/* User activity counts */}
                  <div className="flex items-center gap-4 mt-2 text-xs text-color_text_sec">
                    <span>{t('adm.reviewsCount', { count: user._count.reviews })}</span>
                    <span>{t('adm.gamesCount', { count: user._count.gameStatus })}</span>
                  </div>
                </div>
              </div>
              
              {/* Action buttons */}
              <div className="flex items-center gap-2">
                {!user.isBanned ? (
                  <button
                    onClick={() => {
                      setSelectedUser(user);
                      setShowBanModal(true);
                    }}
                    className="px-3 py-1 text-xs bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    {t('adm.banUser')}
                  </button>
                ) : (
                  <button
                    onClick={() => handleUnbanUser(user.id)}
                    className="px-3 py-1 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    {t('adm.unbanUser')}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Ban confirmation modal */}
      {showBanModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-color_sec rounded-xl p-6 max-w-md w-full border border-border_detail shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-color_text text-lg">{t('adm.banTitle')}</h3>
                <p className="text-color_text_sec text-sm">
                  {t('adm.banWillBan', { name: selectedUser.name })}
                </p>
              </div>
            </div>
            
            {/* Ban reason input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-color_text mb-2">
                {t('adm.banReasonLabel')}
              </label>
              <textarea
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                placeholder={t('adm.banReasonPlaceholder')}
                className="w-full px-3 py-2 border border-border_detail rounded-lg bg-color_main text-color_text placeholder-color_text_sec resize-none"
                rows={3}
              />
            </div>
            
            {/* Modal action buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowBanModal(false);
                  setSelectedUser(null);
                  setBanReason('');
                }}
                className="flex-1 px-4 py-2 border border-border_detail text-color_text rounded-lg hover:bg-color_hover transition-all duration-200"
              >
                {t('cancel')}
              </button>
              <button
                onClick={handleBanUser}
                disabled={!banReason.trim() || isBanning}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isBanning ? t('adm.banning') : t('adm.banUser')}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <Notification
          message={toast.message}
          type={toast.type}
          position="bottom-right"
          onClose={clear}
        />
      )}
    </div>
  );
}; 