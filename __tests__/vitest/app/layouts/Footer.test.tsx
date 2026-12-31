import { render, screen } from '@testing-library/react';
import Footer from '@/app/layouts/Footer';

vi.mock('@/app/layouts/FooterClient', () => ({
    default: () => <div data-testid="footer-client">Footer Client Mock</div>
}));

describe('Footer', () => {
    it('Footer がレンダリングされた場合、FooterClient が表示される', async () => {
        const footerElement = await Footer();
        render(footerElement);

        const footerClient = await screen.findByTestId('footer-client');
        expect(footerClient).toHaveTextContent('Footer Client Mock');
    });
});
