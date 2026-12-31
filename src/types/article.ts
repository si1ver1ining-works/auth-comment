export interface ArticleProps {
    articleId: string;
}

export interface ArticlePageProps {
    params: Promise<ArticleProps>;
}
