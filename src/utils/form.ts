/**
 * FormDataから値を取得し、バリデーションを行う
 */
export function getFormDataValue(
    formData: FormData, 
    key: string, 
    required = false
): { ok: true; data: string } | { ok: false; error: string } {
    const value = formData.get(key)?.toString() ?? '';
    if (required && !value) {
        return { ok: false, error: `${key}が見つかりません。` };
    }
    return { ok: true, data: value };
}
