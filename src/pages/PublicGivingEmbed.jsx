// This component will just render the main PublicGivingPage.
// Embedding is handled by the iframe, so no special logic is needed here.
import React from 'react';
import PublicGivingPage from './PublicGiving';

export default function PublicGivingEmbedPage() {
    return <PublicGivingPage />;
}