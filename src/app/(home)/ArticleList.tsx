'use client';

import Link from 'next/link';
import type { Article } from '@/schemas/articleSchema';
import styled from '@emotion/styled';

interface ArticleListProps {
    articles: Article[];
}

const Container = styled.div`
    max-width: 1000px;
    margin: 1rem auto 2rem;
    padding: 1rem;
    @media all and (min-width: 480px) {
        margin: 2rem auto 3rem;
    }
`;

const Title = styled.h1`
    margin-bottom: 1em;
    font-size: 2rem;
`;

const List = styled.ul`
    list-style: none;
    padding: 0;
`;

const ListItem = styled.li`
    margin-bottom: 1rem;
    padding-bottom: 1rem;
    border-bottom: solid 1px #ddd;
`;

const StyledLink = styled(Link)`
    color: #0070f3;
    text-decoration: none;
    font-size: 1.2rem;
    &:hover {
        text-decoration: underline;
    }
`;

export default function ArticleList({ articles }: ArticleListProps) {
    return (
        <Container>
            <Title>記事一覧</Title>
            <List>
                {articles.map((article) => (
                    <ListItem key={article.id}>
                        <StyledLink href={`/articles/${article.id}`}>
                            {article.title}
                        </StyledLink>
                    </ListItem>
                ))}
            </List>
        </Container>
    );
}
