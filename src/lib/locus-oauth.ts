// Locus API integration using OAuth Client Credentials
// This uses the OAuth 2.0 Client Credentials flow to get access tokens

export interface OAuthToken {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope?: string;
}

export class LocusOAuth {
  private clientId: string;
  private clientSecret: string;
  private tokenEndpoint: string;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor(clientId?: string, clientSecret?: string) {
    this.clientId = clientId || process.env.LOCUS_CLIENT_ID || '';
    this.clientSecret = clientSecret || process.env.LOCUS_CLIENT_SECRET || '';
    // Try different possible token endpoints
    this.tokenEndpoint = process.env.LOCUS_TOKEN_ENDPOINT || 
      'https://api.paywithlocus.com/api/oauth/token';
  }

  // Get an access token using OAuth Client Credentials flow
  async getAccessToken(): Promise<string> {
    // Check if we have a valid cached token
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    if (!this.clientId || !this.clientSecret) {
      throw new Error('LOCUS_CLIENT_ID and LOCUS_CLIENT_SECRET must be set in .env');
    }

    // Try different token endpoints
    const endpoints = [
      'https://api.paywithlocus.com/api/oauth/token',
      'https://api.paywithlocus.com/oauth/token',
      'https://api.paywithlocus.com/api/v1/oauth/token',
      'https://mcp.paywithlocus.com/oauth/token',
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json',
          },
          body: new URLSearchParams({
            grant_type: 'client_credentials',
            client_id: this.clientId,
            client_secret: this.clientSecret,
          }),
        });

        if (response.ok) {
          const data: OAuthToken = await response.json();
          this.accessToken = data.access_token;
          // Set expiry to 5 minutes before actual expiry for safety
          this.tokenExpiry = Date.now() + (data.expires_in - 300) * 1000;
          return this.accessToken;
        }
      } catch (error) {
        // Try next endpoint
        continue;
      }
    }

    throw new Error('Failed to obtain OAuth access token from any endpoint');
  }

  // Make an authenticated API request
  async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    const token = await this.getAccessToken();
    const url = endpoint.startsWith('http') 
      ? endpoint 
      : `https://api.paywithlocus.com/api${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    });

    const responseText = await response.text();

    if (!response.ok) {
      let errorMessage = `Locus API error (${response.status}): ${response.statusText}`;
      try {
        const errorData = JSON.parse(responseText);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch {
        errorMessage += ` - ${responseText.substring(0, 100)}`;
      }
      throw new Error(errorMessage);
    }

    try {
      return JSON.parse(responseText);
    } catch {
      return { raw: responseText };
    }
  }

  // Check if OAuth is configured
  isConfigured(): boolean {
    return !!this.clientId && !!this.clientSecret;
  }
}

// Export singleton instance
export const locusOAuth = new LocusOAuth();

