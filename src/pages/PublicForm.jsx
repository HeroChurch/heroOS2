import React from 'react';

// Placeholder PublicForm component
export default function PublicForm({ formId, ...props }) {
  return (
    <div className="p-4 border rounded-lg">
      <h3 className="text-lg font-semibold">Form Component</h3>
      <p className="text-gray-600">Public form functionality not yet implemented</p>
      <p className="text-sm text-gray-500">Form ID: {formId}</p>
    </div>
  );
}