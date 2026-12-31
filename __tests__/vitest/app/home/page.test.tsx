import { getAllArticles } from '@/lib/articles';
import Home from '@/app/(home)/page';

vi.mock('@/lib/articles');
vi.mock('@/app/(home)/ArticleList', () => ({
    default: () => <div>ArticleList</div>
}));

const mockedGetAllArticles = vi.mocked(getAllArticles);

beforeEach(() => {
    vi.clearAllMocks();
});

describe('Home', () => {
    it('適切な props で ArticleList が呼ばれる', async () => {
        const mockArticles = [
            {
                id: '1',
                title: 'Test',
                body: 'Content'
            }
        ];
        mockedGetAllArticles.mockResolvedValue(mockArticles);
        
        const result = await Home();
        expect(result.props.articles).toEqual(mockArticles);
    });

    it('Home コンポーネント内で getAllArticles が呼び出される', async () => {
        mockedGetAllArticles.mockResolvedValue([]);
        
        await Home();
        expect(mockedGetAllArticles).toHaveBeenCalled();
    });
});
