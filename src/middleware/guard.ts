import {NextFunction, RequestHandler, type Request, type Response} from "express";
import {verifyAccessToken} from "../lib/jwt.js";
import {AuthRole} from "../types/auth.js";

function bearerToken(req: Request): string | undefined {
    const h = req.headers.authorization;
    if (!h?.startsWith("Bearer ")) return undefined;
    const t = h.slice(7).trim();
    return t || undefined;
}

export const requireAuth: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
    const token = bearerToken(req);
    if (!token) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    try {
        const p = verifyAccessToken(token);
        req.user = { sub: p.sub, email: p.email, role: p.role };
        next();
    } catch {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}

export const requireRole = (...allowed: AuthRole[]): RequestHandler => {
    return (req: Request, res: Response, next: NextFunction) => {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        if (!allowed.includes(user.role)) {
            return res.status(403).json({ message: 'Forbidden' });
        }
        next();
    }
}