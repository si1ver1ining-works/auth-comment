import NextAuth from 'next-auth';
import { nextAuthOptions } from '@/lib/next-auth/options';

export const dynamic = 'force-dynamic';

const handler = NextAuth(nextAuthOptions);
export { handler as GET, handler as POST };
