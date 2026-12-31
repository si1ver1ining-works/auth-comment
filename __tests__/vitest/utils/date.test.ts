import { formatDateToJp } from '@/utils/date';

describe('formatDateToJp', () => {
    it('不正な日付文字列や空文字の場合、「Invalid Date」を返す', () => {
        const invalidInputs = ['invalid-date-string', ''];
        invalidInputs.forEach(input => {
            expect(formatDateToJp(input)).toBe('Invalid Date');
        });
    });

    test.each([
        ['2025-07-24T00:00:00Z', '2025/07/24'],
        ['2023-01-01T12:00:00Z', '2023/01/01'],
        ['1999-12-31', '1999/12/31'],
        ['2000-02-29T00:00:00Z', '2000/02/29']
    ])('日付文字列 %s を正しく %s にフォーマットできる', (input, expected) => {
        expect(formatDateToJp(input)).toBe(expected);
    });
});
