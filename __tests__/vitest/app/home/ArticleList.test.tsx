import { render, screen } from '@testing-library/react';
import type { Article } from '@/schemas/articleSchema';
import articlesData from '@/data/articles.json';
import ArticleList from '@/app/(home)/ArticleList';

vi.mock('next/link', () => ({
    default: ({ href, children }: { href: string; children: React.ReactNode }) => (
        <a href={href}>{children}</a>
    )
}));

const defaultArticles = articlesData.contents;

const renderArticleList = (overrides: { articles?: Article[] } = {}) => {
    const articles = overrides.articles ?? defaultArticles;
    render(<ArticleList articles={articles} />);
};

describe('ArticleList', () => {
    it('ArticleList コンポーネントがレンダリングされ、見出し「記事一覧」が表示される', () => {
        renderArticleList();

        const heading = screen.getByRole('heading', { name: '記事一覧' });
        expect(heading).toBeInTheDocument();
    });

    it('記事数分のリスト項目が描画され、最初のタイトルが正しく表示される', () => {
        renderArticleList();

        const listItems = screen.getAllByRole('listitem');

        expect(listItems).toHaveLength(defaultArticles.length);
        expect(listItems[0]).toHaveTextContent(defaultArticles[0].title);
    });

    it('最初の記事タイトルリンクが正しく表示されている', () => {
        renderArticleList();

        const firstArticle = defaultArticles[0];
        const link = screen.getByRole('link', { name: firstArticle.title });
        
        expect(link).toHaveTextContent(firstArticle.title);
        expect(link).toHaveAttribute('href', `/articles/${firstArticle.id}`);
    });

    it('articles が空配列の場合、リスト項目が描画されない', () => {
        renderArticleList({ articles: [] });

        const listItems = screen.queryAllByRole('listitem');
        expect(listItems).toHaveLength(0);
    });
});
