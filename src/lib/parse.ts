import {z, ZodError, ZodType} from "zod";

export function zodErrorPayload(err: ZodError) {
    return {
        message: "Ошибка валидации",
        issues: z.treeifyError(err)
    }
}

export function tryParse<T>(schema: ZodType<T>, data: unknown): { ok: true; value: T } | {
    ok: false;
    payload: ReturnType<typeof zodErrorPayload>
} {
    const r = schema.safeParse(data);
    if (!r.success) return {ok: false, payload: zodErrorPayload(r.error)};
    return {ok: true, value: r.data}
}