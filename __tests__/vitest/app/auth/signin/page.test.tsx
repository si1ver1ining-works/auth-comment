import { render, screen } from '@testing-library/react';
import SignInPage from '@/app/auth/signin/page';

vi.mock('@/app/auth/signin/SignInPageClient', () => ({
    default: () => <div>SignInPageClient</div>
}));

vi.mock('@/app/auth/signin/SignInLoading', () => ({
    default: () => <div>SignInLoading</div>
}));

describe('SignInPage', () => {
    it('SignInPageClient を含むコンポーネントが正常にレンダリングされる', () => {
        render(<SignInPage />);

        const signInPageClientElement = screen.getByText('SignInPageClient');
        expect(signInPageClientElement).toBeInTheDocument();
    });
});
