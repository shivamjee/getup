import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import './app.css';
import { Component, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { LayerProvider } from '@astryxdesign/core/Layer';
import { Theme } from '@astryxdesign/core/theme';
import { theme } from './theme.ts';
import { App, Seen } from './ui/App.tsx';
import { connect } from './lib/store.ts';

/** A mistake in one screen shows a way back instead of a blank page. */
class Guard extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError = () => ({ broken: true });
  render() { return this.state.broken ? <main className="wait"><h1 className="mark">Getup</h1><p>Something went wrong on this page. Your clothes are safe.</p><button className="chip" onClick={() => { location.hash = 'today'; this.setState({ broken: false }); }}>Go back to Today</button></main> : this.props.children; }
}

/** Claude marks the page light or dark with data-theme. The theme component writes the same mark, so follow it here or it would be wiped. */
const marked = (): 'light' | 'dark' | 'system' => { const t = document.documentElement.dataset.theme; return t === 'light' || t === 'dark' ? t : 'system'; };
function Lit({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState(marked);
  useEffect(() => { const o = new MutationObserver(() => setMode(marked())); o.observe(document.documentElement, { attributeFilter: ['data-theme'] }); return () => o.disconnect(); }, []);
  return <Theme theme={theme} mode={mode}>{children}</Theme>;
}

if (import.meta.env.DEV && !(window as any).claude) await import('./dev/mock.ts');
createRoot(document.getElementById('root')!).render(
  <Lit><LayerProvider toast={{ maxVisible: 1, inset: { bottom: 160 } }}><Seen /><Guard><App /></Guard></LayerProvider></Lit>,
);
connect();
