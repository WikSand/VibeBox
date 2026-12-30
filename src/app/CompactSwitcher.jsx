import React from 'react';
import { BookOpen, Code2, Eye } from 'lucide-react';

export default function CompactSwitcher({ courseMode, lessonNum, compactTab, onChangeTab }) {
  return (
    <div className="compact-switcher" role="tablist">
      <button
        type="button"
        className={compactTab === 'lesson' ? 'active' : ''}
        onClick={() => onChangeTab('lesson')}
      >
        <BookOpen size={14} />
        <span>Урок {lessonNum}</span>
      </button>
      <button
        type="button"
        className={compactTab === 'code' ? 'active' : ''}
        onClick={() => onChangeTab('code')}
      >
        <Code2 size={14} />
        <span>Код</span>
      </button>
      {(courseMode === 'html-css' || courseMode === 'web-js') && (
        <button
          type="button"
          className={compactTab === 'preview' ? 'active' : ''}
          onClick={() => onChangeTab('preview')}
        >
          <Eye size={14} />
          <span>Превью</span>
        </button>
      )}
    </div>
  );
}
