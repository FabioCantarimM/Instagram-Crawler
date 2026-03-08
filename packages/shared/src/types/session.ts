export interface InstagramSession {
  cookies: string;
  csrfToken: string;
  fbDtsg: string;
  lsd: string;
  wwwClaim: string;
  webSessionId: string;
  bodyParams: Record<string, unknown>;
}
