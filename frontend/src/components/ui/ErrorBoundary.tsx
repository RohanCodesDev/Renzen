import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import Link from 'next/link';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Top-level client error boundary ensuring unexpected UI exceptions render
 * a calm editorial recovery view instead of crashing the entire page.
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error boundary catch:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          style={{
            minHeight: '70vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '3rem 1.5rem',
            textAlign: 'center',
            backgroundColor: '#FFFCE6',
            color: '#231B15',
            fontFamily: 'var(--font-body)',
          }}
        >
          <p
            style={{
              fontSize: '0.78rem',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#9A5618',
              marginBottom: '0.75rem',
            }}
          >
            The House of Paramanna
          </p>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
              fontWeight: 700,
              margin: '0 0 0.75rem',
            }}
          >
            Something went unexpectedly wrong.
          </h1>
          <p style={{ maxWidth: '440px', color: '#5A4C3A', marginBottom: '1.75rem' }}>
            Please refresh the page or return to the storefront home while we tidy things up.
          </p>
          <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                padding: '0.75rem 1.5rem',
                borderRadius: '6px',
                background: '#231B15',
                color: '#FFFCE6',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Reload Page
            </button>
            <Link
              href="/paramanna"
              onClick={() => this.setState({ hasError: false })}
              style={{
                padding: '0.75rem 1.5rem',
                borderRadius: '6px',
                border: '1px solid rgba(35, 27, 21, 0.25)',
                color: '#231B15',
                fontWeight: 600,
              }}
            >
              Return to Storefront
            </Link>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
