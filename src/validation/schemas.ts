import {z} from "zod";

export const authRegisterSchema = z.object({
    email: z.email("Неверный формат email")
        .trim()
        .toLowerCase()
        .max(50, "Email не может быть длиннее 50 символов")
        .min(1, "Email обязателен"),
    password: z.string()
        .min(8, "Пароль должен содержать минимум 8 символов")
        .max(50, "Пароль не может быть длиннее 50 символов")
        .regex(/[A-Z]/, "Пароль должен содержать хотя бы одну заглавную букву")
        .regex(/[0-9]/, "Пароль должен содержать хотя бы одну цифру")
})

export const authLoginSchema = z.object({
    email: z.email("Неверный формат email")
        .trim()
        .toLowerCase()
        .min(1, "Email обязателен"),
    password: z.string()
        .min(1, "Пароль обязателен"),
})

export const productCreateSchema = z.object({
    name: z.string().trim().min(1, "Имя продукта обязательно").max(100),
    description: z.string().max(3000).nullable().optional(),
    price: z.coerce.number().nonnegative("Цена не может быть отрицательной"),
    category: z.string().max(100).nullable().optional(),
    image_url: z.url().max(2000).nullish(),
    origin: z.string().max(100).nullable().optional(),
    scoville: z.coerce.number().int().nonnegative("Уровень остроты не может быть отрицательным").nullable().optional()
})

export const cartSchema = z.object({
    id: z.string().uuid("Продукт не найден"),
    quantity: z.number().int().min(1).max(100)
})

export const updateCartSchema = z.object({
    items: z.array(cartSchema).default([])
})

export const orderCreateSchema = z.object({
    products: z.array(cartSchema).min(1, "Должен быть хотя бы один продукт"),
    total: z.number().min(0, "Сумма не может быть отрицательной"),
    full_name: z.string().min(2, "Имя должно содержать минимум 2 символа").max(50, "Имя слишком длинное"),
    phone_number: z.string().regex(/^\+?[0-9]{10,15}$/, "Неверный формат телефона"),
    city: z.string().min(2, "Название города должно содержать минимум 2 символа").max(50, "Название города длинное"),
    shipping_address: z.string().min(5, "Адрес должен содержать минимум 5 символов").max(500, "Адрес слишком длинный"),
    payment_method: z.enum(['Debit Card', 'Digital Wallet', 'Cash On Delivery'], {
        message: 'Неверный метод оплаты'
    }).default('Debit Card')
})