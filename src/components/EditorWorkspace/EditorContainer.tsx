import React, { useCallback, useMemo, useRef } from "react";
import {
    RichTextEditorUIComponent,
    trackChangesExtension,
    collaborationExtension,
    versionHistoryExtension,
    standardExtension,
    commentsExtension,
    RemoteVersionHistoryStorage,
    OfflineQueueVersionHistoryStorage,
} from "@syncfusion/ej2-react-richtexteditor-ui";
import type { ToolbarItem } from "@syncfusion/ej2-react-richtexteditor-ui";
import { DropDownButtonComponent } from "@syncfusion/ej2-react-splitbuttons";
import { ToolbarComponent, ItemsDirective, ItemDirective } from "@syncfusion/ej2-react-navigations";
import { CollaborationOption } from "../Toolbar/CollaborationOption";
import { ConnectionStatus } from "../common/ConnectionStatus";
import type { CollaborationAdapter } from "../../services/collaborationService";
import type { User } from "../../utils/mockData";
import "./EditorContainer.css";

interface EditorContainerProps {
    roomId: string;
    isConnected: boolean;
    currentUser: User;
    adapter: CollaborationAdapter;
    /** Initial HTML for a brand-new empty room; omitted when peers already have content. */
    seedHtml?: string;
}

function downloadFile(blob: Blob, filename: string): void {
    const url: string = URL.createObjectURL(blob);
    const link: HTMLAnchorElement = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

const baseUrl: string = "https://blazor.syncfusion.com/services/release";

/**
 * Editor container component with the Syncfusion Modern RichTextEditorUI
 */
export const EditorContainer: React.FC<EditorContainerProps> = ({
    roomId,
    isConnected,
    currentUser,
    adapter,
    seedHtml,
}) => {
    const editorRef = useRef<RichTextEditorUIComponent>(null);
    const exportDropdownRef = useRef<DropDownButtonComponent>(null);

    // Memoize export menu items to prevent re-renders
    const exportMenuItems = useMemo(() => [
        { text: "Export as JSON", id: "export-json", iconCss: "e-icons e-download" },
        { text: "Export as HTML", id: "export-html", iconCss: "e-icons e-download" },
        { text: "Export as Markdown", id: "export-markdown", iconCss: "e-icons e-download" },
    ], []);

    const handleExport = useCallback((args: { item: { text: string } }) => {
        const editor = editorRef.current;
        if (!editor) {
            return;
        }

        const selected = (args.item.text || "").toLowerCase();
        const format = selected.includes("json") ? "json" : (selected.includes("markdown") ? "markdown" : "html");

        try {
            if (format === "json") {
                const data = editor.getDocument();
                const blob = new Blob([JSON.stringify(data, null, 2)], {
                    type: "application/json",
                });
                downloadFile(blob, `editor-${Date.now()}.json`);
            } else if (format === "html") {
                const htmlData = editor.getHtml();
                const blob = new Blob([htmlData], { type: "text/html" });
                downloadFile(blob, `editor-${Date.now()}.html`);
            } else if (format === "markdown") {
                // RichTextEditorUI serializes Markdown through `valueFormat` + `save()`
                // (the underlying Headless editor owns getMarkdown()).
                editor.valueFormat = "markdown";
                editor.save();
                const markdownContent = String(editor.value ?? "");
                const blob = new Blob([markdownContent || ""], { type: "text/markdown;charset=utf-8" });
                downloadFile(blob, `editor-${Date.now()}.md`);
            }
        } catch (error) {
            console.error("Export failed:", error);
        }
    }, []);

    // The Rich Text Editor UI collaboration extension reads these settings and
    // configures the underlying Headless Editor collaboration extension.
    const editorSettings = useMemo(() => ({
        extensions: [
            standardExtension,
            trackChangesExtension,
            commentsExtension,
            versionHistoryExtension,
            collaborationExtension,
        ],
        collaborationSettings: {
            yjs: adapter.yRuntime as never,
            fragment: adapter.yXmlFragment as never,
            awareness: adapter.awareness as never,
            cursor: {
                user: {
                    id: currentUser.id,
                    user: currentUser.user,
                    avatarBgColor: currentUser.avatarBgColor,
                    name: currentUser.user,
                    color: currentUser.avatarBgColor
                }
            },
            comments: true
        },
        commentSettings: {
            documentId: roomId,
            user: {
                id: currentUser.id,
                name: currentUser.user,
                color: currentUser.avatarBgColor
            }
        },
        trackChangesSettings: {
            user: {
                id: currentUser.id,
                name: currentUser.user,
                color: currentUser.avatarBgColor
            }
        },
        versionHistorySettings: {
            storage: new OfflineQueueVersionHistoryStorage({
                remote: new RemoteVersionHistoryStorage({ baseUrl: baseUrl + "/api/RichTextEditor/VersionHistory" })
            }),
            documentId: roomId,
            user: {
                id: currentUser.id,
                name: currentUser.user
            },
            // In collaboration one elected client writes the automatic versions.
            autoSnapshot: { enable: true, debounceMs: 3000 },
            retention: { enable: true, maxCount: 50 },
            backupBeforeRestore: true
        },
        toolbarSettings: {
            items: ["Undo", "Redo", "|", "Bold", "Italic", "Underline", "Strikethrough", "InlineCode", "|",
                "Link", "Image", "Table", "CodeBlock", "HorizontalLine", "Quote", "|", "Formats", "Alignment", "Callout", "|",
                "BulletFormatList", "NumberFormatList", "Checklist", "|", "Outdent", "Indent", "|",
                "FontColor", "BackgroundColor", "FontName", "FontSize", "|", "LowerCase", "UpperCase", "|",
                "Superscript", "Subscript", "|", "ClearFormat", "|", "AddComment", "ViewComments", "TrackChanges", "VersionHistory"] as ToolbarItem[]
        },
        quickToolbarSettings: {
            text: ["Bold", "Italic", "Underline", "Strikethrough", "BackgroundColor", "FontColor", "|",
                "Formats", "|", "Link", "Table", "Image", "ClearFormat"]
        },
        placeholder: "Type something...",
        ...(seedHtml ? { value: seedHtml, valueFormat: "html" as const } : {}),
    }), [roomId, currentUser, adapter, seedHtml]);

    const renderLeftToolbar = useCallback(() => {
        return (
            <div className="collaboration-toolbar-wrapper">
                <div className="toolbar-section-left">
                    <CollaborationOption roomId={roomId} />
                </div>
                <div className="toolbar-section-right">
                    <ConnectionStatus isConnected={isConnected} />
                </div>
            </div>
        );
    }, [roomId, isConnected]);

    const renderRightToolbar = useCallback(() => {
        return (
            <div className="toolbar-right">
                <DropDownButtonComponent
                    ref={exportDropdownRef}
                    items={exportMenuItems}
                    select={handleExport}
                    cssClass="export-button e-small"
                    iconCss="e-icons e-download"
                >
                    Export
                </DropDownButtonComponent>
            </div>
        );
    }, [exportMenuItems, handleExport]);

    return (
        <div className="editor-container">
            <div className="toolbar-area">
                <ToolbarComponent cssClass="editor-toolbar">
                    <ItemsDirective>
                        <ItemDirective
                            type="Input"
                            template={renderLeftToolbar}
                            align="Left"
                        />
                        <ItemDirective
                            type="Input"
                            template={renderRightToolbar}
                            align="Right"
                        />
                    </ItemsDirective>
                </ToolbarComponent>
            </div>

            <div className="editor-area">
                <RichTextEditorUIComponent
                    ref={editorRef}
                    id="modern-rte"
                    height="500px"
                    {...editorSettings}
                />
            </div>
        </div>
    );
};
