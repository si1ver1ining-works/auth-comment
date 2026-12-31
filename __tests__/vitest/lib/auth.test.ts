import { type Session, getServerSession } from 'next-auth';
import { type SignInResponse, signIn, signOut } from 'next-auth/react';
import { getAuthSession, login, logout } from '@/lib/auth';
import { nextAuthOptions } from '@/lib/next-auth/options';
import { mockUsers } from '../__mocks__/users';

vi.mock('next-auth', () => ({
    getServerSession: vi.fn()
}));

vi.mock('next-auth/react', () => ({
    signIn: vi.fn(),
    signOut: vi.fn()
}));

const mockGetServerSession = vi.mocked(getServerSession);
const mockSignIn = vi.mocked(signIn);
const mockSignOut = vi.mocked(signOut);

const createMockSignInResponse = (partial: Partial<SignInResponse>): SignInResponse => ({
    error: null,
    status: 200,
    ok: true,
    url: null,
    ...partial
});

beforeEach(() => {
    vi.clearAllMocks();
});

describe('getAuthSession', () => {
    it('nextAuthOptions を使って取得したセッション情報をそのまま返す', async () => {
        const user = mockUsers[0];
        const mockSession: Session = {
            user: { 
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            expires: '9999-12-31T23:59:59.999Z'
        };
        
        mockGetServerSession.mockResolvedValue(mockSession);
        const session = await getAuthSession();
        
        expect(mockGetServerSession).toHaveBeenCalledWith(nextAuthOptions);
        expect(session).toEqual(mockSession);
    });
});

describe('login', () => {
    it('認証に成功した場合は success: true を返す', async () => {
        mockSignIn.mockResolvedValue(createMockSignInResponse({
            ok: true
        }));
        
        const result = await login('test@example.com', 'password');
        
        expect(result).toEqual({ success: true });
        expect(mockSignIn).toHaveBeenCalledWith('credentials', {
            redirect: false,
            email: 'test@example.com',
            password: 'password'
        });
    });

    it('認証に失敗した場合は success: false とエラー内容を返す', async () => {
        mockSignIn.mockResolvedValue(createMockSignInResponse({
            error: '無効な資格情報',
            status: 401,
            ok: false
        }));
        
        const result = await login('test@example.com', 'incorrect-password');
        
        expect(result).toEqual({
            success: false,
            error: '無効な資格情報'
        });
    });

    it('signIn が undefined を返した場合、success: false と一般的なエラーを返す', async () => {
        mockSignIn.mockResolvedValue(undefined);
        
        const result = await login('test@example.com', 'password');
        
        expect(result).toEqual({
            success: false,
            error: '認証に失敗しました'
        });
    });
});

describe('logout', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {}); // エラーログ出力の抑制
    });

    it('signOut が正常に完了した場合 true を返す', async () => {
        mockSignOut.mockResolvedValue(undefined);
        
        const result = await logout();
        
        expect(result).toBe(true);
        expect(mockSignOut).toHaveBeenCalled();
    });

    it('signOut がエラーを投げた場合、false を返してエラーログを出力する', async () => {
        mockSignOut.mockRejectedValue(new Error('ログアウトエラー'));
        
        const result = await logout();
        
        expect(result).toBe(false);
        expect(console.error).toHaveBeenCalled();
    });
});
