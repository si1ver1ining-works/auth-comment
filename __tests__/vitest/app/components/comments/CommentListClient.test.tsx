import { render, screen } from '@testing-library/react';
import type { Session } from 'next-auth';
import type { CommentWithUser } from '@/types/comment';
import CommentListClient from '@/app/components/comments/CommentListClient';
import { sampleComments, sampleSession } from '../../../__data__/samples';

vi.mock('@/app/components/comments/CommentItem', () => ({
    default: ({ comment, session }: { comment: CommentWithUser; session: Session | null }) => (
        <li data-testid="mock-comment-item" data-session-exists={!!session}>
            commentId: {comment.id}, sessionExists: {session ? 'yes' : 'no'}
        </li>
    )
}));

const renderWithProps = (props?: Partial<React.ComponentProps<typeof CommentListClient>>) => {
    const defaultProps = {
        comments: [],
        session: null
    };
    return render(<CommentListClient {...defaultProps} {...props} />);
};

const expectCommentsAndSession = (expectedLength: number) => {
    if (expectedLength > 0) {
        const items = screen.getAllByTestId('mock-comment-item');
        expect(items).toHaveLength(expectedLength);

        items.forEach((item) => {
            const sessionExistsText = item.getAttribute('data-session-exists') === 'true' ? 'yes' : 'no';
            expect(item).toHaveTextContent(`sessionExists: ${sessionExistsText}`);
        });

        expect(screen.queryByText('まだコメントはありません。')).toBeNull();
    } else {
        expect(screen.queryByTestId('mock-comment-item')).toBeNull();

        const noCommentText = screen.getByText('まだコメントはありません。');
        expect(noCommentText).toBeInTheDocument();
    }
};

beforeEach(() => {
    vi.clearAllMocks();
});

describe('CommentListClient', () => {
    it('ページの基本構造が正常にレンダリングされている', () => {
        renderWithProps({ comments: sampleComments });

        const heading = screen.getByRole('heading', { name: 'コメント一覧' });
        expect(heading.tagName).toBe('H2');

        const list = screen.getByRole('list');
        expect(list.tagName).toBe('UL');

        const listItems = screen.getAllByRole('listitem');
        expect(listItems).toHaveLength(sampleComments.length);
    });

    it('コメントが存在しセッションありの場合、コメント一覧とセッション状態が正しく表示される', () => {
        renderWithProps({ comments: sampleComments, session: sampleSession });
        expectCommentsAndSession(sampleComments.length);
    });

    it('コメントが存在しセッションなしの場合、コメント一覧とセッション状態が正しく表示される', () => {
        renderWithProps({ comments: sampleComments, session: null });
        expectCommentsAndSession(sampleComments.length);
    });

    it('コメントが存在せずセッションありの場合、空メッセージとセッション状態が正しく表示される', () => {
        renderWithProps({ comments: [], session: sampleSession });
        expectCommentsAndSession(0);
    });

    it('コメントが存在せずセッションなしの場合、空メッセージとセッション状態が正しく表示される', () => {
        renderWithProps({ comments: [], session: null });
        expectCommentsAndSession(0);
    });
});
