import express from "express";
import {requireAuth} from "../middleware/guard.js";
import {tryParse} from "../lib/parse.js";
import {updateCartSchema} from "../validation/schemas.js";
import {getSupabase} from "../lib/supabase.js";

export const cartRoute = express.Router();

cartRoute.put("/", requireAuth, async (req, res, next) => {
    try {
        const parsed = tryParse(updateCartSchema, req.body);
        if (!parsed.ok) {
            return res.status(400).json(parsed.payload);
        }

        const userId = req.user?.sub;
        const body = parsed.value;
        const sb = getSupabase()
        const {data, error} = await sb
            .from('carts')
            .upsert(
                {
                    user_id: userId,
                    items: body.items,
                    updated_at: new Date()
                },
                {onConflict: 'user_id'}
            )
            .select()
            .single();

        if (error) {
            return next(error);
        }

        res.status(200).json({
            cart: data,
            message: "Корзина обновлена успешно",
        })
    } catch (err) {
        next(err)
    }
})