'use client';

import { useState } from 'react';
import { login } from '@/lib/auth';

export function useLogin() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const executeLogin = async (email: string, password: string) => {
        setLoading(true);
        setError(null);
        
        try {
            const result = await login(email, password);
            if (!result.success) {
                setError(result.error ?? 'メールアドレスまたはパスワードが正しくありません。'); // 今回未使用
                return false;
            }
            return true;
        } catch (e) {
            console.error('Login error: ', e);
            setError('予期せぬエラーが発生しました。');
            return false;
        } finally {
            setLoading(false);
        }
    };

    const clearError = () => setError(null);

    return { executeLogin, loading, error, clearError };
}
