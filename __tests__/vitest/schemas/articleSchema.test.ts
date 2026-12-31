import { type Article, type ArticleListResponse, articleSchema, articlesSchema } from '@/schemas/articleSchema';
import articlesData from '@/data/articles.json';

const singleArticleData: Article = articlesData.contents[0];
const validateArticleData = (overrides?: Partial<Article>) => {
    return articleSchema.safeParse({ ...singleArticleData, ...overrides });
}

const multiArticleData: ArticleListResponse = articlesData;
const validateArticlesData = (overrides?: Partial<ArticleListResponse>) => {
    return articlesSchema.safeParse({ ...multiArticleData, ...overrides });
}

describe('articleSchema', () => {
    it('正しい記事データはバリデーションに成功する', () => {
        const result = validateArticleData();
        expect(result.success).toBe(true);
    });

    test.each([['id', ''], ['title', ''], ['body', '']] as const)(
        '必須フィールド %s が空文字列の場合、バリデーションに失敗する', (field, value) => {
            const result = validateArticleData({ [field]: value });
            expect(result.success).toBe(false);
            expect(result.error?.format()[field]?._errors?.length).toBeGreaterThan(0);
        }
    );
});

describe('articlesSchema', () => {
    it('正しい articles 配列はバリデーションに成功する', () => {
        const result = validateArticlesData();
        expect(result.success).toBe(true);
    });

    it('contents が空配列でもバリデーションに成功する', () => {
        const result = validateArticlesData({ contents: [] });
        expect(result.success).toBe(true);
    });

    it('contents の中に不正な記事が含まれている場合、バリデーションに失敗する', () => {
        const invalidContents = [
            {
                id: 'article-1',
                title: 'テストタイトル1',
                body: '本文の内容です。'
            },
            {
                id: '',
                title: '',
                body: ''
            }
        ];
        const result = validateArticlesData({ contents: invalidContents });
        expect(result.success).toBe(false);
    });

    it('contents フィールドが未定義の場合、バリデーションに失敗する', () => {
        const result = articlesSchema.safeParse({});
        expect(result.success).toBe(false);
    });
});
