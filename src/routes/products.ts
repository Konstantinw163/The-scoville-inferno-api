import express from "express";
import {getSupabase} from "../lib/supabase.js";
import {requireAuth, requireRole} from "../middleware/guard.js";
import {tryParse} from "../lib/parse.js";
import {productCreateSchema} from "../validation/schemas.js";

export const productsRoutes = express.Router();

productsRoutes.get("/", async (req, res, next) => {
    try {
        const sb = getSupabase()
        const {data, error} = await sb
            .from('products')
            .select('*')
            .order('created_at', {ascending: false});

        if (error) {
            return next(error);
        }
        res.status(200).json({
            data: data ?? [],
            message: 'Продукты загружены успешно'
        })
    } catch (err) {
        next(err)
    }
})

productsRoutes.get("/:id", async (req, res, next) => {
    try {
        const {id} = req.params;
        const sb = getSupabase()
        const {data, error} = await sb
            .from('products')
            .select('*')
            .eq('id', id)
            .maybeSingle();

        if (error) {
            if (error.code === '22P02') {
                return res.status(404).json({message: "Продукт не найден"});
            }
            return next(error);
        }

        if (!data) {
            return res.status(404).json({message: "Продукт не найден"});
        }

        res.status(200).json({
            data,
            message: 'Продукт загружен успешно'
        })
    } catch (err) {
        next(err)
    }
})

productsRoutes.post("/", requireAuth, requireRole('admin'), async (req, res, next) => {
    try {
        const parsed = tryParse(productCreateSchema, req.body);
        if (!parsed.ok) {
            return res.status(400).json(parsed.payload);
        }

        const body = parsed.value;
        const insert = {
            name: body.name,
            description: body.description ?? null,
            price: body.price,
            category: body.category ?? null,
            image_url: body.image_url ?? null,
            origin: body.origin ?? null,
            scoville: body.scoville ?? null,
        }
        const sb = getSupabase()
        const {data, error} = await sb
            .from('products')
            .insert(insert)
            .select('*')
            .single();

        if (error) {
            return next(error);
        }

        res.status(201).json({
            data,
            message: "Продукт создан",
        })
    } catch (err) {
        next(err)
    }
})