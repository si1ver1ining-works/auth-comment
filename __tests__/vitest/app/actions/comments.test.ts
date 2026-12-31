import { revalidatePath } from 'next/cache';
import type { Session } from 'next-auth';
import type { Role, Comment } from '@prisma/client';
import { getAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { createCommentAction, updateCommentAction, deleteCommentAction } from '@/app/actions/comments';
import articlesData from '@/data/articles.json';
import { mockUsers } from '../../__mocks__/users';

vi.mock('next/cache', () => ({
    revalidatePath: vi.fn()
}));

vi.mock('@/lib/auth', () => ({
    getAuthSession: vi.fn()
}));

vi.mock('@/lib/prisma', () => ({
    default: {
        comment: {
            findUnique: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn()
        }
    }
}));

const mockRevalidatePath = vi.mocked(revalidatePath);
const mockGetAuthSession = vi.mocked(getAuthSession);
const mockPrisma = vi.mocked(prisma, true);
const mockFindUnique = mockPrisma.comment.findUnique;
const mockCreate = mockPrisma.comment.create;
const mockUpdate = mockPrisma.comment.update;
const mockDelete = mockPrisma.comment.delete;

const loginAs = (role: Role = 'USER', userIndex = 0): Session => {
    const users = mockUsers.filter(u => u.role === role);
    const user = users[userIndex];

    return {
        user: {
            id: user?.id ?? '',
            name: user?.name ?? '',
            email: user?.email ?? '',
            role: user.role
        },
        expires: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()
    };
};

const createFormData = (fields: Record<string, string>): FormData => {
    const formData = new FormData();
    Object.entries(fields).forEach(([key, value]) => formData.append(key, value));

    return formData;
};

const createMockComment = (userId: string): Comment => ({
    id: 'comment-1',
    body: 'テストコメント',
    articleId: articlesData.contents[0].id,
    userId,
    createdAt: new Date(),
    updatedAt: new Date()
});

beforeEach(() => {
    vi.clearAllMocks();
});

describe('createCommentAction', () => {
    it('正常に作成できた場合、成功を返し revalidatePath が呼ばれる', async () => {
        const session = loginAs();
        mockGetAuthSession.mockResolvedValue(session);

        const articleId = articlesData.contents[0].id;
        const formData = createFormData({
            body: 'test',
            articleId: articleId
        });
        const result = await createCommentAction(formData);

        expect(result).toEqual({ success: true });
        expect(mockCreate).toHaveBeenCalled();
        expect(mockRevalidatePath).toHaveBeenCalledWith(`/articles/${articleId}`);
    });

    it('ログインしていない場合、エラーを返す', async () => {
        mockGetAuthSession.mockResolvedValue(null);

        const articleId = articlesData.contents[0].id;
        const formData = createFormData({
            body: 'test',
            articleId: articleId
        });
        const result = await createCommentAction(formData);

        expect(result).toHaveProperty('error');
    });

    it('body が空の場合、バリデーションエラーを返す', async () => {
        const session = loginAs();
        mockGetAuthSession.mockResolvedValue(session);

        const articleId = articlesData.contents[0].id;
        const formData = createFormData({
            body: '',
            articleId: articleId
        });
        const result = await createCommentAction(formData);

        expect(result).toHaveProperty('error');
    });
});

describe('updateCommentAction', () => {
    it('所有者が更新した場合、成功を返し revalidatePath が呼ばれる', async () => {
        const session = loginAs();
        mockGetAuthSession.mockResolvedValue(session);

        const comment = createMockComment(session.user.id);
        mockFindUnique.mockResolvedValue(comment);

        const formData = createFormData({
            body: 'update',
            commentId: comment.id
        });
        const result = await updateCommentAction(formData);

        expect(result).toEqual({ success: true });
        expect(mockUpdate).toHaveBeenCalledWith({
            where: { id: comment.id },
            data: { body: 'update' }
        });
        expect(mockRevalidatePath).toHaveBeenCalledWith(`/articles/${comment.articleId}`);
    });

    it('管理者が他人のコメントを更新した場合、成功を返し revalidatePath が呼ばれる', async () => {
        const adminSession = loginAs('ADMIN');
        mockGetAuthSession.mockResolvedValue(adminSession);

        const comment = createMockComment('other-user');
        mockFindUnique.mockResolvedValue(comment);

        const formData = createFormData({
            body: 'updated by admin',
            commentId: comment.id
        });
        const result = await updateCommentAction(formData);

        expect(result).toEqual({ success: true });
        expect(mockUpdate).toHaveBeenCalledWith({
            where: { id: comment.id },
            data: { body: 'updated by admin' }
        });
        expect(mockRevalidatePath).toHaveBeenCalledWith(`/articles/${comment.articleId}`);
    });

    it('ログインしていない場合、エラーを返す', async () => {
        mockGetAuthSession.mockResolvedValue(null);

        const formData = new FormData();
        const result = await updateCommentAction(formData);

        expect(result).toHaveProperty('error');
    });

    it('body が空の場合、バリデーションエラーを返す', async () => {
        const session = loginAs();
        mockGetAuthSession.mockResolvedValue(session);

        const formData = createFormData({
            body: '',
            commentId: 'comment-1'
        });
        const result = await updateCommentAction(formData);

        expect(result).toHaveProperty('error');
    });

    it('commentId が未入力の場合、エラーを返す', async () => {
        const session = loginAs();
        mockGetAuthSession.mockResolvedValue(session);

        const formData = createFormData({
            body: 'update'
        });
        const result = await updateCommentAction(formData);

        expect(result).toHaveProperty('error');
    });

    it('対象コメントが存在しない場合、エラーを返す', async () => {
        const session = loginAs();
        mockGetAuthSession.mockResolvedValue(session);

        mockFindUnique.mockResolvedValue(null);

        const formData = createFormData({
            body: 'update',
            commentId: 'non-existent-comment-id'
        });
        const result = await updateCommentAction(formData);

        expect(result).toHaveProperty('error');
    });

    it('権限がない場合、エラーを返す', async () => {
        const session = loginAs();
        mockGetAuthSession.mockResolvedValue(session);

        const comment = createMockComment('other-user');
        mockFindUnique.mockResolvedValue(comment);

        const formData = createFormData({
            body: 'update',
            commentId: comment.id
        });
        const result = await updateCommentAction(formData);

        expect(result).toHaveProperty('error');
    });
});

describe('deleteCommentAction', () => {
    it('所有者が正常に削除した場合、成功を返し revalidatePath が呼ばれる', async () => {
        const session = loginAs();
        mockGetAuthSession.mockResolvedValue(session);

        const comment = createMockComment(session.user.id);
        mockFindUnique.mockResolvedValue(comment);

        const formData = createFormData({
            commentId: comment.id
        });
        const result = await deleteCommentAction(formData);

        expect(result).toEqual({ success: true });
        expect(mockDelete).toHaveBeenCalledWith({
            where: { id: comment.id }
        });
        expect(mockRevalidatePath).toHaveBeenCalledWith(`/articles/${comment.articleId}`);
    });

    it('管理者が他人のコメントを削除した場合、成功を返し revalidatePath が呼ばれる', async () => {
        const adminSession = loginAs('ADMIN');
        mockGetAuthSession.mockResolvedValue(adminSession);

        const comment = createMockComment('other-user');
        mockFindUnique.mockResolvedValue(comment);

        const formData = createFormData({
            commentId: comment.id
        });
        const result = await deleteCommentAction(formData);

        expect(result).toEqual({ success: true });
        expect(mockDelete).toHaveBeenCalledWith({
            where: { id: comment.id }
        });
        expect(mockRevalidatePath).toHaveBeenCalledWith(`/articles/${comment.articleId}`);
    });

    it('ログインしていない場合、エラーを返す', async () => {
        mockGetAuthSession.mockResolvedValue(null);

        const formData = new FormData();
        const result = await deleteCommentAction(formData);

        expect(result).toHaveProperty('error');
    });

    it('commentId が未入力の場合、エラーを返す', async () => {
        const session = loginAs();
        mockGetAuthSession.mockResolvedValue(session);

        const formData = createFormData({});
        const result = await deleteCommentAction(formData);

        expect(result).toHaveProperty('error');
    });

    it('対象コメントが存在しない場合、エラーを返す', async () => {
        const session = loginAs();
        mockGetAuthSession.mockResolvedValue(session);

        mockFindUnique.mockResolvedValue(null);

        const formData = createFormData({
            commentId: 'non-existent-comment-id'
        });
        const result = await deleteCommentAction(formData);

        expect(result).toHaveProperty('error');
    });

    it('権限がない場合、エラーを返す', async () => {
        const session = loginAs();
        mockGetAuthSession.mockResolvedValue(session);

        const comment = createMockComment('other-user');
        mockFindUnique.mockResolvedValue(comment);

        const formData = createFormData({
            commentId: comment.id
        });
        const result = await deleteCommentAction(formData);

        expect(result).toHaveProperty('error');
    });
});
