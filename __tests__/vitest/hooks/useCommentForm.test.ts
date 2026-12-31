import { renderHook, act } from '@testing-library/react';
import { useCommentForm } from '@/hooks/useCommentForm';

const mockCommentAction = vi.fn();
const mockOnSuccess = vi.fn();
const mockRefresh = vi.fn();

vi.mock('next/navigation', () => ({
    useRouter: () => ({
        refresh: mockRefresh
    })
}));

const renderUseCommentForm = (
    action: typeof mockCommentAction = mockCommentAction,
    onSuccess?: typeof mockOnSuccess
) => {
    return renderHook(() => useCommentForm(action, onSuccess));
};

const actHandleSubmit = async (
    result: ReturnType<typeof renderUseCommentForm>['result'],
    formData = new FormData()
) => {
    await act(async () => {
        await result.current.handleSubmit(formData);
    });
};

beforeEach(() => {
    vi.clearAllMocks();
});

describe('useCommentForm', () => {
    it('初期状態で error は null、isPending は false を返す', () => {
        const { result } = renderUseCommentForm();
        expect(result.current.error).toBeNull();
        expect(result.current.isPending).toBe(false);
        expect(typeof result.current.handleSubmit).toBe('function');
    });

    it('コメント送信に成功した場合、onSuccess を呼び error を持たない', async () => {
        mockCommentAction.mockResolvedValue({ success: true });

        const { result } = renderUseCommentForm(mockCommentAction, mockOnSuccess);
        await actHandleSubmit(result);

        expect(mockCommentAction).toHaveBeenCalled();
        expect(mockRefresh).toHaveBeenCalled();
        expect(mockOnSuccess).toHaveBeenCalled();
        expect(result.current.error).toBeNull();
    });

    it('onSuccess が 未定義 の場合でも handleSubmit がクラッシュせずに動作する', async () => {
        mockCommentAction.mockResolvedValue({ success: true });

        const { result } = renderUseCommentForm(mockCommentAction);
        await actHandleSubmit(result);

        expect(mockCommentAction).toHaveBeenCalled();
        expect(mockRefresh).toHaveBeenCalled();
        expect(result.current.error).toBeNull();
    });

    it('コメント送信に失敗した場合、エラーメッセージがセットされページ更新は行われない', async () => {
        const errorMsg = 'コメント送信失敗';
        mockCommentAction.mockResolvedValue({ error: errorMsg });

        const { result } = renderUseCommentForm(mockCommentAction);
        await actHandleSubmit(result);

        expect(mockCommentAction).toHaveBeenCalled();
        expect(mockRefresh).not.toHaveBeenCalled();
        expect(result.current.error).toBe(errorMsg);
    });

    it('送信中は isPending が true になり、完了後 false に戻る', async () => {
        let resolvePromise: () => void;
        const promise = new Promise<void>((resolve) => {
            resolvePromise = resolve;
        });

        mockCommentAction.mockImplementation(() => promise);
        const { result } = renderUseCommentForm(mockCommentAction);

        await act(async () => { result.current.handleSubmit(new FormData()) });
        expect(result.current.isPending).toBe(true);

        await act(async () => {
            resolvePromise();
            await promise;
        });
        expect(result.current.isPending).toBe(false);
    });
});
