'use client';

import styled from '@emotion/styled';

const Container = styled.div`
    display: grid;
    place-items: center;
    min-height: 100vh;
    background: #f0f2f5;
`;

const Card = styled.div`
    width: 100%;
    max-width: 440px;
    padding: 2.5rem;
    border-radius: 8px;
    background: white;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    text-align: center;
`;

const Spinner = styled.div`
    @keyframes spin {
        0% {
            transform: rotate(0deg);
        }
        100% {
            transform: rotate(360deg);
        }
    }
    width: 32px;
    height: 32px;
    margin: 0 auto 1rem;
    border: solid 3px #f3f3f3;
    border-top: solid 3px #0070f3;
    border-radius: 50%;
    animation: spin 1s linear infinite;
`;

const Text = styled.p`
    margin: 0;
    color: #666;
    font-size: 1rem;
`;

export default function SignInLoading() {
    return (
        <Container>
            <Card>
                <Spinner role="status" />
                <Text>読み込み中...</Text>
            </Card>
        </Container>
    );
}
