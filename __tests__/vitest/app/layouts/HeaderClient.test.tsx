import { render, screen, fireEvent } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import type { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { useLogout } from '@/hooks/useLogout';
import HeaderClient from '@/app/layouts/HeaderClient';
import { mockUsers } from '../../__mocks__/users';

vi.mock('next-auth/react');
vi.mock('next/navigation');
vi.mock('@/hooks/useLogout');

const mockedUseSession = vi.mocked(useSession);
const mockedUsePathname = vi.mocked(usePathname);
const mockedUseLogout = vi.mocked(useLogout);
const mockExecuteLogout = vi.fn();

const setupDefaultMocks = () => {
    mockedUseLogout.mockReturnValue({
        executeLogout: mockExecuteLogout,
        loading: false,
        error: null,
        clearError: vi.fn()
    });
    mockedUsePathname.mockReturnValue('/');
};

const createSession = (userIndex = 0): Session => {
    const user = mockUsers[userIndex];
    return {
        user: {
            id: user.id,
            name: user.name ?? null,
            email: user.email,
            role: user.role
        },
        expires: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString() // 2時間後
    };
};

beforeEach(() => {
    vi.clearAllMocks();
    setupDefaultMocks();
});

describe('HeaderClient', () => {
    it('未ログインの場合、現在のパスを含むログインリンクが表示される', () => {
        mockedUseSession.mockImplementation(() => ({
            data: null,
            status: 'unauthenticated',
            update: async () => null
        }));

        render(<HeaderClient initialSession={null} />);

        const banner = screen.getByRole('banner');
        const loginLink = screen.getByRole('link', { name: 'ログイン' });
        const logoutButton = screen.queryByRole('button', { name: 'ログアウト' });

        expect(banner).toBeInTheDocument();
        expect(loginLink).toHaveAttribute('href', '/auth/signin?returnTo=%2F');
        expect(logoutButton).not.toBeInTheDocument();
    });

    it('ログインしている場合、ユーザー名とログアウトボタンが表示される', () => {
        const sessionData = createSession();

        mockedUseSession.mockImplementation(() => ({
            data: sessionData,
            status: 'authenticated',
            update: async () => sessionData
        }));

        render(<HeaderClient initialSession={sessionData} />);

        const userName = screen.getByText(sessionData.user.name ?? '');
        const logoutButton = screen.getByRole('button', { name: 'ログアウト' });
        const loginLink = screen.queryByRole('link', { name: 'ログイン' });

        expect(userName).toBeInTheDocument();
        expect(logoutButton).toBeInTheDocument();
        expect(loginLink).not.toBeInTheDocument();
    });

    it('ログアウトボタンを押した場合、executeLogout が呼び出される', () => {
        const sessionData = createSession();

        mockedUseSession.mockImplementation(() => ({
            data: sessionData,
            status: 'authenticated',
            update: async () => sessionData
        }));

        render(<HeaderClient initialSession={sessionData} />);

        const logoutButton = screen.getByRole('button', { name: 'ログアウト' });
        fireEvent.click(logoutButton);

        expect(mockExecuteLogout).toHaveBeenCalledTimes(1);
    });

    it('ログアウト処理中は、ログアウトボタンが無効でテキストが「ログアウト中...」になる', () => {
        const sessionData = createSession();

        mockedUseSession.mockImplementation(() => ({
            data: sessionData,
            status: 'authenticated',
            update: async () => sessionData
        }));

        mockedUseLogout.mockReturnValue({
            executeLogout: vi.fn(),
            loading: true,
            error: null,
            clearError: vi.fn()
        });

        render(<HeaderClient initialSession={sessionData} />);

        const logoutLoadingButton = screen.getByRole('button', { name: 'ログアウト中...' });
        expect(logoutLoadingButton).toBeDisabled();
    });

    it('セッション状態が loading の場合、initialSession のユーザー名を表示する', () => {
        const initialSession = createSession();

        mockedUseSession.mockImplementation(() => ({
            data: null,
            status: 'loading',
            update: async () => null
        }));

        render(<HeaderClient initialSession={initialSession} />);

        const initialUserName = screen.getByText(initialSession.user.name);
        expect(initialUserName).toBeInTheDocument();
    });
});
