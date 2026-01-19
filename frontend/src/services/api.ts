/**
 * API Service - Frontend communication with backend
 *
 * This service handles all API calls to our backend server,
 * which proxies requests to the Unipile API.
 */

const API_BASE_URL = 'http://localhost:3001/api';

// ============================================================================
// Types
// ============================================================================

/** Represents a connected account from Unipile */
export interface Account {
  id: string;
  type: string;
  name?: string;
  email?: string;
  username?: string;
  provider: string;
}

/** Response from GET /accounts endpoint */
export interface AccountsResponse {
  object: string;
  items: Account[];
}

/** Response from POST /auth/link endpoint */
export interface AuthLinkResponse {
  object: string;
  url: string;
}

// ============================================================================
// API Methods
// ============================================================================

export const api = {
  /**
   * Fetches all connected accounts
   * @returns List of connected accounts (email + social media)
   */
  async getAccounts(): Promise<AccountsResponse> {
    const response = await fetch(`${API_BASE_URL}/accounts`);
    if (!response.ok) {
      throw new Error('Failed to fetch accounts');
    }
    return response.json();
  },

  /**
   * Generates an OAuth authentication link for a provider
   * @param provider - Provider name (GOOGLE, MICROSOFT, INSTAGRAM, LINKEDIN)
   * @returns Object containing the redirect URL for OAuth flow
   */
  async createAuthLink(provider: string): Promise<AuthLinkResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/link`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ provider }),
    });
    if (!response.ok) {
      throw new Error('Failed to create auth link');
    }
    return response.json();
  },

  /**
   * Disconnects and removes an account
   * @param id - The account ID to delete
   */
  async deleteAccount(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/accounts/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to delete account');
    }
  },
};
