import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import type { Session } from 'next-auth';
import type { Role } from '@prisma/client';
import type { CommentWithUser } from '@/types/comment';
import { useCommentForm } from '@/hooks/useCommentForm';
import { updateCommentAction, deleteCommentAction } from '@/app/actions/comments';
import CommentItem from '@/app/components/comments/CommentItem';
import { mockUsers } from '../../../__mocks__/users';
import { sampleComments } from '../../../__data__/samples';

interface MockCommentForm {
    formRef: { current: null };
    error: string | null;
    isPending: boolean;
    handleSubmit: ReturnType<typeof vi.fn>;
}

vi.mock('@/hooks/useCommentForm');

vi.mock('@/utils/date', () => ({
    formatDateToJp: (dateStr: string) => `Formatted(${dateStr})`
}));

const mockedUseCommentForm = vi.mocked(useCommentForm);

const createMockCommentForm = (overrides = {}): MockCommentForm => ({
    formRef: { current: null },
    error: null,
    isPending: false,
    handleSubmit: vi.fn(),
    ...overrides
});

const loginAs = (role: Role = 'USER', userIndex = 0): Session => {
    const users = mockUsers.filter(u => u.role === role);
    const user = users[userIndex];

    return {
        user: {
            id: user.id,
            name: user.name ?? '',
            email: user.email ?? '',
            role: user.role
        },
        expires: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()
    };
};

const setupDefaultMocks = () => {
    mockedUseCommentForm.mockReturnValue(createMockCommentForm());
};

const setupMocksByAction = (mockConfig: {
    edit?: Partial<MockCommentForm>;
    delete?: Partial<MockCommentForm>;
}) => {
    const editMock = createMockCommentForm(mockConfig.edit);
    const deleteMock = createMockCommentForm(mockConfig.delete);

    mockedUseCommentForm.mockImplementation((action) => {
        if (action === updateCommentAction) return editMock;
        if (action === deleteCommentAction) return deleteMock;
        return createMockCommentForm();
    });
};

const setupEditFormMock = (overrides = {}) => {
    setupMocksByAction({ edit: overrides }); 
};

const setupDeleteFormMock = (overrides = {}) => {
    setupMocksByAction({ delete: overrides });
};

const renderWithProps = (
    comment: CommentWithUser = sampleComments[0], // サンプルコメント1件目
    session: Session | null = loginAs('USER') // コメント所有者がログインした状態
) => {
    render(<CommentItem comment={comment} session={session} />);
};

beforeEach(() => {
    vi.clearAllMocks();
    setupDefaultMocks();
});

