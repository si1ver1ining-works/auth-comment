import type { Session } from 'next-auth';
import type { CommentWithUser } from '@/types/comment';

export const sampleComments: CommentWithUser[] = [
    {
        id: 'comment-1',
        body: 'テストコメント1',
        createdAt: new Date('2023-01-01T00:00:00Z'),
        user: {
            name: 'User1'
        }
    },
    {
        id: 'comment-2',
        body: 'テストコメント2',
        createdAt: new Date('2023-01-02T00:00:00Z'),
        user: {
            name: 'User2'
        }
    }
];

export const sampleSession: Session = {
    user: {
        name: 'User1'
    },
    expires: '9999-12-31T23:59:59Z'
};
