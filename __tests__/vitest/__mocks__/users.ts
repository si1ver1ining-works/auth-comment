import type { User } from '@prisma/client';

const adminUser: User = {
    id: '1',
    name: 'Admin',
    email: 'admin@example.com',
    password: 'hashed-admin-pass',
    role: 'ADMIN',
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-01T00:00:00Z')
};

const ownerUsers: User[] = Array.from({ length: 9 }, (_, i) => ({
    id: String(i + 2),
    name: `User${i + 1}`,
    email: `user${i + 1}@example.com`,
    password: `hashed-user${i + 1}-pass`,
    role: 'USER',
    createdAt: new Date(`2024-01-${String(i + 2).padStart(2, '0')}T00:00:00Z`),
    updatedAt: new Date(`2024-01-${String(i + 2).padStart(2, '0')}T00:00:00Z`)
}));

export const mockUsers: User[] = [adminUser, ...ownerUsers];
