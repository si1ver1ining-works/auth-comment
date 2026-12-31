import { getAuthSession } from '@/lib/auth';
import HeaderClient from './HeaderClient';

export default async function Header() {
    const session = await getAuthSession();
    return <HeaderClient initialSession={session} />;
}
