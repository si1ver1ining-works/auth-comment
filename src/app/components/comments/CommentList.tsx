import type { CommentListProps } from '@/types/comment';
import CommentListClient from './CommentListClient';

export default function CommentList({ comments, session }: CommentListProps) {
    return <CommentListClient comments={comments} session={session} />;
}
