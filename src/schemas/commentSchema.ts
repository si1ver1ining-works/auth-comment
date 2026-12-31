import { z } from 'zod';

export const commentSchema = z.object({
    body: z.string({
    required_error: 'コメント内容を入力してください。'
    })
        .min(1, 'コメント内容を入力してください。')
        .max(1000, 'コメントは1000文字以内で入力してください。'),
    articleId: z.string()
        .min(1, '記事IDが指定されていません。')
});

export const createCommentSchema = commentSchema.pick({
    body: true,
    articleId: true
});

export const updateCommentSchema = commentSchema.pick({
    body: true
});

export type CommentFormData = z.infer<typeof commentSchema>;
export type CreateCommentFormData = z.infer<typeof createCommentSchema>;
export type UpdateCommentFormData = z.infer<typeof updateCommentSchema>;
