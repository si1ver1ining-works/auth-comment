export const revalidate = 60;

import { notFound } from 'next/navigation';
import { getAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { getArticleById, getAllArticleIds } from '@/lib/articles';
import type { ArticlePageProps } from '@/types/article';
import ArticleDetail from './ArticleDetail';

export async function generateStaticParams() {
    const ids = await getAllArticleIds();
    return ids.map(id => ({ articleId: id }));
}

export default async function ArticlePage({ params }: ArticlePageProps) {
    const { articleId } = await params;
    const article = await getArticleById(articleId);
    if (!article) return notFound();

    const comments = await prisma.comment.findMany({
        where: { articleId },
        include: {
            user: {
                select: { name: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    });
    const session = await getAuthSession();

    return (
        <ArticleDetail
            article={article}
            comments={comments}
            session={session}
        />
    );
}