describe('CommentItem', () => {
    it('コメントが存在する場合、ユーザー名・日時・本文を表示する', () => {
        renderWithProps(sampleComments[0], null);

        const userName = screen.getByText(sampleComments[0].user.name!);
        const date = screen.getByText(/^Formatted/);
        const body = screen.getByText(sampleComments[0].body);

        expect(userName).toBeInTheDocument();
        expect(date).toBeInTheDocument();
        expect(body).toBeInTheDocument();
    });

    it('time要素に ISO8601 形式の dateTime 属性が設定されている', () => {
        renderWithProps(sampleComments[0], null);

        const time = screen.getByText(/^Formatted/).closest('time')!;
        const dateTime = time.getAttribute('dateTime');

        expect(dateTime).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    it('未ログインの場合、編集・削除ボタンを表示しない', () => {
        renderWithProps(sampleComments[0], null);

        const editButton = screen.queryByRole('button', { name: '編集' });
        const deleteButton = screen.queryByRole('button', { name: '削除' });

        expect(editButton).not.toBeInTheDocument();
        expect(deleteButton).not.toBeInTheDocument();
    });

    it('管理者の場合、全コメントの編集・削除ボタンを表示する', () => {
        renderWithProps(sampleComments[0], loginAs('ADMIN'));

        const editButton = screen.getByRole('button', { name: '編集' });
        const deleteButton = screen.getByRole('button', { name: '削除' });

        expect(editButton).toBeInTheDocument();
        expect(deleteButton).toBeInTheDocument();
    });

    it('コメント所有者の場合、編集・削除ボタンを表示する', () => {
        renderWithProps();

        const editButton = screen.getByRole('button', { name: '編集' });
        const deleteButton = screen.getByRole('button', { name: '削除' });

        expect(editButton).toBeInTheDocument();
        expect(deleteButton).toBeInTheDocument();
    });

    it('他ユーザーの場合、編集・削除ボタンを表示しない', () => {
        renderWithProps(sampleComments[0], loginAs('USER', 1));

        const editButton = screen.queryByRole('button', { name: '編集' });
        const deleteButton = screen.queryByRole('button', { name: '削除' });

        expect(editButton).not.toBeInTheDocument();
        expect(deleteButton).not.toBeInTheDocument();
    });
});

describe('EditForm', () => {
    const openEditForm = () => {
        const editButton = screen.getByRole('button', { name: '編集' });
        fireEvent.click(editButton);
    };

    const cancelEditForm = () => {
        const cancelButton = screen.getByRole('button', { name: 'キャンセル' });
        fireEvent.click(cancelButton);
    };

    const saveEditForm = () => {
        const saveButton = screen.getByRole('button', { name: '保存' });
        fireEvent.click(saveButton);
    };

    it('編集フォームのテキストエリアに初期値が表示される', () => {
        renderWithProps();
        openEditForm();

        const textarea = screen.getByDisplayValue(sampleComments[0].body);
        expect(textarea).toBeInTheDocument();
    });

    it('編集フォームの hidden commentId に正しい ID と属性が設定される', () => {
        renderWithProps();
        openEditForm();

        const hidden: HTMLInputElement = screen.getByDisplayValue(sampleComments[0].id);
        expect(hidden).toBeInTheDocument();
        expect(hidden.type).toBe('hidden');
        expect(hidden.name).toBe('commentId');
    });

    it('編集フォームのキャンセルを押下した場合、編集フォームを閉じて元のコメント本文が表示される', () => {
        renderWithProps();
        openEditForm();

        const textarea: HTMLTextAreaElement = screen.getByDisplayValue(sampleComments[0].body);
        fireEvent.change(textarea, {
            target: { value: '編集済コメント' }
        });
        expect(textarea).toHaveValue('編集済コメント');

        cancelEditForm();

        const saveButton = screen.queryByRole('button', { name: '保存' });
        const bodyText = screen.getByText(sampleComments[0].body);

        expect(saveButton).not.toBeInTheDocument();
        expect(bodyText).toBeInTheDocument();
    });

    it('編集フォームの保存ボタンを押下した場合、handleSubmit がオブジェクト形式の引数で 1度呼び出される', async () => {
        const mockHandleSubmit = vi.fn();
        setupEditFormMock({ handleSubmit: mockHandleSubmit });

        renderWithProps();
        openEditForm();

        const textarea: HTMLTextAreaElement = screen.getByDisplayValue(sampleComments[0].body);
        fireEvent.change(textarea, {
            target: { value: '編集済コメント' }
        });
        expect(textarea).toHaveValue('編集済コメント');

        saveEditForm();

        await waitFor(() => {
            expect(textarea).toHaveValue('編集済コメント');
            expect(mockHandleSubmit).toHaveBeenCalledTimes(1);
            expect(mockHandleSubmit).toHaveBeenCalledWith(expect.any(Object));
        });
    });

    it('保存処理中の場合、編集フォームの保存・キャンセル・テキストエリアが無効化される', () => {
        setupEditFormMock({ isPending: true });

        renderWithProps();
        openEditForm();
        // saveEditForm() は呼ばず、「isPending=true」で保存ボタン押下後の状態をシミュレート

        const saveButton = screen.getByRole('button', { name: '保存' });
        const cancelButton = screen.getByRole('button', { name: 'キャンセル' });
        const textarea = screen.getByRole('textbox');

        expect(saveButton).toBeDisabled();
        expect(cancelButton).toBeDisabled();
        expect(textarea).toBeDisabled();
    });

    it('エラーがある場合、編集フォームにエラーメッセージを表示する', () => {
        setupEditFormMock({ error: '更新エラーです' });

        renderWithProps();
        openEditForm();

        const errorMessage = screen.getByText('更新エラーです');
        expect(errorMessage).toBeInTheDocument();
    });

    it('エラーがない場合、編集フォームにエラーメッセージが表示されない', () => {
        setupEditFormMock({ error: null });

        renderWithProps();
        openEditForm();

        const errorMessage = screen.queryByText(/更新エラー/);
        expect(errorMessage).not.toBeInTheDocument();
    });
});

describe('DeleteForm', () => {
    const clickDeleteButton = () => {
        const deleteButton = screen.getByRole('button', { name: '削除' });
        fireEvent.click(deleteButton);
    };

    it('削除ボタンを押下した場合、handleSubmit がオブジェクト形式の引数で 1度呼び出される', async () => {
        const mockHandleSubmit = vi.fn();
        setupDeleteFormMock({ handleSubmit: mockHandleSubmit });

        renderWithProps();
        clickDeleteButton();

        await waitFor(() => {
            expect(mockHandleSubmit).toHaveBeenCalledTimes(1);
            expect(mockHandleSubmit).toHaveBeenCalledWith(expect.any(Object));
        });
    });

    it('削除処理中の場合、削除ボタンが無効化される', () => {
        setupDeleteFormMock({ isPending: true });

        renderWithProps();
        // clickDeleteButton() は呼ばず、「isPending=true」で削除ボタン押下後の状態をシミュレート

        const deleteButton = screen.getByRole('button', { name: '削除' });
        expect(deleteButton).toBeDisabled();
    });

    it('削除ボタン押下時にエラーがある場合、エラーメッセージが表示される', () => {
        setupDeleteFormMock({ error: '削除エラーです' });

        renderWithProps();

        const errorMessage = screen.getByText('削除エラーです');
        expect(errorMessage).toBeInTheDocument();
    });

    it('削除ボタン押下時にエラーがない場合、エラーメッセージは表示されない', () => {
        setupDeleteFormMock({ error: null });

        renderWithProps();

        const errorMessage = screen.queryByText(/削除エラー/);
        expect(errorMessage).not.toBeInTheDocument();
    });
});
