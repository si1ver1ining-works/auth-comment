import { renderHook, act } from '@testing-library/react';
import { useLoginForm } from '@/hooks/useLoginForm';

const mockPush = vi.fn();
const mockRefresh = vi.fn();
const mockGet = vi.fn();
const mockExecuteLogin = vi.fn();
const mockClearError = vi.fn();

const mockUseLoginReturn: {
    executeLogin: typeof mockExecuteLogin;
    loading: boolean;
    error: Error | null;
    clearError: typeof mockClearError;
} = {
    executeLogin: mockExecuteLogin,
    loading: false,
    error: null,
    clearError: mockClearError
};

vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
    useSearchParams: () => ({ get: mockGet })
}));

vi.mock('@/hooks/useLogin', () => ({
    useLogin: () => mockUseLoginReturn
}));

const initialValues = {
    email: '',
    password: ''
};

const renderUseLoginForm = (values = initialValues) => {
    return renderHook(() => useLoginForm(values));
};

const actInputChange = (
    result: ReturnType<typeof renderUseLoginForm>['result'],
    name: keyof typeof initialValues,
    value: string
) => {
    act(() => {
        result.current.handleChange({
            target: { name, value }
        } as React.ChangeEvent<HTMLInputElement>);
    });
};

const actInputBlur = (
    result: ReturnType<typeof renderUseLoginForm>['result'],
    name: keyof typeof initialValues
) => {
    act(() => {
        result.current.handleBlur({
            target: { name }
        } as React.FocusEvent<HTMLInputElement>);
    });
};

const actFormSubmit = async (
    result: ReturnType<typeof renderUseLoginForm>['result']
) => {
    await act(async () => {
        await result.current.handleSubmit({
            preventDefault() {}
        } as React.FormEvent);
    });
};

beforeEach(() => {
    vi.clearAllMocks();
    mockUseLoginReturn.loading = false;
    mockUseLoginReturn.error = null;
});

describe('useLoginForm', () => {
    it('useLoginForm の初期レンダリング時に正しく初期化されている', () => {
        const { result } = renderUseLoginForm();

        expect(result.current.formData).toEqual(initialValues);
        expect(result.current.fieldErrors).toEqual({});
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBeNull();
    });

    it('loading 状態が正しく反映される', () => {
        mockUseLoginReturn.loading = true;
        const { result, rerender } = renderUseLoginForm();
        
        rerender();
        expect(result.current.loading).toBe(true);
    });

    describe('handleChange', () => {
        it('正しい入力があった場合、フォームデータが更新される', () => {
            const { result } = renderUseLoginForm();
            actInputChange(result, 'email', 'valid@example.com');

            expect(result.current.formData.email).toBe('valid@example.com');
            expect(result.current.fieldErrors.email).toBeUndefined();
            expect(mockClearError).not.toHaveBeenCalled();
        });

        it('不正な入力があった場合、フォームデータとエラーが更新される', () => {
            const { result } = renderUseLoginForm();
            actInputChange(result, 'email', 'invalid-email');

            expect(result.current.formData.email).toBe('invalid-email');
            expect(result.current.fieldErrors.email).toBe('メールアドレスの形式が正しくありません。');
            expect(mockClearError).not.toHaveBeenCalled();
        });

        it('エラー状態で正常な入力をすると clearError が呼ばれる', () => {
            mockUseLoginReturn.error = new Error('login failed');

            const { result } = renderUseLoginForm();
            actInputChange(result, 'email', 'user@example.com');

            expect(mockClearError).toHaveBeenCalledTimes(1);
        });
    });

    describe('handleBlur', () => {
        it('パスワードが未入力で blur した場合、適切なエラーメッセージを返す', () => {
            const { result } = renderUseLoginForm({
                email: 'valid@example.com',
                password: ''
            });
            actInputBlur(result, 'password');

            expect(result.current.fieldErrors.password).toBe('パスワードを入力してください。');
        });
    });

    describe('handleSubmit', () => {
        it('ログイン成功時、指定されたパスにリダイレクトされる', async () => {
            mockExecuteLogin.mockResolvedValue(true);
            mockGet.mockReturnValue('/dashboard');

            const { result } = renderUseLoginForm({
                email: 'valid@example.com',
                password: 'validpass'
            });
            await actFormSubmit(result);

            expect(mockExecuteLogin).toHaveBeenCalledWith('valid@example.com', 'validpass');
            expect(mockPush).toHaveBeenCalledWith('/dashboard');
            expect(mockRefresh).toHaveBeenCalledTimes(1);
        });

        it('ログイン成功時、returnTo が無ければ「/」にリダイレクトされる', async () => {
            mockExecuteLogin.mockResolvedValue(true);
            mockGet.mockReturnValue(null);

            const { result } = renderUseLoginForm({
                email: 'valid@example.com',
                password: 'validpass'
            });
            await actFormSubmit(result);

            expect(mockExecuteLogin).toHaveBeenCalledWith('valid@example.com', 'validpass');
            expect(mockPush).toHaveBeenCalledWith('/');
            expect(mockRefresh).toHaveBeenCalledTimes(1);
        });

        it('ログイン失敗した場合、returnTo があってもリダイレクトされない', async () => {
            mockExecuteLogin.mockResolvedValue(false);
            mockGet.mockReturnValue('/dashboard');

            const { result } = renderUseLoginForm({
                email: 'valid@example.com',
                password: 'validpass'
            });
            await actFormSubmit(result);

            expect(mockExecuteLogin).toHaveBeenCalled();
            expect(mockPush).not.toHaveBeenCalled();
            expect(mockRefresh).not.toHaveBeenCalled();
        });

        it('バリデーション失敗時、エラーを返し login とリダイレクトを実行しない', async () => {
            const { result } = renderUseLoginForm({
                email: 'invalid-email',
                password: ''
            });
            await actFormSubmit(result);

            expect(mockExecuteLogin).not.toHaveBeenCalled();
            expect(mockPush).not.toHaveBeenCalled();
            expect(mockRefresh).not.toHaveBeenCalled();
            expect(result.current.fieldErrors.email).toBe('メールアドレスの形式が正しくありません。');
            expect(result.current.fieldErrors.password).toBe('パスワードを入力してください。');
        });
    });
});
