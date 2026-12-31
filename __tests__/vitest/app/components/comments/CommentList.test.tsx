import { render, screen } from '@testing-library/react';
import type { Session } from 'next-auth';
import type { CommentWithUser } from '@/types/comment';
import CommentList from '@/app/components/comments/CommentList';
import { sampleComments, sampleSession } from '../../../__data__/samples';

vi.mock('@/app/components/comments/CommentListClient', () => ({
    default: ({ comments, session }: { comments: CommentWithUser[]; session: Session | null }) => (
        <div data-testid="mock-comment-list">
            {comments.map(c => (
                <p key={c.id}>{c.body} - {c.user.name}</p>
            ))}
            <p>{session?.user.name ?? 'ゲスト'}</p>
        </div>
    )
}));

const renderWithProps = (comments: CommentWithUser[], session: Session | null) => {
    render(<CommentList comments={comments} session={session} />);
};

const expectCommentsAndUser = (
    comments: CommentWithUser[],
    expectedUserName: string,
    commentsShouldExist: boolean
) => {
    comments.forEach(({ body }) => {
        if (commentsShouldExist) {
            const comment = screen.getByText((content) => content.includes(body));
            expect(comment).toBeInTheDocument();
        } else {
            const comment = screen.queryByText((content) => content.includes(body));
            expect(comment).toBeNull();
        }
    });

    const commentList = screen.getByTestId('mock-comment-list');
    expect(commentList).toBeInTheDocument();

    const userName = screen.getByText(expectedUserName);
    expect(userName).toBeInTheDocument();
};

beforeEach(() => {
    vi.clearAllMocks();
});

describe('CommentList', () => {
    it('コメントが存在しセッションがある場合、コメントとユーザー名が表示される', () => {
        renderWithProps(sampleComments, sampleSession);
        expectCommentsAndUser(sampleComments, sampleSession.user.name, true);
    });

    it('コメントが存在しセッションがない場合、コメントとゲストが表示される', () => {
        renderWithProps(sampleComments, null);
        expectCommentsAndUser(sampleComments, 'ゲスト', true);
    });

    it('コメントが存在せずセッションがある場合、ユーザー名が表示される', () => {
        renderWithProps([], sampleSession);
        expectCommentsAndUser([], sampleSession.user.name, false);
    });

    it('コメントが存在せずセッションがない場合、ゲストが表示される', () => {
        renderWithProps([], null);
        expectCommentsAndUser([], 'ゲスト', false);
    });
});
