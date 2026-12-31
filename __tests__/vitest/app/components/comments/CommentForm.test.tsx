import { render, screen, fireEvent } from '@testing-library/react';
import { useCommentForm } from '@/hooks/useCommentForm';
import CommentForm from '@/app/components/comments/CommentForm';

vi.mock('@/hooks/useCommentForm');

const mockedUseCommentForm = vi.mocked(useCommentForm);
const mockHandleSubmit = vi.fn();

const setupMockUseCommentForm = (overrides = {}) => {
    const defaults = {
        formRef: { current: null },
        error: null,
        isPending: false,
        handleSubmit: mockHandleSubmit
    };
    mockedUseCommentForm.mockReturnValue({ ...defaults, ...overrides });
};

const renderWithMock = (overrides = {}) => {
    setupMockUseCommentForm(overrides);
    return render(<CommentForm articleId="test-article-id" />);
};

beforeEach(() => {
    vi.clearAllMocks();
});

describe('CommentForm', () => {
    it('コメントフォームの基本要素が表示されている', () => {
        renderWithMock();

        const commentLabel = screen.getByLabelText('コメントを投稿する');
        const textbox = screen.getByRole('textbox');
        const submitButton = screen.getByRole('button', { name: '送信' });
        expect(commentLabel).toBeInTheDocument();
        expect(textbox).toBeInTheDocument();
        expect(submitButton).toBeInTheDocument();
        
        const hiddenInput = screen.getByDisplayValue('test-article-id');
        expect(hiddenInput).toHaveAttribute('type', 'hidden');
        expect(hiddenInput).toHaveAttribute('name', 'articleId');
    });

    it('テキストエリアにユーザー入力が反映される', () => {
        renderWithMock();

        const textarea = screen.getByRole('textbox');
        fireEvent.change(textarea, {
            target: {
                value: 'テストコメントです'
            }
        });

        expect(textarea).toHaveValue('テストコメントです');
    });

    it('フォーム送信時に handleSubmit が1回だけ、イベントオブジェクトを受け取って呼ばれる', () => {
        renderWithMock();

        const form = screen.getByRole('form');
        fireEvent.submit(form);

        expect(mockHandleSubmit).toHaveBeenCalledTimes(1);
        expect(mockHandleSubmit).toHaveBeenCalledWith(expect.any(Object));
    });

    it('送信ボタン押下で handleSubmit が呼ばれる', () => {
        renderWithMock();

        const button = screen.getByRole('button', { name: /送信/i });
        fireEvent.click(button);
        
        expect(mockHandleSubmit).toHaveBeenCalled();
    });

    it('送信中はボタンと textarea が無効化され、ボタンのテキストが「送信中...」になる', () => {
        renderWithMock({ isPending: true });

        const button = screen.getByRole('button', { name: /送信/i });
        expect(button).toBeDisabled();
        expect(button).toHaveAttribute('aria-busy', 'true');
        expect(button).toHaveTextContent('送信中...');

        const textarea = screen.getByRole('textbox');
        expect(textarea).toBeDisabled();
    });

    it('エラーがない場合、エラーメッセージが表示されず、aria属性が正しく設定されている', () => {
        renderWithMock();

        const alert = screen.queryByRole('alert');
        expect(alert).not.toBeInTheDocument();

        const textarea = screen.getByRole('textbox');
        expect(textarea).toHaveAttribute('aria-invalid', 'false');
        expect(textarea).not.toHaveAttribute('aria-describedby');
    });

    it('エラーがある場合、エラーメッセージが表示され、aria属性が正しく設定される', () => {
        renderWithMock({ error: 'コメントは必須です' });

        const alert = screen.getByRole('alert');
        expect(alert).toHaveTextContent('コメントは必須です');
        expect(alert).toHaveAttribute('id', 'comment-error');

        const textarea = screen.getByRole('textbox');
        expect(textarea).toHaveAttribute('aria-invalid', 'true');
        expect(textarea).toHaveAttribute('aria-describedby', 'comment-error');
    });
});
