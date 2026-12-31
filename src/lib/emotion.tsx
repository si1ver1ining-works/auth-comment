'use client';

import { useServerInsertedHTML } from 'next/navigation';
import { ReactNode, useState } from 'react';
import createCache, { EmotionCache } from '@emotion/cache';
import { CacheProvider } from '@emotion/react';

interface ExtendedEmotionCache extends EmotionCache {
    flush?: () => string[];
}

export default function EmotionRegistry({ children }: { children: ReactNode }) {
    const [cache] = useState(() => {
        const cache = createCache({ 
            key: 'css', 
            prepend: true 
        }) as ExtendedEmotionCache;
        cache.compat = true;
        
        const prevInsert = cache.insert;
        let inserted: string[] = [];
        
        cache.insert = (...args) => {
            const serialized = args[1];
            if (cache.inserted[serialized.name] === undefined) {
                inserted.push(serialized.name);
            }
            return prevInsert(...args);
        };
        
        const flush = () => {
            const prevInserted = inserted;
            inserted = [];
            return prevInserted;
        };
        
        cache.flush = flush;
        return cache;
    });

    useServerInsertedHTML(() => {
        const names = cache.flush?.() || [];
        if (names.length === 0)  return null;
        
        let styles = '';
        for (const name of names) {
            styles += cache.inserted[name];
        }
        
        return (
            <style
                key={cache.key}
                data-emotion={`${cache.key} ${names.join(' ')}`}
                dangerouslySetInnerHTML={{ __html: styles }}
            />
        );
    });

    return <CacheProvider value={cache}>{children}</CacheProvider>;
}
