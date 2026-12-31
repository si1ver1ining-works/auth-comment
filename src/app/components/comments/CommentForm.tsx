'use client';

import styled from '@emotion/styled';
import type { ArticleProps } from '@/types/article';
import { useCommentForm } from '@/hooks/useCommentForm';
import { createCommentAction } from '@/app/actions/comments';

const Form = styled.form`
    display: flex;
    flex-direction: column;
    margin-top: 2rem;
`;

const Label = styled.label`
    margin-bottom: 1rem;
    font-weight: bold;
`;

const Textarea = styled.textarea`
    min-height: 150px;
    box-sizing: border-box;
    margin-bottom: 1rem;
    padding: 0.75rem 1rem;
    border: solid 1px #ccc;
    border-radius: 4px;
    resize: vertical;
    font-size: 1rem;
    line-height: 1.8;
`;

const Button = styled.button<{ disabled?: boolean }>`
    align-self: flex-start;
    padding: calc(0.5rem * 0.8) calc(1.25rem * 0.8);
    border: none;
    border-radius: 4px;
    background-color: ${({ disabled }) => (disabled ? '#aaa' : '#0070f3')};
    color: white;
    font-size: calc(1rem * 0.8);
    cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};
    @media all and (min-width: 480px) {
        padding: 0.5rem 1.25rem;
        font-size: 1rem;
    }
    &:hover {
        background-color: ${({ disabled }) => (disabled ? '#aaa' : '#005bb5')};
    }
`;

const ErrorMsg = styled.p`
    margin-top: -0.5rem;
    margin-bottom: 1rem;
    color: #e00;
    font-size: 0.875rem;
`;

export default function CommentForm({ articleId }: ArticleProps) {
    const { formRef, error, isPending, handleSubmit } = useCommentForm(createCommentAction);

    return (
        <Form
            action={handleSubmit}
            noValidate
            role="form"
            aria-live="polite"
            aria-relevant="additions"
            ref={formRef}
        >
            <Label htmlFor="comment">コメントを投稿する</Label>
            {error && <ErrorMsg id="comment-error" role="alert" aria-live="polite">{error}</ErrorMsg>}
            <Textarea
                id="comment"
                name="body"
                required
                minLength={1}
                maxLength={1000}
                disabled={isPending}
                aria-invalid={!!error}
                aria-describedby={error ? 'comment-error' : undefined}
            />
            <input type="hidden" name="articleId" value={articleId} />
            <Button type="submit" disabled={isPending} aria-busy={isPending}>
                {isPending ? '送信中...' : '送信'}
            </Button>
        </Form>
    );
}
