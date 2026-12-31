'use client';

import type { Session } from 'next-auth';
import styled from '@emotion/styled';
import type { Article } from '@/schemas/articleSchema';
import CommentForm from '@/app/components/comments/CommentForm';
import CommentList from '@/app/components/comments/CommentList';

interface ArticleDetailProps {
    article: Article;
    comments: Array<{
        id: string;
        body: string;
        createdAt: Date;
        user: { name: string | null };
    }>;
    session: Session | null;
}

const Container = styled.div`
    max-width: 1000px;
    margin: 1rem auto;
    padding: 1rem;
    @media all and (min-width: 480px) {
        margin: 2rem auto;
    }
`;

const Title = styled.h1`
    margin-bottom: 1em;
    font-size: 2rem;
`;

const Body = styled.div`
    color: #333;
    font-size: 1.1rem;
    line-height: 1.8;
`;

const Message = styled.p`
    margin-top: 2rem;
    color: #666;
    font-size: 1rem;
`;

export default function ArticleDetail({ article, comments, session }: ArticleDetailProps) {
    return (
        <Container>
            <Title>{article.title}</Title>
            <Body>{article.body}</Body>
            {session ? (
                <CommentForm articleId={article.id} />
            ) : (
                <Message>コメントを投稿するにはログインが必要です。</Message>
            )}
            <CommentList comments={comments} session={session} />
        </Container>
    );
}
