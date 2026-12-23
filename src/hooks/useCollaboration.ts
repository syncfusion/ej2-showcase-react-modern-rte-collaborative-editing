import { useEffect, useState, useRef } from 'react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import {
    initializeCollaboration,
    cleanupCollaboration,
    getConnectionStatus,
} from '../services/collaborationService';
import type { CollaborationAdapter } from '../services/collaborationService';

interface UseCollaborationReturn {
    ydoc: Y.Doc | null;
    provider: WebsocketProvider | null;
    adapter: CollaborationAdapter | null;
    isConnected: boolean;
    isSynced: boolean;
}

/**
 * Custom hook for collaboration setup with Yjs
 */
export function useCollaboration(roomName: string): UseCollaborationReturn {
    const [state, setState] = useState<UseCollaborationReturn>({
        ydoc: null,
        provider: null,
        adapter: null,
        isConnected: false,
        isSynced: false
    });

    const cleanupRef = useRef<() => void>(null);

    useEffect(() => {
        let mounted = true;

        initializeCollaboration(roomName).then(({ ydoc, provider, adapter }) => {
            if (!mounted) {
                cleanupCollaboration(ydoc, provider);
                return;
            }

            // Setup connection status listener
            const handleStatus = (event: { status: string }) => {
                if (mounted) {
                    setState((prev) => ({
                        ...prev,
                        isConnected: event.status === 'connected',
                    }));
                }
            };

            provider.on('status', handleStatus);

            setState({
                ydoc,
                provider,
                adapter,
                isSynced: true,
                isConnected: getConnectionStatus(provider),
            });

            cleanupRef.current = () => {
                provider.off('status', handleStatus);
                cleanupCollaboration(ydoc, provider);
            };
        });

        return () => {
            mounted = false;
            if (cleanupRef.current) {
                cleanupRef.current();
            }
        };
    }, [roomName]);

    return state;
}
