import CredentialsProvider from 'next-auth/providers/credentials';
import { compare } from 'bcryptjs';
import prisma from '@/lib/prisma';

export const credentialsProvider = CredentialsProvider({
    name: 'Credentials',
    credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
    },
    async authorize(credentials, req) {
        void req;
        
        if (!credentials?.email || !credentials?.password) {
            throw new Error('メールアドレスとパスワードを入力してください。');
        }

        const user = await prisma.user.findUnique({
            where: { email: credentials.email }
        });

        if (!user || !user.password) {
            throw new Error('メールアドレスまたはパスワードが正しくありません。');
        }

        const isValid = await compare(credentials.password, user.password);
        if (!isValid) {
            throw new Error('メールアドレスまたはパスワードが正しくありません。');
        }

        const { password, ...userWithoutPass } = user;
        void password;
        
        return userWithoutPass;
    }
});
