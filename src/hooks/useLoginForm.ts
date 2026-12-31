'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { type LoginFormData, loginSchema } from '@/schemas/loginSchema';
import { useLogin } from '@/hooks/useLogin';

export function useLoginForm(initialValues: LoginFormData) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [formData, setFormData] = useState<LoginFormData>(initialValues);
    const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof LoginFormData, string>>>({});
    const { executeLogin, loading, error, clearError } = useLogin();

    const validateField = (name: keyof LoginFormData, value: string) => {
        const fieldSchema = loginSchema.shape[name];
        const result = fieldSchema.safeParse(value);

        setFieldErrors(prev => {
            const newErrors = { ...prev };
            if (!result.success) {
                newErrors[name] = result.error.issues[0].message;
            } else {
                delete newErrors[name];
            }
            return newErrors;
        });
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const fieldName = name as keyof LoginFormData;

        setFormData(prev => ({ ...prev, [fieldName]: value }));
        validateField(fieldName, value);

        if (error) {
            clearError();
        }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        const { name } = e.target;
        const fieldName = name as keyof LoginFormData;

        validateField(fieldName, formData[fieldName]);
    };

    const validateForm = () => {
        const result = loginSchema.safeParse(formData);
        if (!result.success) {
            const errors: Partial<Record<keyof LoginFormData, string>> = {};
            result.error.issues.forEach(issue => {
                const fieldName = issue.path[0] as keyof LoginFormData;
                if (!errors[fieldName]) {
                    errors[fieldName] = issue.message;
                }
            });
            setFieldErrors(errors);
            return false;
        }
        setFieldErrors({});
        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        const isValid = validateForm();
        if (!isValid) return;

        const success = await executeLogin(formData.email, formData.password);
        if (success) {
            const returnTo = searchParams.get('returnTo') ?? '/';
            router.push(returnTo);
            router.refresh();
        }
    };

    return { formData, fieldErrors, handleChange, handleBlur, handleSubmit, loading, error };
}
