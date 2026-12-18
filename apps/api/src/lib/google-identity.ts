import { OAuth2Client } from "google-auth-library";
import { InvalidGoogleTokenError } from "./errors";

export type GoogleProfile = {
  providerUserId: string;
  email: string;
  emailVerified: boolean;
  name?: string;
};

export interface GoogleIdentityVerifier {
  verify(idToken: string): Promise<GoogleProfile>;
}

export class GoogleIdTokenVerifier implements GoogleIdentityVerifier {
  private readonly client = new OAuth2Client();

  constructor(private readonly clientIds: string[]) {}

  async verify(idToken: string): Promise<GoogleProfile> {
    if (this.clientIds.length === 0) throw new InvalidGoogleTokenError();
    try {
      const ticket = await this.client.verifyIdToken({ idToken, audience: this.clientIds });
      const payload = ticket.getPayload();
      if (!payload?.sub || !payload.email) throw new InvalidGoogleTokenError();
      return {
        providerUserId: payload.sub,
        email: payload.email,
        emailVerified: payload.email_verified === true,
        name: payload.name,
      };
    } catch {
      throw new InvalidGoogleTokenError();
    }
  }
}
