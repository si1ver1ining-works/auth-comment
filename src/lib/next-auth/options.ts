import { NextAuthOptions } from 'next-auth';
import { credentialsProvider } from './credentialsProvider';

export const nextAuthOptions: NextAuthOptions = {
    session: {
        strategy: 'jwt'
    },
    providers: [
        credentialsProvider
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.email = user.email;
                token.role = user.role ?? 'USER';
            }
            return token;
        },
        async session({ session, token }) {
            session.user.id = token.id as string;
            session.user.email = token.email as string;
            session.user.role = (token.role ?? 'USER') as 'USER' | 'ADMIN';
            return session;
        }
    },
    pages: {
        signIn: '/auth/signin'
    },
    secret: process.env.NEXTAUTH_SECRET
};
