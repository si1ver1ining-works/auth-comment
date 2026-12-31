import { render, screen } from '@testing-library/react';
import type { Session } from 'next-auth';
import type { CommentWithUser } from '@/types/comment';
import type { Article } from '@/schemas/articleSchema';
import articlesData from '@/data/articles.json';
import ArticleDetail from '@/app/articles/[articleId]/ArticleDetail';
import { sampleComments, sampleSession } from '../../../__data__/samples';

interface RenderArticleDetailOptions {
    article?: Article;
    comments?: CommentWithUser[];
    session?: Session | null;
}

vi.mock('@/app/components/comments/CommentForm', () => ({
    default: (props: { articleId: string }) => (
        <div data-testid="mock-comment-form">CommentForm - articleId: {props.articleId}</div>
    )
}));

vi.mock('@/app/components/comments/CommentList', () => ({
    default: (props: { comments: CommentWithUser[]; session: Session | null }) => (
        <div data-testid="mock-comment-list">
            CommentList - comments: {props.comments.length}, session: {props.session ? 'あり' : 'なし'}
        </div>
    )
}));

const sampleArticle: Article = articlesData.contents[0];

const renderArticleDetail = ({
    article = sampleArticle,
    comments = sampleComments,
    session = null
}: RenderArticleDetailOptions = {}) => {
    render(<ArticleDetail article={article} comments={comments} session={session} />);
};

beforeEach(() => {
    vi.clearAllMocks();
});

describe('ArticleDetail', () => {
    it('記事タイトルと本文が正しく表示される', () => {
        renderArticleDetail();

        const titleElement = screen.getByText(sampleArticle.title);
        const bodyElement = screen.getByText(sampleArticle.body);

        expect(titleElement).toBeInTheDocument();
        expect(bodyElement).toBeInTheDocument();
    });

    it('未ログイン時はログイン促進メッセージが表示され、CommentForm は表示されない', () => {
        renderArticleDetail();

        const loginPromptElement = screen.getByText('コメントを投稿するにはログインが必要です。');
        const commentFormElement = screen.queryByTestId('mock-comment-form');

        expect(loginPromptElement).toBeInTheDocument();
        expect(commentFormElement).not.toBeInTheDocument();
    });

    it('ログイン時は CommentForm が表示され、ログイン促進メッセージは表示されない', () => {
        renderArticleDetail({ session: sampleSession });

        const loginPromptElement = screen.queryByText('コメントを投稿するにはログインが必要です。');
        const commentFormElement = screen.getByTestId('mock-comment-form');

        expect(loginPromptElement).not.toBeInTheDocument();
        expect(commentFormElement).toBeInTheDocument();
        expect(commentFormElement).toHaveTextContent(`articleId: ${sampleArticle.id}`);
    });

    it('未ログイン時は CommentList にコメントが表示され、セッションは「なし」と表示される', () => {
        renderArticleDetail();

        const commentListElement = screen.getByTestId('mock-comment-list');

        expect(commentListElement).toBeInTheDocument();
        expect(commentListElement).toHaveTextContent(`comments: ${sampleComments.length}`);
        expect(commentListElement).toHaveTextContent('session: なし');
    });

    it('ログイン時は CommentList にコメントが表示され、セッションは「あり」と表示される', () => {
        renderArticleDetail({ session: sampleSession });

        const commentListElement = screen.getByTestId('mock-comment-list');

        expect(commentListElement).toBeInTheDocument();
        expect(commentListElement).toHaveTextContent(`comments: ${sampleComments.length}`);
        expect(commentListElement).toHaveTextContent('session: あり');
    });
});
