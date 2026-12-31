import { Suspense } from 'react';
import SignInPageClient from './SignInPageClient';
import SignInLoading from './SignInLoading';

export default function SignInPage() {
    return (
        <Suspense fallback={<SignInLoading />}>
            <SignInPageClient />
        </Suspense>
    );
}
