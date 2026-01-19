/**
 * Connections Component
 *
 * Main page for managing connected accounts (Email & Social Media).
 * Implements OAuth flow via Unipile API for Gmail, Outlook, Instagram, and LinkedIn.
 */

import { useEffect, useState } from 'react';
import type { Account } from '../services/api';
import { api } from '../services/api';
import './Connections.css';

// ============================================================================
// Constants
// ============================================================================

/** Maximum number of social media accounts allowed per plan */
const SOCIAL_ACCOUNTS_LIMIT = 2;

/** Provider configuration mapping */
const PROVIDERS = {
  GMAIL: { name: 'Gmail', provider: 'GOOGLE', icon: 'G', type: 'email' },
  OUTLOOK: { name: 'Outlook', provider: 'MICROSOFT', icon: '📧', type: 'email' },
  INSTAGRAM: { name: 'Instagram', provider: 'INSTAGRAM', icon: '📷', type: 'social' },
  LINKEDIN: { name: 'LinkedIn', provider: 'LINKEDIN', icon: 'in', type: 'social' },
} as const;

// ============================================================================
// Component
// ============================================================================

export default function Connections() {
  // State
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState<string | null>(null);

  // ============================================================================
  // Data Fetching
  // ============================================================================

  /** Fetches all connected accounts from the API */
  const fetchAccounts = async () => {
    try {
      const data = await api.getAccounts();
      setAccounts(data.items || []);
    } catch (error) {
      console.error('Error fetching accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load accounts on mount and handle OAuth callback
  useEffect(() => {
    // Check if returning from OAuth flow
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('connected') === 'true') {
      // Clean URL after successful connection
      window.history.replaceState({}, '', window.location.pathname);
    }
    fetchAccounts();
  }, []);

  // ============================================================================
  // Event Handlers
  // ============================================================================

  /**
   * Initiates OAuth connection flow for a provider
   * @param providerKey - Key from PROVIDERS constant
   */
  const handleConnect = async (providerKey: keyof typeof PROVIDERS) => {
    const providerInfo = PROVIDERS[providerKey];
    setConnecting(providerKey);

    try {
      const data = await api.createAuthLink(providerInfo.provider);
      if (data.url) {
        // Redirect to Unipile hosted auth page
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Error creating auth link:', error);
      alert('Failed to initiate connection. Please try again.');
    } finally {
      setConnecting(null);
    }
  };

  /**
   * Disconnects an account after user confirmation
   * @param accountId - The account ID to disconnect
   */
  const handleDisconnect = async (accountId: string) => {
    if (!confirm('Are you sure you want to disconnect this account?')) {
      return;
    }

    try {
      await api.deleteAccount(accountId);
      setAccounts(accounts.filter((acc) => acc.id !== accountId));
    } catch (error) {
      console.error('Error disconnecting account:', error);
      alert('Failed to disconnect account. Please try again.');
    }
  };

  // ============================================================================
  // Computed Values
  // ============================================================================

  // Filter accounts by type (Unipile uses suffixes like GOOGLE_OAUTH, MICROSOFT_OAUTH)
  const emailAccounts = accounts.filter(
    (acc) => acc.type?.includes('GOOGLE') || acc.type?.includes('MICROSOFT') || acc.type === 'MAIL'
  );

  const socialAccounts = accounts.filter(
    (acc) => acc.type?.includes('INSTAGRAM') || acc.type?.includes('LINKEDIN')
  );

  // Check if social accounts limit is reached
  const isSocialLimitReached = socialAccounts.length >= SOCIAL_ACCOUNTS_LIMIT;

  // ============================================================================
  // Helper Functions
  // ============================================================================

  /** Returns display name for an account (email, username, or fallback) */
  const getAccountDisplay = (account: Account) => {
    return account.email || account.username || account.name || account.id;
  };

  /** Returns icon for an account based on its type */
  const getAccountIcon = (account: Account) => {
    if (account.type?.includes('GOOGLE')) return 'G';
    if (account.type?.includes('MICROSOFT')) return '📧';
    if (account.type?.includes('INSTAGRAM')) return '📷';
    if (account.type?.includes('LINKEDIN')) return 'in';
    return '•';
  };

  // ============================================================================
  // Render
  // ============================================================================

  if (loading) {
    return <div className="connections-loading">Loading...</div>;
  }

  return (
    <div className="connections">
      {/* Page Header */}
      <div className="connections-header">
        <h1>Connections</h1>
        <p>Manage and sync outreach and campaign tracking across accounts</p>
      </div>

      <h2 className="section-title">Outreach</h2>

      {/* Email Section */}
      <div className="connection-card">
        <div className="card-header">
          <span className="card-icon">✉️</span>
          <div className="card-info">
            <h3>Email</h3>
            <p>Connect your email address to send messages and manage replies</p>
          </div>
        </div>

        <div className="card-content">
          {/* Connected Email Accounts */}
          {emailAccounts.length > 0 && (
            <div className="connected-accounts">
              {emailAccounts.map((account) => (
                <div key={account.id} className="account-row">
                  <span className="account-icon">{getAccountIcon(account)}</span>
                  <span className="account-name">{getAccountDisplay(account)}</span>
                  <span className="connected-badge">Connected</span>
                  <button
                    className="disconnect-btn"
                    onClick={() => handleDisconnect(account.id)}
                    title="Disconnect"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Connect Email Buttons */}
          <div className="connect-buttons">
            <button
              className="connect-btn"
              onClick={() => handleConnect('GMAIL')}
              disabled={connecting === 'GMAIL'}
            >
              <span className="btn-icon">G</span>
              {connecting === 'GMAIL' ? 'Connecting...' : 'Connect Gmail Account'}
            </button>
            <button
              className="connect-btn"
              onClick={() => handleConnect('OUTLOOK')}
              disabled={connecting === 'OUTLOOK'}
            >
              <span className="btn-icon">📧</span>
              {connecting === 'OUTLOOK' ? 'Connecting...' : 'Connect Outlook Account'}
            </button>
          </div>
        </div>
      </div>

      {/* Social Media Section */}
      <div className="connection-card">
        <div className="card-header">
          <span className="card-icon">💬</span>
          <div className="card-info">
            <h3>Social Media Inbox</h3>
            <p>Connect your social media accounts to send direct messages and manage replies</p>
          </div>
        </div>

        <div className="card-content">
          {/* Plan Info */}
          <p className="plan-info">
            Your plan allows {SOCIAL_ACCOUNTS_LIMIT} accounts. {socialAccounts.length}/{SOCIAL_ACCOUNTS_LIMIT} accounts connected
          </p>

          {/* Connected Social Accounts */}
          {socialAccounts.length > 0 && (
            <div className="connected-accounts">
              {socialAccounts.map((account) => (
                <div key={account.id} className="account-row">
                  <span className="account-icon">{getAccountIcon(account)}</span>
                  <span className="account-name">@{getAccountDisplay(account)}</span>
                  <span className="connected-badge">Connected</span>
                  <button
                    className="disconnect-btn"
                    onClick={() => handleDisconnect(account.id)}
                    title="Disconnect"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Limit Reached Message or Connect Buttons */}
          {isSocialLimitReached ? (
            <div className="limit-reached">
              <span>You have reached the maximum number of social media accounts for your plan.</span>
              <button className="upgrade-btn" onClick={() => alert('Coming soon!')}>
                Upgrade your plan
              </button>
            </div>
          ) : (
            <div className="connect-buttons">
              <button
                className="connect-btn"
                onClick={() => handleConnect('INSTAGRAM')}
                disabled={connecting === 'INSTAGRAM'}
              >
                <span className="btn-icon">📷</span>
                {connecting === 'INSTAGRAM' ? 'Connecting...' : 'Connect Instagram Account'}
              </button>
              <button
                className="connect-btn"
                onClick={() => handleConnect('LINKEDIN')}
                disabled={connecting === 'LINKEDIN'}
              >
                <span className="btn-icon">in</span>
                {connecting === 'LINKEDIN' ? 'Connecting...' : 'Connect LinkedIn Account'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
