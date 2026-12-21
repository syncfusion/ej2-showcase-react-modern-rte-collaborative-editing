import React from 'react';
import './Hero.css';

/**
 * Hero section with heading, subheading, and demo intro
 */
export const Hero: React.FC = () => {
    return (
        <section className="hero">
            <div className="hero-container">
                <h1 className="hero-title">Real-time Collaborative RichTextEditorUI</h1>
                <p className="hero-subtitle">
                    Edit documents simultaneously with multiple users using Syncfusion RichTextEditorUI and Yjs-powered real-time sync.
                </p>
            </div>
        </section>
    );
};
