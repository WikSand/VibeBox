import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('MarkupLab render error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="error-fallback">
          <h2>Произошла ошибка интерфейса</h2>
          <pre
            style={{
              maxWidth: '720px',
              whiteSpace: 'pre-wrap',
              textAlign: 'left',
              padding: '12px 16px',
              borderRadius: '8px',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              fontSize: '12.5px',
              overflow: 'auto',
            }}
          >
            {String(this.state.error?.stack || this.state.error?.message || this.state.error)}
          </pre>
          <button
            type="button"
            className="btn-primary"
            onClick={() => window.location.reload()}
          >
            Перезагрузить приложение
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
