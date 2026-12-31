import { render, screen } from '@testing-library/react';
import RootLayout from '@/app/layout';

vi.mock('next/font/google', () => ({
    Geist: () => ({ variable: '--mock-font-geist' }),
    Geist_Mono: () => ({ variable: '--mock-font-geist-mono' })
}));

vi.mock('@/app/layouts/ContextWrapper', () => ({
    default: ({ children }: { children: React.ReactNode }) => <>{children}</>
}));

vi.mock('@/app/layouts/Header', () => ({
    default: () => <header>ヘッダー</header>
}));

vi.mock('@/app/layouts/Footer', () => ({
    default: () => <footer>フッター</footer>
}));

/**
 * テスト用ヘルパー
 * HTML仕様および JSDOM の制約により、RootLayout の <html><body> を直接扱わず、main 要素のみを抽出してテストを実施
 */
const renderRootLayoutContent = (children: React.ReactNode) => {
    const layout = RootLayout({ children });
    const body = layout.props.children;
    const bodyContent = body.props.children;
    
    return render(bodyContent);
};

describe('RootLayout', () => {
    it('ヘッダー・フッターと子要素を正しく含んでいる', () => {
        renderRootLayoutContent(<div data-testid="test-children">Hello</div>);

        expect(screen.getByRole('banner')).toHaveTextContent('ヘッダー');
        expect(screen.getByRole('contentinfo')).toHaveTextContent('フッター');
        expect(screen.getByTestId('test-children')).toHaveTextContent('Hello');
    });
});
