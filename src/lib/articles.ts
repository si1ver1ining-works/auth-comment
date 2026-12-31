import { type Article, articlesSchema } from '@/schemas/articleSchema';
import articlesData from '@/data/articles.json';

/**
 * microCMSのAPIを想定したデータ展開
 */
export const getAllArticles = async (): Promise<Article[]> => {
    const result = articlesSchema.safeParse(articlesData);
    if (!result.success) {
        console.error('記事データのバリデーションに失敗しました: ', result.error);
        return [];
    }
    return result.data.contents;
};

export const getArticleById = async (id: string): Promise<Article | null> => {
    const articles = await getAllArticles();
    return articles.find((article) => article.id === id) ?? null;
};

export const getAllArticleIds = async (): Promise<string[]> => {
    const articles = await getAllArticles();
    return articles.map(article => article.id);
};
