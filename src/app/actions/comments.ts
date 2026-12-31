'use server';

import { revalidatePath } from 'next/cache';
import type { Session } from 'next-auth';
import type { Comment } from '@prisma/client';
import { createCommentSchema, updateCommentSchema } from '@/schemas/commentSchema';
import { getAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { getFormDataValue } from '@/utils/form';

async function validateAuthSession(): Promise<Session | { error: string }> {
    const session = await getAuthSession();
    if (!session?.user?.id) {
        return { error: 'ログインが必要です。' };
    }
    return session;
}

async function findCommentById(commentId: string): Promise<Comment | { error: string }> {
    const comment = await prisma.comment.findUnique({
        where: { id: commentId }
    });
    if (!comment) {
        return { error: 'コメントが存在しません。' };
    }
    return comment;
}

function validateCommentPermission(session: Session, comment: Comment, action: string): string | null {
    const isAdmin = session.user.role === 'ADMIN';
    const isOwner = session.user.id === comment.userId;
    
    if (!isAdmin && !isOwner) {
        return `このコメントを${action}する権限がありません。`;
    }
    return null;
}

/**
 * コメント作成アクション
 */
export async function createCommentAction(formData: FormData) {
    const session = await validateAuthSession();
    if ('error' in session) return session;

    const body = getFormDataValue(formData, 'body');
    const articleId = getFormDataValue(formData, 'articleId');

    if (!body.ok) return { error: body.error };
    if (!articleId.ok) return { error: articleId.error };
    
    const parsed = createCommentSchema.safeParse({ body: body.data, articleId: articleId.data });
    if (!parsed.success) {
        const firstError = parsed.error.errors[0];
        return { error: firstError.message };
    }
    
    await prisma.comment.create({
        data: {
            body: parsed.data.body,
            articleId: parsed.data.articleId,
            userId: session.user.id
        }
    });

    revalidatePath(`/articles/${parsed.data.articleId}`);
    return { success: true };
}

/**
 * コメント更新アクション
 */
export async function updateCommentAction(formData: FormData) {
    const session = await validateAuthSession();
    if ('error' in session) return session;

    const body = getFormDataValue(formData, 'body');
    const commentId = getFormDataValue(formData, 'commentId', true);

    if (!body.ok) return { error: body.error };
    if (!commentId.ok) return { error: commentId.error };
    
    const parsed = updateCommentSchema.safeParse({ body: body.data });
    if (!parsed.success) {
        const firstError = parsed.error.errors[0];
        return { error: firstError.message };
    }
    
    const comment = await findCommentById(commentId.data);
    if ('error' in comment) return comment;

    const permissionError = validateCommentPermission(session, comment, '編集');
    if (permissionError) return { error: permissionError };
    
    await prisma.comment.update({
        where: { id: commentId.data },
        data: { body: parsed.data.body }
    });

    revalidatePath(`/articles/${comment.articleId}`);
    return { success: true };
}

/**
 * コメント削除アクション
 */
export async function deleteCommentAction(formData: FormData) {
    const session = await validateAuthSession();
    if ('error' in session) return session;

    const commentId = getFormDataValue(formData, 'commentId', true);
    if (!commentId.ok) return { error: commentId.error };
    
    const comment = await findCommentById(commentId.data);
    if ('error' in comment) return comment;

    const permissionError = validateCommentPermission(session, comment, '削除');
    if (permissionError) return { error: permissionError };

    await prisma.comment.delete({
        where: { id: commentId.data }
    });

    revalidatePath(`/articles/${comment.articleId}`);
    return { success: true };
}
