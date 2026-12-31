'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { useLogout } from '@/hooks/useLogout';
import styled from '@emotion/styled';

interface HeaderContentProps {
    initialSession: Session | null;
}

const HeaderWrapper = styled.header`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem min(5%, 3rem);
    border-bottom: solid 1px #ddd;
    background-color: white;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
`;

const Title = styled.p`
    margin: 0;
    font-size: 1.2rem;
    @media all and (min-width: 480px) {
        font-size: 1.5rem;
    }
`;

const TitleLink = styled(Link)`
    color: inherit;
    text-decoration: none;
`;

const ButtonArea = styled.div`
    display: flex;
    align-items: center;
`;

const UserName = styled.span`
    margin-right: 1rem;
    font-size: calc(1rem * 0.8);
    @media all and (min-width: 480px) {
        font-size: 1rem;
    }
`;

const AuthBase = `
    padding: 0.5rem 1rem;
    border-radius: 4px;
    transition: background-color 0.2s ease;
    color: white;
    font-size: calc(0.9rem * 0.8);
    @media all and (min-width: 480px) {
        font-size: 0.9rem;
    }
`;

const LogoutButton = styled.button<{ disabled?: boolean }>`
    ${AuthBase}
    border: none;
    background-color: ${({ disabled }) => (disabled ? '#aaa' : '#e00')};
    cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};
    &:hover {
        background-color: ${({ disabled }) => (disabled ? '#aaa' : '#c00')};
    }
`;

const LoginLink = styled(Link)`
    ${AuthBase}
    display: inline-block;
    background-color: #0070f3;
    text-decoration: none;
    &:hover {
        background-color: #005bb5;
    }
`;

export default function HeaderClient({ initialSession }: HeaderContentProps) {
    const { data: sessionFromHook, status } = useSession();
    const { executeLogout, loading } = useLogout();
    const pathname = usePathname();

    const session = status === 'loading' ? initialSession : sessionFromHook;
    const isLoggedIn = !!session;
    const userName = session?.user?.name ?? '';
    
    return (
        <HeaderWrapper>
            <Title>
                <TitleLink href="/">認証コメント</TitleLink>
            </Title>
            <ButtonArea>
                {isLoggedIn && userName && (
                    <UserName>{userName}</UserName>
                )}
                {isLoggedIn ? (
                    <LogoutButton onClick={executeLogout} disabled={loading}>
                        {loading ? 'ログアウト中...' : 'ログアウト'}
                    </LogoutButton>
                ) : (
                    <LoginLink href={`/auth/signin?returnTo=${encodeURIComponent(pathname)}`}>ログイン</LoginLink>
                )}
            </ButtonArea>
        </HeaderWrapper>
    );
}
