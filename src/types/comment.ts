import type { Session } from 'next-auth';

export interface CommentWithUser {
    id: string;
    body: string;
    createdAt: Date;
    user: {
        name: string | null;
    };
}

export interface CommentListProps {
    comments: CommentWithUser[];
    session: Session | null;
}

export interface CommentItemProps {
    comment: CommentWithUser;
    session: Session | null;
}
