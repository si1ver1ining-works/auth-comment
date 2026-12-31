'use client';

import styled from '@emotion/styled';
import { useLoginForm } from '@/hooks/useLoginForm';

const Container = styled.div`
    display: grid;
    place-items: center;
    min-height: 100vh;
    padding: 0 1rem;
    background: #f0f2f5;
`;

const Card = styled.div`
    width: 100%;
    max-width: 440px;
    box-sizing: border-box;
    padding: calc(2.5rem * 0.8);
    border-radius: 8px;
    background: white;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    @media all and (min-width: 480px) {
        padding: 2.5rem;
    }
`;

const Label = styled.label`
    display: block;
    font-weight: bold;
    margin-bottom: 0.25rem;
`;

const Input = styled.input`
    width: 100%;
    box-sizing: border-box;
    margin-bottom: 1.2rem;
    padding: 0.75rem 1rem;
    border: solid 1px #ccc;
    border-radius: 4px;
    font-size: 1rem;
`;

const Button = styled.button<{ disabled?: boolean }>`
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    padding: 0.75rem 1rem;
    border: none;
    border-radius: 4px;
    background-color: ${({ disabled }) => (disabled ? '#aaa' : '#0070f3')};
    color: white;
    font-size: 1rem;
    cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};
    &:hover {
        background-color: ${({ disabled }) => (disabled ? '#aaa' : '#005bb5')};
    }
`;

const ErrorMsg = styled.p`
    margin-top: -0.7rem;
    margin-bottom: 1rem;
    color: #e00;
    font-size: 0.875rem;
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
    width: 16px;
    height: 16px;
    margin-right: 0.5rem;
    border: 3px solid #f3f3f3;
    border-top: 3px solid #0070f3;
    border-radius: 50%;
    animation: spin 1s linear infinite;
`;

export default function SignInPageClient() {
    const {
        formData,
        fieldErrors,
        handleChange,
        handleBlur,
        handleSubmit,
        loading,
        error
    } = useLoginForm({ email: '', password: '' });

    return (
        <Container>
            <Card>
                <h1 id="signin-title" className="visually-hidden">ログイン</h1>
                <form noValidate aria-labelledby="signin-title" onSubmit={handleSubmit}>
                    {error && <ErrorMsg role="alert" aria-live="polite" tabIndex={-1}>{error}</ErrorMsg>}
                    <Label htmlFor="email" className="visually-hidden">メールアドレス</Label>
                    <Input
                        id="email"
                        type="email"
                        name="email"
                        autoComplete="email"
                        placeholder="Email"
                        value={formData.email}
                        required
                        disabled={loading}
                        aria-invalid={!!fieldErrors.email}
                        aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                        onChange={handleChange}
                        onBlur={handleBlur}
                    />
                    {fieldErrors.email && <ErrorMsg id="email-error" aria-live="polite">{fieldErrors.email}</ErrorMsg>}
                    <Label htmlFor="password" className="visually-hidden">パスワード</Label>
                    <Input
                        id="password"
                        type="password"
                        name="password"
                        autoComplete="current-password"
                        placeholder="Password"
                        value={formData.password}
                        required
                        disabled={loading}
                        aria-invalid={!!fieldErrors.password}
                        aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                        onChange={handleChange}
                        onBlur={handleBlur} 
                    />
                    {fieldErrors.password && <ErrorMsg id="password-error" aria-live="polite">{fieldErrors.password}</ErrorMsg>}
                    <Button type="submit" disabled={loading} aria-busy={loading}>
                        {loading && <Spinner />}
                        ログイン
                    </Button>
                </form>
            </Card>
        </Container>
    );
}
