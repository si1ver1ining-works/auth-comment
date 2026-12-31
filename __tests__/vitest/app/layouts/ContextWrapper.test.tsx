import { render, screen } from '@testing-library/react';
import ContextWrapper from '@/app/layouts/ContextWrapper';

vi.mock('@/styles/EmotionGlobalStyles', () => ({
    default: ({ children }: { children: React.ReactNode }) => <>{children}</>
}));

vi.mock('@/lib/next-auth/provider', () => ({
    NextAuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>
}));

vi.mock('@/lib/emotion', () => ({
    default: ({ children }: { children: React.ReactNode }) => <>{children}</>
}));

describe('ContextWrapper', () => {
    it('ContextWrapper が子要素をレンダリングする', () => {
        render(
            <ContextWrapper>
                <div data-testid="child">テスト子要素</div>
            </ContextWrapper>
        );
        expect(screen.getByTestId('child')).toBeInTheDocument();
    });
});
