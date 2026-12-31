import { commentSchema, createCommentSchema, updateCommentSchema } from '@/schemas/commentSchema';
import type { SafeParseReturnType } from 'zod';

const defaultCommentData = {
    body: 'これはテストコメントです',
    articleId: 'article-1'
};
const createCommentData = (overrides?: Partial<typeof defaultCommentData>) => ({ ...defaultCommentData, ...overrides });

const defaultUpdateCommentData = {
    body: '更新されたコメント'
};
const createUpdateCommentData = (overrides?: Partial<typeof defaultUpdateCommentData>) => ({ ...defaultUpdateCommentData, ...overrides });

const expectValidationError = <T extends object>(
    result: SafeParseReturnType<T, T>,
    field: keyof T,
    expectedMessage: string
) => {
    expect(result.success).toBe(false);
    if (!result.success) {
        const formatted = result.error.format() as Record<string, { _errors: string[] }>;
        expect(formatted[field as string]?._errors[0]).toBe(expectedMessage);
    }
};

describe('commentSchema', () => {
    it('コメント内容と記事ID が有効な場合、バリデーションを通過する', () => {
        const result = commentSchema.safeParse(createCommentData());
        expect(result.success).toBe(true);
    });

    it('コメント内容が空文字の場合、エラー', () => {
        const result = commentSchema.safeParse(createCommentData({ body: '' }));
        expectValidationError(result, 'body', 'コメント内容を入力してください。');
    });

    it('コメント内容が1001文字以上の場合、エラー', () => {
        const result = commentSchema.safeParse(createCommentData({ body: 'あ'.repeat(1001) }));
        expectValidationError(result, 'body', 'コメントは1000文字以内で入力してください。');
    });

    it('記事ID が空文字の場合、エラー', () => {
        const result = commentSchema.safeParse(createCommentData({ articleId: '' }));
        expectValidationError(result, 'articleId', '記事IDが指定されていません。');
    });
});

describe('createCommentSchema', () => {
    it('body と articleId が有効な場合、バリデーションを通過する', () => {
        const result = createCommentSchema.safeParse(createCommentData());
        expect(result.success).toBe(true);
    });

    it('body が空文字の場合、エラー', () => {
        const result = createCommentSchema.safeParse(createCommentData({ body: '' }));
        expectValidationError(result, 'body', 'コメント内容を入力してください。');
    });

    it('articleId が空文字の場合、エラー', () => {
        const result = createCommentSchema.safeParse(createCommentData({ articleId: '' }));
        expectValidationError(result, 'articleId', '記事IDが指定されていません。');
    });
});

describe('updateCommentSchema', () => {
    it('body が有効な場合、バリデーションを通過する', () => {
        const result = updateCommentSchema.safeParse(createUpdateCommentData());
        expect(result.success).toBe(true);
    });

    it('body が空文字の場合、エラー', () => {
        const result = updateCommentSchema.safeParse(createUpdateCommentData({ body: '' }));
        expectValidationError(result, 'body', 'コメント内容を入力してください。');
    });

    it('body が未定義の場合、エラー', () => {
        const result = updateCommentSchema.safeParse({});
        expectValidationError(result, 'body', 'コメント内容を入力してください。');
    });
});
