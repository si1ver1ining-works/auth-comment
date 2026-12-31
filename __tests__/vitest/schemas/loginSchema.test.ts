import { loginSchema } from '@/schemas/loginSchema';

const defaultLoginData = {
    email: 'test@example.com',
    password: 'secure-password'
};

const createLoginData = (overrides?: Partial<typeof defaultLoginData>) => {
    return { ...defaultLoginData, ...overrides };
};

const validateLoginData = (overrides?: Partial<typeof defaultLoginData>) => {
    return loginSchema.safeParse(createLoginData(overrides));
};

const expectErrorMessages = (result: ReturnType<typeof loginSchema.safeParse>, expectedMessages: string[]) => {
    expect(result.success).toBe(false);
    const messages = result.error?.issues.map(issue => issue.message);
    for (const msg of expectedMessages) {
        expect(messages).toContain(msg);
    }
};

describe('loginSchema', () => {
    it('メールアドレスとパスワードが有効な場合、バリデーションを通過する', () => {
        const result = validateLoginData();
        expect(result.success).toBe(true);
    });

    it('メールアドレスが空文字の場合、適切なエラーメッセージを返す', () => {
        const result = validateLoginData({ email: '' });
        expectErrorMessages(result, ['メールアドレスを入力してください。']);
    });

    it('メールアドレスの形式が不正な場合、適切なエラーメッセージを返す', () => {
        const result = validateLoginData({ email: 'invalid-email' });
        expectErrorMessages(result, ['メールアドレスの形式が正しくありません。']);
    });

    it('パスワードが空文字の場合、適切なエラーメッセージを返す', () => {
        const result = validateLoginData({ password: '' });
        expectErrorMessages(result, ['パスワードを入力してください。']);
    });
});
