import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string()
        .min(1, 'メールアドレスを入力してください。')
        .pipe(z.string().email('メールアドレスの形式が正しくありません。')),
    password: z.string()
        .min(1, 'パスワードを入力してください。')
});

export type LoginFormData = z.infer<typeof loginSchema>;
