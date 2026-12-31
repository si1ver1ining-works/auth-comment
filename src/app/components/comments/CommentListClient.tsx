'use client';

import { useMemo } from 'react';
import styled from '@emotion/styled';
import type { CommentListProps } from '@/types/comment';
import CommentItem from './CommentItem';

const ListWrapper = styled.section`
    margin-top: 3rem;
    padding: 1rem 0;
    border-top: solid 1px #ddd;
    @media screen and (min-width: 480px) {
        padding: 1rem;
    }
`;

const ListTitle = styled.h2`
    margin-bottom: 1rem;
    color: #333;
    font-size: 1.25rem;
`;

const NoComment = styled.p`
    color: #888;
    font-size: 0.95rem;
`;

const ListBody = styled.ul`
    list-style: none;
    padding: 0;
`;

export default function CommentListClient({ comments, session }: CommentListProps) {
    const memoizedComments = useMemo(() => comments, [comments]);

    return (
        <ListWrapper>
            <ListTitle>コメント一覧</ListTitle>
            {memoizedComments.length === 0 ? (
                <NoComment>まだコメントはありません。</NoComment>
            ) : (
                <ListBody>
                    {memoizedComments.map((comment) => (
                        <CommentItem key={comment.id} comment={comment} session={session} />
                    ))}
                </ListBody>
            )}
        </ListWrapper>
    );
}
