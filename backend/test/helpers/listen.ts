import type { App } from '../../src/app.js';

export interface TestServer {
    readonly baseUrl: string;
    close(): Promise<void>;
}

/** Starts the app on a random free port. */
export async function listen(app: App): Promise<TestServer> {
    const baseUrl = await app.listen({ port: 0, host: '127.0.0.1' });

    return {
        baseUrl,
        close: () => app.close(),
    };
}
