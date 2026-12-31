import { hash } from 'bcryptjs';
import prisma from '../src/lib/prisma';

async function main() {
    const users = [
        {
            name: 'Admin',
            email: 'admin@example.com',
            password: 'your-admin-password',
            role: 'ADMIN' as const
        },
        ...Array.from({ length: 9 }, (_, i) => ({
            name: `User${i + 1}`,
            email: `user${i + 1}@example.com`,
            password: `your-user${i + 1}-password`,
            role: 'USER' as const
        }))
    ];

    for (const user of users) {
        const hashedPassword = await hash(user.password, 10);
        await prisma.user.create({
            data: {
                name: user.name,
                email: user.email,
                password: hashedPassword,
                role: user.role
            }
        });
    }

    console.log('🌱 シード完了: 管理者1人＋ユーザー9人を作成しました。');
}

main()
    .catch((e) => {
        console.error('❌ シード処理中にエラーが発生しました: ', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
