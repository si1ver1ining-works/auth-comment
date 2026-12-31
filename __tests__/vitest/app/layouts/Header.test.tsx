import { render } from '@testing-library/react';
import type { Session } from 'next-auth';
import { getAuthSession } from '@/lib/auth';
import Header from '@/app/layouts/Header';
import { sampleSession } from '../../__data__/samples';

vi.mock('@/lib/auth', () => ({
    getAuthSession: vi.fn()
}));

vi.mock('@/app/layouts/HeaderClient', () => ({
    default: ({ initialSession }: { initialSession: Session | null }) => (
        <div data-testid="header-client">
            {initialSession?.user?.name ?? 'No Session'}
        </div>
    )
}));

const mockedGetAuthSession = vi.mocked(getAuthSession);

const expectHeaderToContainText = async (session: Session | null, expectedText: string) => {
    mockedGetAuthSession.mockResolvedValue(session);

    const headerElement = await Header();
    const { findByText } = render(headerElement);
    const foundElement = await findByText(expectedText);

    expect(foundElement).toBeInTheDocument();
    expect(mockedGetAuthSession).toHaveBeenCalledTimes(1);
};

beforeEach(() => {
    mockedGetAuthSession.mockReset();
});

describe('Header', () => {
    it('セッションありの場合、ユーザー名を表示する', async () => {
        await expectHeaderToContainText(sampleSession, 'User1');
    });

    it('セッションなしの場合、「No Session」を表示する', async () => {
        await expectHeaderToContainText(null, 'No Session');
    });
});
