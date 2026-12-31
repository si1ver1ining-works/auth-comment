import { render, screen } from '@testing-library/react';
import FooterClient from '@/app/layouts/FooterClient';

describe('FooterClient', () => {
    beforeEach(() => {
        render(<FooterClient />);
    });

    it('footer要素が contentinfo ロールとして認識されている', () => {
        const footerElement = screen.getByRole('contentinfo');
        expect(footerElement).toBeInTheDocument();
    });

    it('著作権表示のテキストが表示されている', () => {
        const copyrightText = screen.getByText(/© 2025 Your Company. All rights reserved\./i);
        expect(copyrightText).toBeInTheDocument();
    });
});
