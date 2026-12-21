import React, { useState } from 'react';
import { EditorContainer } from './EditorContainer';
import type { CollaborationAdapter } from '../../services/collaborationService';
import type { User } from '../../utils/mockData';
import { DEFAULT_EDITOR_HTML } from '../../utils/mockData';
import './EditorWorkspace.css';

interface EditorWorkspaceProps {
    roomId: string;
    isConnected: boolean;
    currentUser: User;
    adapter: CollaborationAdapter;
}

/**
 * Main editor workspace component
 */
export const EditorWorkspace: React.FC<EditorWorkspaceProps> = ({
    roomId,
    isConnected,
    currentUser,
    adapter
}) => {
    // Seed only a brand-new empty room; existing rooms load from peers.
    // Read once on mount, after the room has synced.
    const [seedHtml] = useState<string | undefined>(() =>
        adapter.yXmlFragment.length === 0 ? DEFAULT_EDITOR_HTML : undefined
    );

    return (
        <section className="editor-workspace">
            <div id="editor-container-area">
                <EditorContainer
                    roomId={roomId}
                    isConnected={isConnected}
                    currentUser={currentUser}
                    adapter={adapter}
                    seedHtml={seedHtml}
                />
            </div>
        </section>
    );
};
