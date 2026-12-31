import { type SafeParseReturnType, type ZodIssue, ZodError } from 'zod';
import { type Article, type ArticleListResponse, articlesSchema } from '@/schemas/articleSchema';
import articlesData from '@/data/articles.json';
import * as articles from '@/lib/articles'; // spyOnを使用するため名前空間インポート

beforeEach(() => {
    vi.clearAllMocks();
});

describe('getAllArticles', () => {
    it('全記事データを取得して返す', async () => {
        const result = await articles.getAllArticles();
        expect(result).toEqual(articlesData.contents);
    });

    it('バリデーションに失敗した場合、空配列を返して console.error を出力する', async () => {
        const issues: ZodIssue[] = [
            {
                code: 'custom',
                message: 'dummy issue',
                path: []
            }
        ];
        const mockError = new ZodError(issues);

        const safeParseSpy = vi.spyOn(articlesSchema, 'safeParse').mockReturnValue({
            success: false,
            error: mockError
        } as unknown as SafeParseReturnType<ArticleListResponse, typeof articlesData>);
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        const result = await articles.getAllArticles();

        expect(result).toEqual([]);
        expect(consoleErrorSpy).toHaveBeenCalledWith('記事データのバリデーションに失敗しました: ', mockError);

        safeParseSpy.mockRestore();
        consoleErrorSpy.mockRestore();
    });
});

describe('getArticleById', () => {
    it('存在する記事IDを指定した場合、そのIDに該当する記事オブジェクトを返す', async () => {
        const getAllArticlesSpy = vi.spyOn(articles, 'getAllArticles').mockResolvedValue(articlesData.contents);

        const sampleArticle: Article = articlesData.contents[0];
        const result = await articles.getArticleById(sampleArticle.id);
        expect(result).toEqual(sampleArticle);

        getAllArticlesSpy.mockRestore();
    });

    it('存在しない記事IDを指定した場合、nullを返す', async () => {
        const getAllArticlesSpy = vi.spyOn(articles, 'getAllArticles').mockResolvedValue(articlesData.contents);

        const result = await articles.getArticleById('non-existent-id');
        expect(result).toBeNull();

        getAllArticlesSpy.mockRestore();
    });
});

describe('getAllArticleIds', () => {
    it('全記事データから ID 配列を返す', async () => {
        const getAllArticlesSpy = vi.spyOn(articles, 'getAllArticles').mockResolvedValue(articlesData.contents);

        const expectedIds = articlesData.contents.map((article) => article.id);
        const result = await articles.getAllArticleIds();
        expect(result).toEqual(expectedIds);

        getAllArticlesSpy.mockRestore();
    });
});
