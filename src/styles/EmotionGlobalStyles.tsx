'use client';

/** @jsxImportSource @emotion/react */
import { Global, css } from '@emotion/react';

export default function EmotionGlobalStyles({ children }: { children: React.ReactNode }) {
    return (
        <>
            <Global
                styles={css`
                    html,
                    body {
                        height: 100%;
                        margin: 0;
                    }
                    body {
                        display: flex;
                        flex-direction: column;
                        min-width: 320px;
                    }
                    main {
                        flex: 1;
                    }
                    .visually-hidden {
                        overflow: hidden !important;
                        position: absolute !important;
                        width: 1px !important;
                        height: 1px !important;
                        margin: -1px !important;
                        padding: 0 !important;
                        border: 0 !important;
                        clip: rect(0, 0, 0, 0) !important;
                        white-space: nowrap !important;
                    }
                `}
            />
            {children}
        </>
    );
}
