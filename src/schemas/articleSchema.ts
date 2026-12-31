/**
 * このファイルは、microCMSの構造に準じた記事データスキーマを定義しています。
 * 
 * 例：microCMS API構造
 * {
 *   contents: [
 *     { id: "article-1", title: "タイトル", body: "本文" },
 *     ...
 *   ]
 * }
 */

import { z } from 'zod';

export const articleSchema = z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    body: z.string().min(1)
});

export const articlesSchema = z.object({
    contents: z.array(articleSchema)
});

export type Article = z.infer<typeof articleSchema>;
export type ArticleListResponse = z.infer<typeof articlesSchema>;
