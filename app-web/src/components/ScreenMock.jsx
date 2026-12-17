export default function ScreenMock({ screen, compact = false }) {
  const a = screen.accent || '#4F46E5';
  const rows = (screen.tags || []).slice(0, 3);
  return (
    <div className={`mock mock-${screen.variant || 'split'}`} style={{ '--accent': a }}>
      <div className="mock-status"><span>9:41</span><span className="mock-dots">●●●</span></div>
      {screen.variant === 'dashboard' && (
        <div className="mock-body mock-dash">
          <div className="mock-side"><div className="mock-logo" /><div className="mock-navline" /><div className="mock-navline short" /><div className="mock-navline" /><div className="mock-navline short" /></div>
          <div className="mock-main">
            <div className="mock-h" style={{ fontSize: compact ? 13 : 16 }}>{screen.headline}</div>
            <div className="mock-sub">{screen.sub}</div>
            <div className="mock-cards"><div className="mock-card" /><div className="mock-card" /><div className="mock-card" /></div>
            <div className="mock-line w80" /><div className="mock-line w60" /><div className="mock-line w70" />
          </div>
        </div>
      )}
      {screen.variant === 'pricing' && (
        <div className="mock-body mock-pricing">
          <div className="mock-h center">{screen.headline}</div><div className="mock-sub center">{screen.sub}</div>
          <div className="mock-tiers">
            <div className="mock-tier"><div className="mock-tier-name">Starter</div><div className="mock-price">$9</div><div className="mock-line" /><div className="mock-line" /></div>
            <div className="mock-tier hot"><div className="mock-tier-name">Pro</div><div className="mock-price">$24</div><div className="mock-line" /><div className="mock-line" /><div className="mock-line" /></div>
            <div className="mock-tier"><div className="mock-tier-name">Team</div><div className="mock-price">$49</div><div className="mock-line" /><div className="mock-line" /></div>
          </div>
          <div className="mock-cta">{screen.cta}</div>
        </div>
      )}
      {screen.variant === 'paywall' && (
        <div className="mock-body mock-paywall">
          <div className="mock-crown">◆</div>
          <div className="mock-h center">{screen.headline}</div><div className="mock-sub center">{screen.sub}</div>
          <div className="mock-feats">{rows.map((t, i) => <div key={i} className="mock-feat"><span className="mock-check">✓</span>{t}</div>)}</div>
          <div className="mock-cta">{screen.cta}</div><div className="mock-micro">Cancel anytime</div>
        </div>
      )}
      {screen.variant === 'settings' && (
        <div className="mock-body">
          <div className="mock-h">{screen.headline}</div><div className="mock-sub">{screen.sub}</div>
          {[0,1,2,3].map(i => <div key={i} className="mock-row"><div className="mock-avatar" /><div className="mock-rowtext"><div className="mock-line w70" /><div className="mock-line w50" /></div><div className={`mock-toggle${i % 2 ? ' on' : ''}`} /></div>)}
          <div className="mock-cta ghost">{screen.cta}</div>
        </div>
      )}
      {screen.variant === 'checkout' && (
        <div className="mock-body">
          <div className="mock-h">{screen.headline}</div><div className="mock-sub">{screen.sub}</div>
          <div className="mock-field" /><div className="mock-field" /><div className="mock-field short" />
          <div className="mock-summary"><span>Total</span><strong>$12.00</strong></div>
          <div className="mock-cta">{screen.cta}</div>
        </div>
      )}
      {screen.variant === 'empty' && (
        <div className="mock-body mock-empty">
          <div className="mock-illus">○</div>
          <div className="mock-h center">{screen.headline}</div><div className="mock-sub center">{screen.sub}</div>
          <div className="mock-cta">{screen.cta}</div>
        </div>
      )}
      {screen.variant === 'sheet' && (
        <div className="mock-body mock-sheetwrap">
          <div className="mock-behind"><div className="mock-line w80" /><div className="mock-line w60" /><div className="mock-line w70" /></div>
          <div className="mock-sheet"><div className="mock-grab" /><div className="mock-h">{screen.headline}</div><div className="mock-sub">{screen.sub}</div><div className="mock-cta">{screen.cta}</div><div className="mock-micro">Maybe later</div></div>
        </div>
      )}
      {(screen.variant === 'onboarding' || screen.variant === 'split') && (
        <div className="mock-body">
          <div className="mock-hero" />
          <div className="mock-h">{screen.headline}</div><div className="mock-sub">{screen.sub}</div>
          <div className="mock-chips"><span className="mock-chip on">Work</span><span className="mock-chip">Personal</span><span className="mock-chip">School</span></div>
          <div className="mock-cta">{screen.cta}</div>
        </div>
      )}
    </div>
  );
}
