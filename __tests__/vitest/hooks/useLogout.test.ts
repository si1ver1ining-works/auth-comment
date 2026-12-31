import { renderHook, act } from '@testing-library/react';
import { useLogout } from '@/hooks/useLogout';

const mockPush = vi.fn();
const mockRefresh = vi.fn();
const mockLogout = vi.fn();

vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: mockPush,
        refresh: mockRefresh
    })
}));

vi.mock('@/lib/auth', () => ({
    logout: () => mockLogout()
}));

const renderUseLogout = () => {
    return renderHook(() => useLogout());
};

const actExecuteLogout = async (result: ReturnType<typeof renderUseLogout>['result']) => {
    await act(async () => {
        await result.current.executeLogout();
    });
};

beforeEach(() => {
    vi.clearAllMocks();
});

describe('useLogout', () => {
    it('初期状態で loading は false、error は null を返す', () => {
        const { result } = renderUseLogout();
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBeNull();
    });

    it('ログアウト成功時、ログインページに遷移し error を返さない', async () => {
        mockLogout.mockResolvedValue(true);

        const { result } = renderUseLogout();
        await actExecuteLogout(result);

        expect(mockLogout).toHaveBeenCalled();
        expect(mockPush).toHaveBeenCalledWith('/auth/signin');
        expect(mockRefresh).toHaveBeenCalledTimes(1);
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBeNull();
    });

    it('ログアウト失敗時、エラーメッセージを返し遷移しない', async () => {
        mockLogout.mockResolvedValue(false);

        const { result } = renderUseLogout();
        await actExecuteLogout(result);

        expect(mockLogout).toHaveBeenCalled();
        expect(mockPush).not.toHaveBeenCalled();
        expect(mockRefresh).not.toHaveBeenCalled();
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe('ログアウトに失敗しました。');
    });

    it('例外発生時、予期せぬエラーメッセージを返し遷移しない', async () => {
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        mockLogout.mockRejectedValue(new Error('ネットワークエラー'));

        const { result } = renderUseLogout();
        await actExecuteLogout(result);

        expect(mockLogout).toHaveBeenCalled();
        expect(mockPush).not.toHaveBeenCalled();
        expect(mockRefresh).not.toHaveBeenCalled();
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe('予期せぬエラーが発生しました。');
        expect(consoleErrorSpy).toHaveBeenCalled();

        consoleErrorSpy.mockRestore();
    });

    it('ログアウト失敗の後に clearError を呼ぶと、error がリセットされる', async () => {
        mockLogout.mockResolvedValue(false);

        const { result } = renderUseLogout();
        await actExecuteLogout(result);
        expect(result.current.error).toBe('ログアウトに失敗しました。');

        act(() => { result.current.clearError() });
        expect(result.current.error).toBeNull();
    });
});
