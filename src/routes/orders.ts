import express from "express";
import {requireAuth} from "../middleware/guard.js";
import {tryParse} from "../lib/parse.js";
import {orderCreateSchema} from "../validation/schemas.js";
import {getSupabase} from "../lib/supabase.js";

export const ordersRoute = express.Router();

ordersRoute.get("/", requireAuth, async (req, res, next) => {
    try {
        const userId = req.user?.sub;
        const sb = getSupabase()
        const {data, error} = await sb
            .from('orders')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', {ascending: false});

        if (error) {
            return next(error);
        }
        res.status(200).json({
            orders: data ?? [],
            message: 'Заказы загружены успешно'
        })
    } catch (err) {
        next(err)
    }
})

ordersRoute.post("/", requireAuth, async (req, res, next) => {
    try {
        const parsed = tryParse(orderCreateSchema, req.body);
        if (!parsed.ok) {
            return res.status(400).json(parsed.payload);
        }

        const userId = req.user?.sub;
        const body = parsed.value;
        const insert = {
            user_id: userId,
            products: body.products,
            total: body.total,
            full_name: body.full_name,
            phone_number: body.phone_number,
            city: body.city,
            shipping_address: body.shipping_address,
            payment_method: body.payment_method,
        }
        const sb = getSupabase()
        const {data, error} = await sb
            .from('orders')
            .insert(insert)
            .select()
            .single();

        if (error) {
            return next(error);
        }

        await sb
            .from('carts')
            .upsert(
                {user_id: userId, items: [], updated_at: new Date()},
                {onConflict: 'user_id'}
            );

        res.status(201).json({
            order: data,
            message: "Заказ успешно создан",
        })
    } catch (err) {
        next(err);
    }
})