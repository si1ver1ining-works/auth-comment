import { getServerSession } from 'next-auth';
import { signIn, signOut } from 'next-auth/react';
import { nextAuthOptions } from './next-auth/options';

/**
 * サーバーサイドで現在の認証セッションを取得
 */
export const getAuthSession = () => {
    return getServerSession(nextAuthOptions);
};

/**
 * クライアントサイドでログイン認証を実行
 * @param email - ユーザーのメールアドレス
 * @param password - ユーザーのパスワード
 * @returns 成功時は { success: true }, 失敗時は { success: false, error: string }
 */
export const login = async (
    email: string,
    password: string
): Promise<{ success: boolean; error?: string }> => {
    const result = await signIn('credentials', {
        redirect: false,
        email,
        password
    });

    if (result?.ok) {
        return { success: true };
    }
    return { success: false, error: result?.error ?? '認証に失敗しました' };
};

/**
 * クライアントサイドでログアウト処理を実行
 * @returns 成功時は true、失敗時は false
 */
export const logout = async (): Promise<boolean> => {
    try {
        await signOut({ redirect: false });
        return true;
    } catch (e) {
        console.error('Logout error: ', e);
        return false;
    }
};
