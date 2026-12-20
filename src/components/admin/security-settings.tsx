'use client';

import { useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { Notification } from '@/src/components/notification';
import { useToast } from '@/src/components/use-toast';
import { FiShield, FiCheckCircle, FiKey, FiTrash2, FiAlertTriangle, FiBarChart2, FiRefreshCw, FiLock } from 'react-icons/fi';
import { FaBan } from 'react-icons/fa';

/**
 * SecuritySettings component - Administrative security management interface
 * Provides comprehensive security monitoring, testing, and management capabilities
 * Includes security feature status, automated security tests, and recommendations
 * Used for maintaining platform security and monitoring protection mechanisms
 * 
 * @returns JSX element representing the complete security settings interface
 */
export const SecuritySettings: React.FC = () => {
  const { t } = useLanguage();

  // State management for security test operations
  const [isLoading, setIsLoading] = useState(false);
  const { toast, showError, showSuccess, clear } = useToast();

  // Configuration for active security features
  const securityFeatures = [
    {
      title: t('adm.f1Title'),
      description: t('adm.f1Desc'),
      status: t('adm.featureStatus'),
      statusColor: 'text-color_success',
      icon: <FiShield />
    },
    {
      title: t('adm.f2Title'),
      description: t('adm.f2Desc'),
      status: t('adm.featureStatus'),
      statusColor: 'text-color_success',
      icon: <FiCheckCircle />
    },
    {
      title: t('adm.f3Title'),
      description: t('adm.f3Desc'),
      status: t('adm.featureStatus'),
      statusColor: 'text-color_success',
      icon: <FiKey />
    },
    {
      title: t('adm.f4Title'),
      description: t('adm.f4Desc'),
      status: t('adm.featureStatus'),
      statusColor: 'text-color_success',
      icon: <FaBan />
    },
    {
      title: t('adm.f5Title'),
      description: t('adm.f5Desc'),
      status: t('adm.featureStatus'),
      statusColor: 'text-color_success',
      icon: <FiTrash2 />
    },
    {
      title: t('adm.f6Title'),
      description: t('adm.f6Desc'),
      status: t('adm.featureStatus'),
      statusColor: 'text-color_success',
      icon: <FiKey />
    }
  ];

  // Configuration for security test cases
  const securityTests = [
    {
      name: t('adm.t1Name'),
      description: t('adm.t1Desc'),
      testCode: '<script>alert("XSS")</script>',
      expected: t('adm.t1Expected')
    },
    {
      name: t('adm.t2Name'),
      description: t('adm.t2Desc'),
      testCode: '<a href="javascript:alert(\'XSS\')">Click</a>',
      expected: t('adm.t2Expected')
    },
    {
      name: t('adm.t3Name'),
      description: t('adm.t3Desc'),
      testCode: '<img src="x" onerror="alert(\'XSS\')" />',
      expected: t('adm.t3Expected')
    },
    {
      name: t('adm.t4Name'),
      description: t('adm.t4Desc'),
      testCode: '<iframe src="http://malicious.com"></iframe>',
      expected: t('adm.t4Expected')
    }
  ];

  /**
   * Runs a security test against the platform's sanitization system
   * Sends test content to the security API and displays results
   * 
   * @param testCode - The malicious code to test against sanitization
   */
  const runSecurityTest = async (testCode: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/security-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: testCode })
      });

      const result = await response.json();
      
      if (result.success) {
        showSuccess(t('adm.testPassed', { content: result.sanitizedContent }));
      } else {
        showError(t('adm.testFailed', { error: result.error }));
      }
    } catch (error) {
      console.error('Error running security test:', error);
      showError(t('adm.testError'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6">
      {/* Header section */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-color_text mb-4">{t('adm.securityTitle')}</h2>
        <p className="text-color_text_sec">
          {t('adm.securitySubtitle')}
        </p>
      </div>

      {/* Security features overview */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-color_text mb-4">{t('adm.activeFeatures')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {securityFeatures.map((feature, index) => (
            <div
              key={index}
              className="bg-color_main rounded-lg p-4 border border-border_detail"
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{feature.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-color_text">{feature.title}</h4>
                    <span className={`text-sm font-medium ${feature.statusColor}`}>
                      {feature.status}
                    </span>
                  </div>
                  <p className="text-sm text-color_text_sec">{feature.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security testing section */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-color_text mb-4">{t('adm.securityTests')}</h3>
        <div className="space-y-4">
          {securityTests.map((test, index) => (
            <div
              key={index}
              className="bg-color_main rounded-lg p-4 border border-border_detail"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-color_text mb-1">{test.name}</h4>
                  <p className="text-sm text-color_text_sec mb-2">{test.description}</p>
                  {/* Test code display */}
                  <div className="bg-color_sec rounded p-2 mb-3">
                    <code className="text-xs text-color_text_sec">{test.testCode}</code>
                  </div>
                  <p className="text-xs text-color_text_sec">
                    {t('adm.expected')} <span className="font-medium text-color_success">{test.expected}</span>
                  </p>
                </div>
                {/* Test execution button */}
                <button
                  onClick={() => runSecurityTest(test.testCode)}
                  disabled={isLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {isLoading ? t('adm.testing') : t('adm.runTest')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security recommendations section */}
      <div>
        <h3 className="text-lg font-semibold text-color_text mb-4">{t('adm.recommendations')}</h3>
        <div className="bg-color_main rounded-lg p-4 border border-border_detail">
          <div className="space-y-3">
            {/* Regular security audits recommendation */}
            <div className="flex items-start gap-3">
              <span className="text-yellow-700 text-lg"><FiAlertTriangle /></span>
              <div>
                <h4 className="font-medium text-color_text">{t('adm.r1Title')}</h4>
                <p className="text-sm text-color_text_sec">
                  {t('adm.r1Desc')}
                </p>
              </div>
            </div>
            
            {/* User activity monitoring recommendation */}
            <div className="flex items-start gap-3">
              <span className="text-blue-500 text-lg"><FiBarChart2 /></span>
              <div>
                <h4 className="font-medium text-color_text">{t('adm.r2Title')}</h4>
                <p className="text-sm text-color_text_sec">
                  {t('adm.r2Desc')}
                </p>
              </div>
            </div>
            
            {/* Dependency updates recommendation */}
            <div className="flex items-start gap-3">
              <span className="text-color_success text-lg"><FiRefreshCw /></span>
              <div>
                <h4 className="font-medium text-color_text">{t('adm.r3Title')}</h4>
                <p className="text-sm text-color_text_sec">
                  {t('adm.r3Desc')}
                </p>
              </div>
            </div>
            
            {/* Backup strategy recommendation */}
            <div className="flex items-start gap-3">
              <span className="text-purple-500 text-lg"><FiLock /></span>
              <div>
                <h4 className="font-medium text-color_text">{t('adm.r4Title')}</h4>
                <p className="text-sm text-color_text_sec">
                  {t('adm.r4Desc')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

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