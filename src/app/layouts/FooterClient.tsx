'use client';

import styled from '@emotion/styled';

const FooterWrapper = styled.footer`
    padding: 1rem 0;
    border-top: solid 1px #ddd;
    color: #666;
    text-align: center;
    font-size: 0.9rem;
`;

export default function FooterClient() {
    return (
        <FooterWrapper>
            <p>© 2025 Your Company. All rights reserved.</p>
        </FooterWrapper>
    );
}
