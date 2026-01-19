/**
 * Backend Server - Unipile API Proxy
 *
 * This server acts as a secure proxy between the frontend and the Unipile API.
 * It keeps the API key secure on the server side, preventing exposure in the browser.
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 3001;

// Unipile API configuration
const UNIPILE_API_URL = process.env.UNIPILE_API_URL!;
const UNIPILE_API_KEY = process.env.UNIPILE_API_KEY!;

// Middleware
app.use(cors());
app.use(express.json());

/**
 * GET /api/accounts
 * Retrieves all connected accounts from Unipile
 */
app.get('/api/accounts', async (req, res) => {
  try {
    const response = await fetch(`${UNIPILE_API_URL}/api/v1/accounts`, {
      method: 'GET',
      headers: {
        'X-API-KEY': UNIPILE_API_KEY,
        'accept': 'application/json'
      }
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Error fetching accounts:', error);
    res.status(500).json({ error: 'Failed to fetch accounts' });
  }
});

/**
 * POST /api/auth/link
 * Generates a hosted authentication link for OAuth flow
 *
 * @body {string} provider - The provider to connect (GOOGLE, MICROSOFT, INSTAGRAM, LINKEDIN)
 * @returns {object} - Contains the hosted auth URL to redirect the user
 */
app.post('/api/auth/link', async (req, res) => {
  try {
    const { provider } = req.body;

    // Link expires in 1 hour
    const expiresOn = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    const response = await fetch(`${UNIPILE_API_URL}/api/v1/hosted/accounts/link`, {
      method: 'POST',
      headers: {
        'X-API-KEY': UNIPILE_API_KEY,
        'Content-Type': 'application/json',
        'accept': 'application/json'
      },
      body: JSON.stringify({
        type: 'create',
        api_url: UNIPILE_API_URL,
        expiresOn,
        providers: [provider],
        success_redirect_url: 'http://localhost:5173?connected=true',
        failure_redirect_url: 'http://localhost:5173?connected=false'
      })
    });

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Error creating auth link:', error);
    res.status(500).json({ error: 'Failed to create auth link' });
  }
});

/**
 * DELETE /api/accounts/:id
 * Disconnects and removes an account from Unipile
 *
 * @param {string} id - The account ID to delete
 */
app.delete('/api/accounts/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const response = await fetch(`${UNIPILE_API_URL}/api/v1/accounts/${id}`, {
      method: 'DELETE',
      headers: {
        'X-API-KEY': UNIPILE_API_KEY,
        'accept': 'application/json'
      }
    });

    if (response.ok) {
      res.json({ success: true });
    } else {
      const data = await response.json();
      res.status(response.status).json(data);
    }
  } catch (error) {
    console.error('Error deleting account:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
