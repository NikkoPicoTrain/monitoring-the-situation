import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info?.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', background: '#030810',
          color: '#c8e4ff', fontFamily: "'JetBrains Mono', monospace",
          padding: 24, textAlign: 'center', zIndex: 100000,
        }}>
          <h2 style={{ color: '#ff6b6b', marginBottom: 12, fontSize: 18 }}>
            Something went wrong
          </h2>
          <p style={{ fontSize: 13, opacity: 0.7, maxWidth: 400, lineHeight: 1.5 }}>
            monitr encountered an error while rendering.
          </p>
          <div style={{
            marginTop: 16, padding: 12, background: 'rgba(255,100,100,0.08)',
            border: '1px solid rgba(255,100,100,0.2)', borderRadius: 6,
            fontSize: 11, color: '#ff9999', maxWidth: '90vw', overflow: 'auto',
            textAlign: 'left', maxHeight: 120, wordBreak: 'break-all',
          }}>
            {this.state.error?.message || 'Unknown error'}
          </div>
          <button
            onClick={() => location.reload()}
            style={{
              marginTop: 20, padding: '10px 24px', background: 'rgba(0,212,255,0.15)',
              border: '1px solid rgba(0,212,255,0.3)', color: '#00d4ff',
              borderRadius: 6, fontSize: 14, cursor: 'pointer',
            }}
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
