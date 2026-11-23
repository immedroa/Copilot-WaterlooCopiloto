import { Component, StrictMode, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class RootErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || 'Error inesperado de renderizado' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('RootErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            backgroundColor: '#0b0d12',
            color: '#f4f4f5',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: '480px',
              border: '1px solid #f59e0b',
              borderRadius: '16px',
              padding: '24px',
              backgroundColor: '#131722',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>
              Restaurando sesión de SuelaTech IA
            </h2>
            <p style={{ fontSize: '13px', color: '#a1a1aa', marginBottom: '16px' }}>
              Detectamos caché previa incompatible ({this.state.errorMessage}). Haz clic abajo para limpiar la caché local y recargar.
            </p>
            <button
              type="button"
              onClick={() => {
                window.localStorage.clear();
                window.location.reload();
              }}
              style={{
                backgroundColor: '#f59e0b',
                color: '#0b0d12',
                fontWeight: 700,
                fontSize: '13px',
                padding: '10px 18px',
                borderRadius: '10px',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Limpiar caché y recargar aplicación
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </StrictMode>,
);
