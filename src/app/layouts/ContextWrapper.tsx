import { NextAuthProvider } from '@/lib/next-auth/provider';
import EmotionRegistry from '@/lib/emotion';
import EmotionGlobalStyles from '@/styles/EmotionGlobalStyles';

interface ContextWrapperProps {
    children: React.ReactNode;
}

export default function ContextWrapper({ children }: ContextWrapperProps) {
    return (
        <EmotionRegistry>
            <NextAuthProvider>
                <EmotionGlobalStyles>
                    {children}
                </EmotionGlobalStyles>
            </NextAuthProvider>
        </EmotionRegistry>
    );
}
