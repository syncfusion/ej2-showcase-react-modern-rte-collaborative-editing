import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { Awareness } from 'y-protocols/awareness';

// Configuration
const CONFIG = {
    hostedWsUrl: import.meta.env.VITE_HOSTED_WS_URL,
};

/**
 * The Yjs pieces shared with the RichTextEditorUI collaboration extension.
 */
export interface CollaborationAdapter {
    yRuntime: typeof Y;
    yXmlFragment: Y.XmlFragment;
    awareness: Awareness;
}

/**
 * Initialize the Yjs document and WebSocket provider for a room.
 * Resolves once the provider has synced with the room.
 */
export function initializeCollaboration(
    roomName: string
): Promise<{
    ydoc: Y.Doc;
    provider: WebsocketProvider;
    adapter: CollaborationAdapter;
}> {
    const ydoc: Y.Doc = new Y.Doc();
    const yXmlFragment: Y.XmlFragment = ydoc.getXmlFragment('richtexteditor-ui');
    const provider: WebsocketProvider = new WebsocketProvider(CONFIG.hostedWsUrl, roomName, ydoc);
    const adapter: CollaborationAdapter = {
        yRuntime: Y,
        yXmlFragment,
        awareness: provider.awareness
    };

    return new Promise((resolve): void => {
        const syncInterval: ReturnType<typeof setInterval> = setInterval((): void => {
            if (provider.synced) {
                clearInterval(syncInterval);
                resolve({ ydoc, provider, adapter });
            }
        }, 100);
    });
}

/**
 * Cleanup collaboration resources
 */
export function cleanupCollaboration(
    ydoc: Y.Doc,
    provider: WebsocketProvider
): void {
    provider.disconnect();
    ydoc.destroy();
}

/**
 * Get connection status
 */
export function getConnectionStatus(provider: WebsocketProvider): boolean {
    return provider.wsconnected || false;
}
