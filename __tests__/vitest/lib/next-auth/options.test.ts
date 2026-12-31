import type { User, Session } from 'next-auth';
import type { JWT } from 'next-auth/jwt';
import type { AdapterUser } from 'next-auth/adapters';
import { nextAuthOptions } from '@/lib/next-auth/options';
import { mockUsers } from '../../__mocks__/users';

describe('nextAuthOptions', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('providers', () => {
        const providers = nextAuthOptions.providers;

        it('providers 配列が正しく定義されている', () => {
            expect(providers).toBeInstanceOf(Array);
            expect(providers.length).toBeGreaterThan(0);
        });

        it('credentials プロバイダが存在し authorize プロパティを保持している', () => {
            const credentialsProvider = providers.find(p => {
                return p.id === 'credentials' || p.type === 'credentials';
            });
            expect(credentialsProvider).toHaveProperty('authorize');
        });
    });

    describe('callbacks.jwt', () => {
        const jwt = nextAuthOptions.callbacks!.jwt!;
        const createToken = (overrides?: Partial<JWT>): JWT => ({
            id: '',
            email: '',
            role: undefined,
            ...overrides
        } as JWT);

        const createUser = (role: 'USER' | 'ADMIN'): User => {
            const user = mockUsers.find(u => u.role === role)!;
            return {
                id: user.id,
                email: user.email,
                role: user.role
            };
        };

        it('ADMIN ユーザーの情報が token に正しくセットされる', async () => {
            const token = createToken();
            const user = createUser('ADMIN');
            const result = await jwt({ token, user, account: null });

            expect(result).toMatchObject({
                id: user.id,
                email: user.email,
                role: 'ADMIN'
            });
        });

        it('USER ユーザーの情報が token に正しくセットされる', async () => {
            const token = createToken();
            const user = createUser('USER');
            const result = await jwt({ token, user, account: null });

            expect(result).toMatchObject({
                id: user.id,
                email: user.email,
                role: 'USER'
            });
        });

        it('user が存在しない場合、token をそのまま返す', async () => {
            const token = createToken({
                id: 'existing-id',
                email: 'existing@example.com',
                role: 'USER'
            });
            const result = await jwt({
                token,
                user: undefined,
                account: null
            } as unknown as Parameters<typeof jwt>[0]);

            expect(result).toEqual(token);
        });

        it('user.role が undefined の場合、token.role に USER がセットされる', async () => {
            const token = createToken();
            const user: User = {
                id: 'no-role-user-id',
                email: 'norole@example.com',
                role: undefined
            };
            const result = await jwt({ token, user, account: null });

            expect(result.role).toBe('USER');
        });
    });

    describe('callbacks.session', () => {
        const sessionCallback = nextAuthOptions.callbacks!.session!;
        let session: Session;

        const createAdapterUser = (role: 'USER' | 'ADMIN'): AdapterUser => {
            const user = mockUsers.find(u => u.role === role)!;
            return {
                id: user.id,
                name: user.name,
                email: user.email,
                emailVerified: null,
                image: null
            };
        };

        const createToken = (overrides?: Partial<JWT>): JWT => ({
            id: '',
            email: '',
            role: undefined,
            ...overrides
        } as JWT);

        const executeSessionCallback = async (token: JWT, user: AdapterUser) => {
            return await sessionCallback({
                session,
                token,
                user,
                newSession: undefined,
                trigger: 'update'
            });
        };

        beforeEach(() => {
            session = {
                user: { id: '', email: '', role: '' },
                expires: ''
            };
        });

        it('ADMIN ユーザーの token 情報が session.user に正しくセットされる', async () => {
            const user = createAdapterUser('ADMIN');
            const token = createToken({
                id: user.id,
                email: user.email,
                role: 'ADMIN'
            });
            const result = await executeSessionCallback(token, user);

            expect(result.user).toEqual(token);
        });

        it('token.role が undefined の場合、session.user.role に USER がセットされる', async () => {
            const user = createAdapterUser('USER');
            const token = createToken({
                id: user.id,
                email: user.email,
                role: undefined
            });
            const result = await executeSessionCallback(token, user);

            expect(result.user.role).toBe('USER');
        });
    });

    describe('pages', () => {
        it('signIn ページのパスが /auth/signin に設定されている', () => {
            expect(nextAuthOptions.pages?.signIn).toBe('/auth/signin');
        });
    });

    describe('secret', () => {
        it('secret に環境変数 NEXTAUTH_SECRET の値が設定されている', () => {
            expect(nextAuthOptions.secret).toBe(process.env.NEXTAUTH_SECRET);
        });
    });
});
