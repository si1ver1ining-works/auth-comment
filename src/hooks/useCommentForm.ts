'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition, useCallback } from 'react';

interface ActionResult {
    success?: boolean;
    error?: string;
}

export function useCommentForm(
    commentAction: (formData: FormData) => Promise<ActionResult>,
    onSuccess?: () => void
) {
    const router = useRouter();
    const formRef = useRef<HTMLFormElement>(null);
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const handleSubmit = useCallback(async (formData: FormData) => {
        setError(null);
        startTransition(async () => {
            const result = await commentAction(formData);

            if (result?.error) {
                setError(result.error);
                return;
            }

            router.refresh();
            if (onSuccess) onSuccess();
        });
    }, [commentAction, router, onSuccess]);

    return { formRef, error, isPending, handleSubmit };
}
