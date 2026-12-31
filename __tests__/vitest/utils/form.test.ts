import { getFormDataValue } from '@/utils/form';

let formData: FormData;

beforeEach(() => {
    formData = new FormData();
});

describe('getFormDataValue', () => {
    it('キーに対して値が存在する場合、値を正常に取得して返す', () => {
        formData.set('key', 'value');

        const result = getFormDataValue(formData, 'key');
        expect(result).toEqual({ ok: true, data: 'value' });
    });

    it('キーが存在しないかつ required=false の場合、空文字で正常に返す', () => {
        const result = getFormDataValue(formData, 'missing-key');
        expect(result).toEqual({ ok: true, data: '' });
    });

    it('キーが存在しないかつ required=true の場合、エラーメッセージを返す', () => {
        const result = getFormDataValue(formData, 'key', true);
        expect(result).toEqual({ ok: false, error: 'keyが見つかりません。' });
    });

    it('キーが存在するが値が空文字で required=true の場合、エラーメッセージを返す', () => {
        formData.set('key', '');

        const result = getFormDataValue(formData, 'key', true);
        expect(result).toEqual({ ok: false, error: 'keyが見つかりません。' });
    });
});
