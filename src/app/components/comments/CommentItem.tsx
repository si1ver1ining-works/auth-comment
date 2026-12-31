'use client';

import React, { useState } from 'react';
import styled from '@emotion/styled';
import type { CommentItemProps } from '@/types/comment';
import { useCommentForm } from '@/hooks/useCommentForm';
import { formatDateToJp } from '@/utils/date';
import { updateCommentAction, deleteCommentAction } from '@/app/actions/comments';

interface EditFormProps {
    commentId: string;
    initialValue: string;
    onCancel: () => void;
}

interface DeleteFormProps {
    commentId: string;
}

const CommentItemWrapper = styled.li`
    margin-bottom: 1rem;
    padding: 0.75rem 1rem;
    border: solid 1px #e0e0e0;
    border-radius: 6px;
    background: #f9f9f9;
    color: #444;
    font-size: 0.95rem;
    line-height: 1.6;
`;

const CommentHeader = styled.div`
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.25rem;
    color: #666;
    font-weight: bold;
    font-size: 0.9rem;
`;

const CommentBodyBase = `
    display: block;
    width: 100%;
    border-radius: 4px;
    color: #444;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    font-size: 0.95rem;
    line-height: 1.8;
`;

const CommentBody = styled.p`
    ${CommentBodyBase}
    margin: 0;
    white-space: pre-wrap;
`;

const EditTextarea = styled.textarea`
    ${CommentBodyBase}
    min-height: 100px;
    box-sizing: border-box;
    margin: 0;
    padding: 0.5rem 1rem;
    border: solid 1px gray;
    resize: vertical;
    outline: none;
    background-color: #fff;
    white-space: pre-wrap;
`;

const ButtonGroup = styled.div`
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
    margin-top: 0.5rem;
`;

const Button = styled.button`
    padding: 0.2rem 0.6rem;
    border: solid 1px gray;
    border-radius: 4px;
    transition: background-color 0.2s ease;
    font-size: 0.85rem;
    cursor: pointer;
    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
`;

const SaveButton = styled(Button)`
    background-color: #1976d2;
    color: white;
    &:hover:not(:disabled) {
        background-color: #1565c0;
    }
`;

const CancelButton = styled(Button)`
    background-color: #e0e0e0;
    color: #444;
    &:hover:not(:disabled) {
        background-color: #c7c7c7;
    }
`;

const EditButton = styled(Button)`
    background-color: #e0e0e0;
    color: #444;
    &:hover:not(:disabled) {
        background-color: #c7c7c7;
    }
`;

const DeleteButton = styled(Button)`
    background-color: #f44336;
    color: white;
    &:hover:not(:disabled) {
        background-color: #d32f2f;
    }
`;

const InlineForm = styled.form`
    display: inline;
`;

const ErrorMessage = styled.p`
    margin: 0.3rem 0 0 0;
    color: red;
    font-size: 0.85rem;
`;

function EditForm({ commentId, initialValue, onCancel }: EditFormProps) {
    const [editValue, setEditValue] = useState(initialValue);
    const {
        formRef,
        error,
        isPending,
        handleSubmit
    } = useCommentForm(updateCommentAction, onCancel);

    const onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setEditValue(e.target.value);
    };

    return (
        <form action={handleSubmit} ref={formRef}>
            <input type="hidden" name="commentId" value={commentId} />
            <EditTextarea
                name="body"
                value={editValue}
                disabled={isPending}
                onChange={onChange}
            />
            {error && <ErrorMessage role="alert" aria-live="polite">{error}</ErrorMessage>}
            <ButtonGroup>
                <SaveButton type="submit" disabled={isPending}>保存</SaveButton>
                <CancelButton type="button" disabled={isPending} onClick={onCancel}>キャンセル</CancelButton>
            </ButtonGroup>
        </form>
    );
}

function DeleteForm({ commentId }: DeleteFormProps) {
    const {
        formRef,
        error,
        isPending,
        handleSubmit
    } = useCommentForm(deleteCommentAction);

    return (
        <InlineForm action={handleSubmit} ref={formRef}>
            <input type="hidden" name="commentId" value={commentId} />
            <DeleteButton type="submit" disabled={isPending}>削除</DeleteButton>
            {error && <ErrorMessage role="alert" aria-live="polite">{error}</ErrorMessage>}
        </InlineForm>
    );
}

export function CommentItem({ comment, session }: CommentItemProps) {
    const [isEditing, setIsEditing] = useState(false);
    const isOwnerOrAdmin = Boolean(session && (session.user.role === 'ADMIN' || session.user.name === comment.user.name));

    const onEditClick = () => setIsEditing(true);
    const onCancelClick = () => setIsEditing(false);
    const createdAtDate = comment.createdAt instanceof Date ? comment.createdAt : new Date(comment.createdAt);
    const createdAtIso = createdAtDate.toISOString();

    return (
        <CommentItemWrapper>
            <CommentHeader>
                <span>{comment.user.name}</span>
                <time dateTime={createdAtIso}>{formatDateToJp(createdAtIso)}</time>
            </CommentHeader>
            {isEditing ? (
                <EditForm
                    commentId={comment.id}
                    initialValue={comment.body}
                    onCancel={onCancelClick}
                />
            ) : (
                <>
                    <CommentBody>{comment.body}</CommentBody>
                    {isOwnerOrAdmin && (
                        <ButtonGroup>
                            <EditButton type="button" onClick={onEditClick}>編集</EditButton>
                            <DeleteForm commentId={comment.id} />
                        </ButtonGroup>
                    )}
                </>
            )}
        </CommentItemWrapper>
    );
}

const MemoizedCommentItem = React.memo(CommentItem);
export default MemoizedCommentItem;
