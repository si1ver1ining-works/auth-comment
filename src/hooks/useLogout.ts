'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { logout } from '@/lib/auth';

export function useLogout() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const executeLogout = async () => {
        setLoading(true);
        setError(null);

        try {
            const success = await logout();
            if (!success) {
                setError('ログアウトに失敗しました。');
                return;
            }
            router.push('/auth/signin');
            router.refresh();
        } catch (e) {
            console.error('Logout error: ', e);
            setError('予期せぬエラーが発生しました。');
        } finally {
            setLoading(false);
        }
    };

    const clearError = () => setError(null);

    return { executeLogout, loading, error, clearError };
}
