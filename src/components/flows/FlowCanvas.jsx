import React from 'react';

// This is a placeholder for the node-based canvas view.
// For the form-based builder, this component is not used, but is kept for future 'flow' type implementation.
export default function FlowCanvas({ nodes, edges, onNodesChange, onEdgesChange }) {
    return (
        <div className="w-full h-full bg-slate-200">
            <div className="p-8 text-center text-slate-500">
                <h2 className="text-xl font-semibold">Flow Canvas</h2>
                <p>Node-based editor will be displayed here for 'flow' type.</p>
            </div>
        </div>
    );
}