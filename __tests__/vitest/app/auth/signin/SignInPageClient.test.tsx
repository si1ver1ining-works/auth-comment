import { render, screen, fireEvent } from '@testing-library/react';
import { useLoginForm } from '@/hooks/useLoginForm';
import SignInPageClient from '@/app/auth/signin/SignInPageClient';
import SignInLoading from '@/app/auth/signin/SignInLoading';

vi.mock('@/hooks/useLoginForm');

const mockedUseLoginForm = vi.mocked(useLoginForm);

const setupMockUseLoginForm = (overrides = {}) => {
    const defaults = {
        formData: { email: '', password: '' },
        fieldErrors: {},
        handleChange: vi.fn(),
        handleBlur: vi.fn(),
        handleSubmit: vi.fn(),
        loading: false,
        error: null
    };
    mockedUseLoginForm.mockReturnValue({ ...defaults, ...overrides });
};

const renderWithMock = (overrides = {}) => {
    setupMockUseLoginForm(overrides);
    return render(<SignInPageClient />);
};

beforeEach(() => {
    vi.clearAllMocks();
});

describe('SignInPageClient', () => {
    it('メール・パスワードの入力欄と有効なログインボタンが表示される', () => {
        renderWithMock();

        const emailInput = screen.getByPlaceholderText('Email');
        const passwordInput = screen.getByPlaceholderText('Password');
        const loginButton = screen.getByRole('button', { name: 'ログイン' });

        expect(emailInput).toBeInTheDocument();
        expect(passwordInput).toBeInTheDocument();
        expect(loginButton).toBeEnabled();
    });

    it('フォーム送信時に handleSubmit が1回だけ、イベントオブジェクトを受け取って呼ばれる', () => {
        const mockHandleSubmit = vi.fn((e) => e.preventDefault());
        renderWithMock({
            handleSubmit: mockHandleSubmit
        });

        const form = screen.getByRole('form');
        fireEvent.submit(form);

        expect(mockHandleSubmit).toHaveBeenCalledTimes(1);
        expect(mockHandleSubmit).toHaveBeenCalledWith(expect.any(Object));
    });

    it('ロード中はログインボタンが無効化され aria-busy が true になり、スピナーが表示される', () => {
        renderWithMock({
            formData: { email: 'test@example.com', password: 'password' },
            loading: true
        });

        const loginButton = screen.getByRole('button', { name: 'ログイン' });
        const spinner = loginButton.querySelector('div');

        expect(loginButton).toBeDisabled();
        expect(loginButton).toHaveAttribute('aria-busy', 'true');
        expect(spinner).toBeInTheDocument();
    });

    it('フィールドエラーとアラートが正しく表示される', () => {
        renderWithMock({
            fieldErrors: { email: '無効なメールアドレス' },
            error: 'ログインに失敗しました'
        });

        const emailError = screen.getByText('無効なメールアドレス');
        const alert = screen.getByRole('alert');

        expect(emailError).toBeInTheDocument();
        expect(alert).toHaveTextContent('ログインに失敗しました');
    });

    it('エラーがない場合、いずれの入力欄も aria-describedby 属性が設定されない', () => {
        renderWithMock();

        const emailInput = screen.getByPlaceholderText('Email');
        const passwordInput = screen.getByPlaceholderText('Password');

        expect(emailInput).not.toHaveAttribute('aria-describedby');
        expect(passwordInput).not.toHaveAttribute('aria-describedby');
    });

    it('エラーがある場合、メール・パスワードそれぞれ正しい id を参照する', () => {
        renderWithMock({
            fieldErrors: {
                email: '無効なメールアドレス',
                password: '無効なパスワード'
            }
        });

        const emailInput = screen.getByPlaceholderText('Email');
        const passwordInput = screen.getByPlaceholderText('Password');

        expect(emailInput).toHaveAttribute('aria-describedby', 'email-error');
        expect(passwordInput).toHaveAttribute('aria-describedby', 'password-error');

        const emailError = screen.getByText('無効なメールアドレス');
        const passwordError = screen.getByText('無効なパスワード');

        expect(emailError).toHaveAttribute('id', 'email-error');
        expect(passwordError).toHaveAttribute('id', 'password-error');
    });
});

describe('SignInLoading', () => {
    it('スピナーと読み込みテキストが表示される', () => {
        render(<SignInLoading />);

        const spinner = screen.getByRole('status');
        const loadingText = screen.getByText('読み込み中...');

        expect(spinner).toBeInTheDocument();
        expect(loadingText).toBeInTheDocument();
    });
});
