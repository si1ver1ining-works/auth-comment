import { renderHook, act } from '@testing-library/react';
import { login } from '@/lib/auth';
import { useLogin } from '@/hooks/useLogin';

vi.mock('@/lib/auth', () => ({
    login: vi.fn()
}));

const mockLogin = vi.mocked(login);

const renderUseLogin = () => {
    return renderHook(() => useLogin());
};

const actExecuteLogin = async (
    result: ReturnType<typeof renderUseLogin>['result'],
    email: string,
    password: string
) => {
    await act(async () => {
        await result.current.executeLogin(email, password);
    });
};

beforeEach(() => {
    vi.clearAllMocks();
});

describe('useLogin', () => {
    it('初期状態で loading は false、error は null を返す', () => {
        const { result } = renderUseLogin();
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBeNull();
    });

    it('ログイン成功時、loading は false、error は null を返す', async () => {
        mockLogin.mockResolvedValue({ success: true });

        const { result } = renderUseLogin();
        await actExecuteLogin(result, 'test@example.com', 'password');

        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBeNull();
    });

    it('ログイン失敗時、指定されたエラーメッセージを返す', async () => {
        mockLogin.mockResolvedValue({ success: false, error: '認証失敗' });

        const { result } = renderUseLogin();
        await actExecuteLogin(result, 'test@example.com', 'wrongpass');

        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe('認証失敗');
    });

    it('ログイン失敗時に error が undefined の場合、デフォルトのエラーメッセージを返す', async () => {
        mockLogin.mockResolvedValue({ success: false });

        const { result } = renderUseLogin();
        await actExecuteLogin(result, 'test@example.com', 'wrongpass');

        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe('メールアドレスまたはパスワードが正しくありません。');
    });

    it('ログイン中に例外が発生した場合、予期せぬエラーを返す', async () => {
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        mockLogin.mockRejectedValue(new Error('ネットワークエラー'));

        const { result } = renderUseLogin();
        await actExecuteLogin(result, 'test@example.com', 'password');

        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe('予期せぬエラーが発生しました。');

        consoleErrorSpy.mockRestore();
    });

    it('ログイン失敗の後に clearError を呼ぶと、error がリセットされる', async () => {
        mockLogin.mockResolvedValue({ success: false, error: '認証失敗' });

        const { result } = renderUseLogin();
        await actExecuteLogin(result, 'test@example.com', 'wrongpass');
        expect(result.current.error).toBe('認証失敗');
        
        act(() => { result.current.clearError() });
        expect(result.current.error).toBeNull();
    });

    it('ログイン失敗の後に成功すると、error がリセットされる', async () => {
        const { result } = renderUseLogin();

        mockLogin.mockResolvedValueOnce({ success: false, error: '認証失敗' });

        await actExecuteLogin(result, 'test1@example.com', 'wrongpass');
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe('認証失敗');

        mockLogin.mockResolvedValueOnce({ success: true });

        await actExecuteLogin(result, 'test2@example.com', 'password');
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBeNull();
    });
});
