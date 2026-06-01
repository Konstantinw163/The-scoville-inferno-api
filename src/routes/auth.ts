import express from "express";
import bcrypt from 'bcrypt';
import {authLoginSchema, authRegisterSchema} from "../validation/schemas.js";
import {tryParse} from "../lib/parse.js";
import {getSupabase} from "../lib/supabase.js";
import {signAccessToken} from "../lib/jwt.js";
import {requireAuth} from "../middleware/guard.js";

export const authRoutes = express.Router();

const BCRYPT_ROUNDS = 10;

authRoutes.post("/register", async (req, res, next) => {
    try {
        const parsed = tryParse(authRegisterSchema, req.body)
        if (!parsed.ok) {
            return res.status(400).json(parsed.payload);
        }
        const {email, password} = parsed.value;
        const normalizedEmail = email.toLowerCase();
        const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
        const role = 'user';

        const sb = getSupabase();
        const {data, error} = await sb
            .from('users')
            .insert({email: normalizedEmail, password_hash: passwordHash, role})
            .select('id, email, role, created_at')
            .single();

        if (error) {
            if (error.code === '23505') {
                return res.status(400).json({message: "Email уже существует"});
            }
            return next(error);
        }

        const token = signAccessToken({sub: data.id, email: data.email, role: data.role});
        res.status(201).json({
            token,
            user: {
                id: data.id,
                email: data.email,
                role: data.role,
                createdAt: data.created_at
            }
        })
    } catch (err) {
        next(err)
    }
})

authRoutes.post("/login", async (req, res, next) => {
    try {
        const parsed = tryParse(authLoginSchema, req.body)
        if (!parsed.ok) {
            return res.status(400).json(parsed.payload);
        }
        const {email, password} = parsed.value;
        const normalizedEmail = email.toLowerCase();

        const sb = getSupabase();
        const {data, error} = await sb
            .from('users')
            .select('id, email, password_hash, role, created_at')
            .eq('email', normalizedEmail)
            .maybeSingle();

        if (error) {
            return next(error);
        }

        if (!data) {
            return res.status(401).json({message: "Неверный email или пароль"});
        }

        const ok = await bcrypt.compare(password, data.password_hash);
        if (!ok) {
            return res.status(401).json({message: "Неверный email или пароль"});
        }

        const token = signAccessToken({sub: data.id, email: data.email, role: data.role})
        res.status(200).json({
            token,
            user: {
                id: data.id,
                email: data.email,
                role: data.role,
                createdAt: data.created_at
            }
        })
    } catch (err) {
        next(err)
    }
})

authRoutes.get("/me", requireAuth, async (req, res, next) => {
    try {
        const user = req.user;
        const sb = getSupabase();

        const {data, error} = await sb
        .from('users')
            .select('id, email, role, created_at')
            .eq('id', user!.sub)
            .maybeSingle();

        if (error) {
            return next(error);
        }

        if (!data) {
            return res.status(401).json({message: "Пользователь не найден"});
        }

        res.status(200).json({
            user: {
                id: data.id,
                email: data.email,
                role: data.role,
                createdAt: data.created_at
            }
        })

    } catch (err) {
        next(err)
    }
})

authRoutes.post("/logout", requireAuth, async (req, res, next) => {
    try {
        const user = req.user;
        const sb = getSupabase();

        await sb
            .from('users')
            .update({token: null})
            .eq('id', user!.sub)

        res.status(200).json({ message: "Вы успешно вышли из системы" });
    } catch (err) {
        next(err)
    }
})