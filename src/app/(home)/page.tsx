import { getAllArticles } from '@/lib/articles';
import ArticleList from './ArticleList';

export default async function Home() {
    const articles = await getAllArticles();
    return <ArticleList articles={articles} />;
}
