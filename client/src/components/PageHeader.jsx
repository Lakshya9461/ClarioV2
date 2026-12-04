import React from 'react';

export const PageHeader = ({ icon: Icon, eyebrow, title, description, actions }) => (
  <header className="page-heading">
    <div className="page-heading-copy">
      {Icon && (
        <span className="page-heading-icon" aria-hidden="true">
          <Icon className="h-5 w-5" />
        </span>
      )}
      <div className="min-w-0">
        {eyebrow && <p className="page-eyebrow">{eyebrow}</p>}
        <h1 className="page-title">{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
    </div>
    {actions && <div className="page-heading-actions">{actions}</div>}
  </header>
);
