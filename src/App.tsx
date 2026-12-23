import React, { useEffect, useState } from "react";
import { Header } from "./components/Header/Header";
import { Hero } from "./components/Hero/Hero";
import { EditorWorkspace } from "./components/EditorWorkspace/EditorWorkspace";
import { useCollaboration } from "./hooks/useCollaboration";
import { getCurrentUser } from "./services/userService";
import { getOrCreateRoomId } from "./utils/roomIdGenerator";
import { LoadingSpinner } from "./components/common/LoadingSpinner";

/**
 * Main App component
 */
function App(): React.ReactElement {
    const [roomId] = useState<string>(() => getOrCreateRoomId());
    const { provider, adapter, isConnected, isSynced } = useCollaboration(roomId);
    const [currentUser] = useState(() => getCurrentUser());

    // Reload when the room changes via the URL hash
    useEffect(() => {
        const handleHashChange = (): void => {
            const newRoomId: string = getOrCreateRoomId();
            if (newRoomId && newRoomId !== roomId) {
                window.location.reload();
            }
        };
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, [roomId]);

    return (
        <div className="app">
            <Header />
            <Hero />
            {provider && adapter && isSynced ? (
                <EditorWorkspace
                    roomId={roomId}
                    isConnected={isConnected}
                    currentUser={currentUser}
                    adapter={adapter}
                />
            ) : (
                <div className="loading-container">
                    <LoadingSpinner text="Initializing collaboration..." />
                </div>
            )}
        </div>
    );
}

export default App;
