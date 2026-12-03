import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import type { Express } from 'express';

export interface TestServer {
    readonly baseUrl: string;
    close(): Promise<void>;
}

/** Starts the app on a random free port. */
export async function listen(app: Express): Promise<TestServer> {
    const server = app.listen(0);
    await once(server, 'listening');
    const { port } = server.address() as AddressInfo;

    return {
        baseUrl: `http://127.0.0.1:${port}`,
        close: () =>
            new Promise((resolve, reject) => {
                server.close((err) => (err ? reject(err) : resolve()));
            }),
    };
}
