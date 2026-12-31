import { notFound } from 'next/navigation';
import { getAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { getAllArticleIds, getArticleById } from '@/lib/articles';
import ArticlePage, { generateStaticParams } from '@/app/articles/[articleId]/page';

vi.mock('next/navigation', () => ({
    notFound: vi.fn()
}));

vi.mock('@/lib/auth', () => ({
    getAuthSession: vi.fn(() => Promise.resolve(null))
}));

vi.mock('@/lib/prisma', () => ({
    default: {
        comment: {
            findMany: vi.fn(() => Promise.resolve([]))
        }
    }
}));

vi.mock('@/lib/articles', () => ({
    getArticleById: vi.fn(() =>
        Promise.resolve({
            id: 'test-id',
            title: 'Test Article',
            body: 'Test Content'
        })
    ),
    getAllArticleIds: vi.fn(() => Promise.resolve(['1', '2', '3']))
}));

vi.mock('@/app/articles/[articleId]/ArticleDetail', () => ({
    default: () => <div>ArticleDetail</div>
}));

const mockedGetAllArticleIds = vi.mocked(getAllArticleIds);
const mockedGetArticleById = vi.mocked(getArticleById);
const mockedFindMany = vi.mocked(prisma.comment.findMany);
const mockedGetAuthSession = vi.mocked(getAuthSession);
const mockedNotFound = vi.mocked(notFound);

beforeEach(() => {
    vi.clearAllMocks();
});

describe('ArticlePage', () => {
    it('適切な props で ArticleDetail が呼ばれる', async () => {
        const mockParams = Promise.resolve({ articleId: 'test-id' });
        const result = await ArticlePage({ params: mockParams });
        
        expect(result.props.article).toBeDefined();
        expect(result.props.comments).toEqual([]);
        expect(result.props.session).toBeNull();
    });

    it('generateStaticParams は getAllArticleIds を呼び出して正常に動作する', async () => {
        const result = await generateStaticParams();
        
        expect(result).toEqual([
            { articleId: '1' },
            { articleId: '2' },
            { articleId: '3' }
        ]);
        expect(mockedGetAllArticleIds).toHaveBeenCalled();
    });

    it('コメント取得と認証情報取得が呼ばれる', async () => {
        const mockParams = Promise.resolve({ articleId: 'test-id' });
        await ArticlePage({ params: mockParams });

        expect(mockedFindMany).toHaveBeenCalledWith(expect.objectContaining({
            where: { articleId: 'test-id' }
        }));
        expect(mockedGetAuthSession).toHaveBeenCalled();
    });

    it('動的記事IDに該当する記事が存在しない場合、notFound が呼ばれる', async () => {
        mockedGetArticleById.mockResolvedValueOnce(null);

        const mockParams = Promise.resolve({ articleId: 'non-existent' });
        await ArticlePage({ params: mockParams });

        expect(mockedNotFound).toHaveBeenCalled();
    });
});
