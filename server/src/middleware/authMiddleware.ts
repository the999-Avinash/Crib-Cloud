import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { createPublicKey } from 'node:crypto';

interface DecodedToken extends JwtPayload {
  'custom:role'?: string;
  token_use?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: string };
    }
  }
}

let cache: { issuer: string; keys: Map<string, ReturnType<typeof createPublicKey>>; expires: number } | undefined;
let pending: Promise<void> | undefined;

async function refreshKeys(issuer: string): Promise<void> {
  const response = await fetch(issuer + '/.well-known/jwks.json', { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('Unable to load signing keys');
  const body = await response.json() as { keys: Array<{ kid: string; kty: string; use?: string; alg?: string }> };
  const keys = new Map<string, ReturnType<typeof createPublicKey>>();
  for (const key of body.keys) {
    if (key.kty === 'RSA' && key.kid && (!key.use || key.use === 'sig') && (!key.alg || key.alg === 'RS256')) {
      keys.set(key.kid, createPublicKey({ key: key as unknown as import('node:crypto').JsonWebKey, format: 'jwk' }));
    }
  }
  cache = { issuer, keys, expires: Date.now() + 300000 };
}

async function signingKey(issuer: string, kid: string) {
  if (!cache || cache.issuer !== issuer || cache.expires <= Date.now()) {
    if (!pending) pending = refreshKeys(issuer).finally(() => { pending = undefined; });
    await pending;
  }
  return cache?.keys.get(kid);
}

export const authMiddleware = (allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const token = /^Bearer ([^\s]+)$/i.exec(req.headers.authorization ?? '')?.[1];
    if (!token) { res.status(401).json({ message: 'Unauthorized' }); return; }
    const issuer = process.env.COGNITO_ISSUER;
    const audience = process.env.COGNITO_CLIENT_ID;
    if (!issuer || !audience || !/^https:\/\/cognito-idp\.[a-z0-9-]+\.amazonaws\.com\/[a-zA-Z0-9_-]+$/.test(issuer)) {
      res.status(503).json({ message: 'Authentication unavailable' }); return;
    }
    try {
      const header = jwt.decode(token, { complete: true })?.header;
      if (header?.alg !== 'RS256' || !header.kid) throw new Error('Invalid signing header');
      const key = await signingKey(issuer, header.kid);
      if (!key) throw new Error('Unknown signing key');
      const decoded = jwt.verify(token, key, { algorithms: ['RS256'], issuer, audience }) as DecodedToken;
      if (decoded.token_use !== 'id' || typeof decoded.sub !== 'string' || !decoded.sub || typeof decoded.exp !== 'number') throw new Error('Invalid token claims');
      const role = decoded['custom:role'];
      if (typeof role !== 'string' || !allowedRoles.includes(role.toLowerCase())) {
        res.status(403).json({ message: 'Access Denied' }); return;
      }
      req.user = { id: decoded.sub, role: role.toLowerCase() };
    } catch {
      res.status(401).json({ message: 'Invalid token' }); return;
    }
    next();
  };
};
