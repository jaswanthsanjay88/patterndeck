import { useState, useEffect, useCallback } from 'react';
import ScreenMock from './components/ScreenMock.jsx';
import { api } from './api.js';

export default function App() {
  const [view, setView] = useState('auth');
  const [screens, setScreens] = useState([]);
  const [flows, setFlows] = useState([]);
  const [filters, setFilters] = useState(null);
  const [user, setUser] = useState(null);
  const [collections, setCollections] = useState([]);
  const [selectedScreen, setSelectedScreen] = useState(null);
  const [compareSelection, setCompareSelection] = useState([]);
  const [search, setSearch] = useState('');
  const [activeFilters, setActiveFilters] = useState({ platform: null, category: null, type: null });
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  /* Auth form state */
  const [authView, setAuthView] = useState('login');
  const [authErrors, setAuthErrors] = useState({});
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  /* Controlled auth inputs (so demo-fill works) */
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const fillDemoCredentials = () => {
    setLoginEmail('demo@screenvault.app');
    setLoginPassword('Demo123!');
  };

  useEffect(() => {
    loadData();
    checkAuth();
  }, []);

  const loadData = async () => {
    try {
      const [s, f, fl] = await Promise.all([api.screens(), api.flows(), api.filters()]);
      setScreens(s);
      setFlows(f);
      setFilters(fl);
    } catch (e) {
      showToast('Failed to load data');
    }
  };

  const checkAuth = async () => {
    try {
      const { user: u } = await api.me();
      setUser(u);
      if (u) {
        setView('gallery');
        loadCollections();
      }
    } catch {
      setView('auth');
    }
  };

  const loadCollections = async () => {
    try {
      const c = await api.collections();
      setCollections(c);
    } catch {}
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = fd.get('name'), email = fd.get('email'), password = fd.get('password');
    try {
      const res = await api.signup(name, email, password);
      localStorage.setItem('sv_token', res.token);
      setUser(res.user);
      setView('gallery');
      loadCollections();
      showToast('Account created');
    } catch (err) { showToast(err.message || 'Signup failed'); }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const email = fd.get('email'), password = fd.get('password');
    try {
      const res = await api.login(email, password);
      localStorage.setItem('sv_token', res.token);
      setUser(res.user);
      setView('gallery');
      loadCollections();
      showToast('Welcome back');
    } catch (err) { showToast(err.message || 'Login failed'); }
  };

  const validateLogin = (email, password) => {
    const errors = {};
    if (!email) errors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Invalid email address';
    if (!password) errors.password = 'Password is required';
    else if (password.length < 6) errors.password = 'Password must be at least 6 characters';
    return errors;
  };

  const validateSignup = (name, email, password) => {
    const errors = {};
    if (!name.trim()) errors.name = 'Full name is required';
    if (!email) errors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Invalid email address';
    if (!password) errors.password = 'Password is required';
    else if (password.length < 6) errors.password = 'Password must be at least 6 characters';
    if (!termsAccepted) errors.terms = 'You must accept the terms';
    return errors;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const email = loginEmail;
    const password = loginPassword;
    const errors = validateLogin(email, password);
    setAuthErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setAuthLoading(true);
    try {
      const res = await api.login(email, password);
      localStorage.setItem('sv_token', res.token);
      if (rememberMe) localStorage.setItem('sv_remember', 'true');
      setUser(res.user);
      setView('gallery');
      loadCollections();
      showToast('Welcome back');
    } catch (err) {
      showToast(err.message || 'Login failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = fd.get('name');
    const email = fd.get('email');
    const password = fd.get('password');
    const errors = validateSignup(name, email, password);
    setAuthErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setAuthLoading(true);
    try {
      const res = await api.signup(name, email, password);
      localStorage.setItem('sv_token', res.token);
      setUser(res.user);
      setView('gallery');
      loadCollections();
      showToast('Account created');
    } catch (err) {
      showToast(err.message || 'Signup failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    showToast('Reset link sent to your email');
  };

  const handleSocialLogin = (provider) => {
    showToast(`${provider} login coming soon`);
  };

  const handleLogout = () => {
    localStorage.removeItem('sv_token');
    setUser(null);
    setCollections([]);
    setView('auth');
  };

  const filteredScreens = screens.filter(s => {
    if (search && !s.title.toLowerCase().includes(search.toLowerCase()) && !s.appName.toLowerCase().includes(search.toLowerCase())) return false;
    if (activeFilters.platform && s.platform !== activeFilters.platform) return false;
    if (activeFilters.category && s.category !== activeFilters.category) return false;
    if (activeFilters.type && s.type !== activeFilters.type) return false;
    return true;
  });

  const toggleCompare = (id) => {
    if (compareSelection.includes(id)) {
      setCompareSelection(compareSelection.filter(x => x !== id));
    } else if (compareSelection.length < 2) {
      setCompareSelection([...compareSelection, id]);
    }
  };

  const addToCollection = async (collId, kind, itemId) => {
    try {
      await api.addItem(collId, kind, itemId);
      loadCollections();
      showToast('Added to collection');
    } catch (err) { showToast(err.message || 'Failed to add'); }
  };

  const removeFromCollection = async (collId, kind, itemId) => {
    try {
      await api.removeItem(collId, kind, itemId);
      loadCollections();
      showToast('Removed from collection');
    } catch (err) { showToast(err.message || 'Failed to remove'); }
  };

  const createCollection = async (e) => {
    e.preventDefault();
    const name = e.target.elements.name.value.trim();
    if (!name) return;
    try {
      await api.createCollection(name);
      e.target.reset();
      loadCollections();
      showToast('Collection created');
    } catch (err) { showToast(err.message || 'Failed to create collection'); }
  };

  const deleteCollection = async (id) => {
    if (!confirm('Delete this collection?')) return;
    try {
      await api.deleteCollection(id);
      loadCollections();
      showToast('Collection deleted');
    } catch (err) { showToast(err.message || 'Failed to delete'); }
  };

  /* ===================== Auth View ===================== */
  if (view === 'auth') {
    return (
      <div className="app">
        <div className="app-header">
          <div className="brand"><div className="mark">SV</div>ScreenVault</div>
          <div className="user-actions">
            <button className="btn btn-ghost" onClick={() => setView('login')}>Sign in</button>
            <button className="btn btn-primary" onClick={() => setView('signup')}>Get started</button>
          </div>
        </div>
        <div className="app-main">
          <div className="auth-container">
            <div className="auth-card">
              <div className="brand auth-brand">
                <div className="mark">SV</div>ScreenVault
              </div>
              <h2>Welcome back</h2>
              <p className="auth-subtitle">Sign in to continue to ScreenVault</p>
              <div className="auth-divider">Or continue with</div>
              <div className="auth-social">
                <button className="auth-social-btn google" onClick={() => handleSocialLogin('Google')}>
                  Google
                </button>
                <button className="auth-social-btn apple" onClick={() => handleSocialLogin('Apple')}>
                  Apple
                </button>
              </div>
              <div className="auth-divider">Or sign in with email</div>
              <button className="btn btn-primary btn-block" onClick={() => setView('login')}>
                Sign in with email
              </button>
              <div className="auth-switch auth-switch-mt">
                Don't have an account?{' '}
                <a onClick={() => setView('signup')}>Create account</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ===================== Login View ===================== */
  if (view === 'login') {
    return (
      <div className="app">
        <div className="app-header">
          <div className="brand" onClick={() => setView('auth')}>
            <div className="mark">SV</div>ScreenVault
          </div>
        </div>
        <div className="app-main">
          <div className="auth-container">
            <div className="auth-card">
              <button className="btn btn-ghost btn-sm btn-back" onClick={() => setView('auth')}>
                ← Back
              </button>
              <h2>Sign in</h2>
              <p className="auth-subtitle">Welcome back to ScreenVault</p>
              {authLoading ? (
                <div className="auth-loading">
                  <div className="auth-spinner"></div>
                  Signing in...
                </div>
              ) : (
                <>
                  <form onSubmit={handleLoginSubmit} className="auth-form" noValidate>
                    {authErrors.email && <div className="auth-error">{authErrors.email}</div>}
                    {authErrors.password && <div className="auth-error">{authErrors.password}</div>}
                    <div className="auth-input-group">
                      <label>Email</label>
                      <input
                        type="email"
                        name="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                      />
                    </div>
                    <div className="auth-input-group">
                      <label>Password</label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        autoComplete="current-password"
                        minLength="6"
                        required
                      />
                      <button
                        type="button"
                        className="auth-toggle-password"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? '🙈' : '👁️'}
                      </button>
                    </div>
                    {authErrors.general && <div className="auth-error">{authErrors.general}</div>}
                    <label className="auth-remember">
                      <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                      Remember me
                    </label>
                    <a href="#" className="auth-forgot" onClick={handleForgotPassword}>Forgot password?</a>
                    <button className="btn btn-primary btn-block" type="submit" disabled={authLoading}>
                      {authLoading ? 'Signing in...' : 'Sign in'}
                    </button>
                  </form>
                  <button
                    className="btn btn-ghost btn-block-mt"
                    onClick={fillDemoCredentials}
                    disabled={authLoading}
                  >
                    Fill demo credentials
                  </button>
                  <div className="mock-credentials">
                    <h4 className="mock-credentials-title">
                      Mock credentials (demo)
                    </h4>
                    <div className="mock-credentials-list">
                      <div><strong>Email:</strong> demo@screenvault.app</div>
                      <div><strong>Password:</strong> Demo123!</div>
                    </div>
                  </div>
                </>
              )}
              <div className="auth-switch">
                Don't have an account?{' '}
                <a onClick={() => setView('signup')}>Create account</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ===================== Signup View ===================== */
  if (view === 'signup') {
    return (
      <div className="app">
        <div className="app-header">
          <div className="brand" onClick={() => setView('auth')}>
            <div className="mark">SV</div>ScreenVault
          </div>
        </div>
        <div className="app-main">
          <div className="auth-container">
            <div className="auth-card">
              <button className="btn btn-ghost btn-sm btn-back" onClick={() => setView('auth')}>
                ← Back
              </button>
              <h2>Create account</h2>
              <p className="auth-subtitle">Join ScreenVault today</p>
              {authLoading ? (
                <div className="auth-loading">
                  <div className="auth-spinner"></div>
                  Creating account...
                </div>
              ) : (
                <form onSubmit={handleSignupSubmit} className="auth-form" noValidate>
                  {authErrors.name && <div className="auth-error">{authErrors.name}</div>}
                  {authErrors.email && <div className="auth-error">{authErrors.email}</div>}
                  {authErrors.password && <div className="auth-error">{authErrors.password}</div>}
                  {authErrors.terms && <div className="auth-error">{authErrors.terms}</div>}
                  <div className="auth-input-group">
                    <label>Full name</label>
                    <input name="name" placeholder="John Doe" autoComplete="name" required />
                  </div>
                  <div className="auth-input-group">
                    <label>Email</label>
                    <input type="email" name="email" placeholder="you@example.com" autoComplete="email" required />
                  </div>
                  <div className="auth-input-group">
                    <label>Password</label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      placeholder="••••••••"
                      autoComplete="new-password"
                      minLength="6"
                      required
                    />
                    <button
                      type="button"
                      className="auth-toggle-password"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                  {authErrors.general && <div className="auth-error">{authErrors.general}</div>}
                  <label className="auth-terms">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      required
                    />
                    I agree to the <a href="#" target="_blank" rel="noopener noreferrer">Terms of Service</a> and{' '}
                    <a href="#" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
                  </label>
                  <button className="btn btn-primary btn-block" type="submit" disabled={authLoading}>
                    {authLoading ? 'Creating account...' : 'Create account'}
                  </button>
                </form>
              )}
              <div className="auth-switch">
                Already have an account?{' '}
                <a onClick={() => setView('login')}>Sign in</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ===================== Shared Header ===================== */
  const header = (
    <div className="app-header">
      <div className="brand" onClick={() => setView('gallery')}>
        <div className="mark">SV</div>ScreenVault
      </div>
      <div className="nav-links">
        <a className={view === 'gallery' ? 'active' : ''} onClick={() => setView('gallery')}>Gallery</a>
        <a className={view === 'flows' ? 'active' : ''} onClick={() => setView('flows')}>Flows</a>
        <a className={view === 'compare' ? 'active' : ''} onClick={() => setView('compare')}>Compare</a>
        <a className={view === 'collections' ? 'active' : ''} onClick={() => setView('collections')}>Collections</a>
      </div>
      <div className="user-actions">
        <span className="user-name">{user?.name}</span>
        <button className="btn btn-ghost" onClick={handleLogout}>Sign out</button>
      </div>
    </div>
  );

  /* ===================== Gallery View ===================== */
  if (view === 'gallery') {
    return (
      <div className="app">
        {header}
        <div className="app-main">
          <div className="gallery-header">
            <h1 className="section-title">Gallery</h1>
            <button className="btn btn-primary" onClick={() => setCompareSelection([])}>Clear compare</button>
          </div>
          <div className="filters-bar">
            <div className="search-box">
              <input placeholder="Search screens…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="filter-group">
              {filters?.platforms.map(p => (
                <button key={p} className={`filter-chip ${activeFilters.platform === p ? 'active' : ''}`} onClick={() => setActiveFilters({ ...activeFilters, platform: activeFilters.platform === p ? null : p })}>
                  {p} <span className="remove">×</span>
                </button>
              ))}
              {filters?.categories.map(c => (
                <button key={c} className={`filter-chip ${activeFilters.category === c ? 'active' : ''}`} onClick={() => setActiveFilters({ ...activeFilters, category: activeFilters.category === c ? null : c })}>
                  {c} <span className="remove">×</span>
                </button>
              ))}
              {filters?.types.map(t => (
                <button key={t} className={`filter-chip ${activeFilters.type === t ? 'active' : ''}`} onClick={() => setActiveFilters({ ...activeFilters, type: activeFilters.type === t ? null : t })}>
                  {t} <span className="remove">×</span>
                </button>
              ))}
            </div>
          </div>
          <div className="gallery-grid">
            {filteredScreens.map(s => (
              <div key={s.id} className="screen-card" onClick={() => setSelectedScreen(s)}>
                <ScreenMock screen={s} />
                <div className="card-info">
                  <div className="card-header">
                    <div>
                      <div className="card-title">{s.title}</div>
                      <div className="card-sub">{s.appName}</div>
                    </div>
                    <button className="btn btn-sm btn-ghost" onClick={(e) => { e.stopPropagation(); toggleCompare(s.id); }} title={compareSelection.includes(s.id) ? 'Remove from compare' : 'Add to compare'}>
                      {compareSelection.includes(s.id) ? '✓' : '⊕'}
                    </button>
                  </div>
                  <div className="card-sub">{s.sub}</div>
                  <div className="card-meta">
                    <span className="badge">{s.platform}</span>
                    <span className="badge">{s.category}</span>
                    <span className="badge">{s.type}</span>
                  </div>
                  <div className="card-actions">
                    <button className="btn btn-primary" onClick={() => setSelectedScreen(s)}>View details</button>
                  </div>
                </div>
              </div>
            ))}
            {filteredScreens.length === 0 && <div className="empty-state"><h3>No screens found</h3><p>Try adjusting your filters or search.</p></div>}
          </div>
        </div>
        {selectedScreen && (
          <div className="drawer-overlay" onClick={() => setSelectedScreen(null)}>
            <div className="drawer open" onClick={e => e.stopPropagation()}>
              <div className="drawer-header">
                <div className="drawer-title">{selectedScreen.title}</div>
                <div className="drawer-close" onClick={() => setSelectedScreen(null)}>✕</div>
              </div>
              <div className="drawer-body">
                <div className="mock-detail">
                  <ScreenMock screen={selectedScreen} className="mock-detail-full" />
                </div>
                <div className="tags-row">
                  {selectedScreen.tags.map(t => <span key={t} className="tag">{t}</span>)}
                </div>
                <div className="notes-box">
                  <h4>Notes</h4>
                  <p>{selectedScreen.notes || 'No notes yet.'}</p>
                </div>
              </div>
              <div className="drawer-footer">
                <button className="btn btn-ghost" onClick={() => { setCompareSelection([...compareSelection.filter(x => x !== selectedScreen.id), selectedScreen.id]); setSelectedScreen(null); }}>Compare</button>
                <div className="drawer-actions">
                  {collections.map(c => {
                    const has = c.items.some(i => i.kind === 'screen' && i.itemId === selectedScreen.id);
                    return (
                      <button key={c.id} className={`btn btn-sm ${has ? 'btn-primary' : 'btn-ghost'}`} onClick={() => addToCollection(c.id, 'screen', selectedScreen.id)}>
                        {has ? '✓ Saved' : `Save to ${c.name}`}
                      </button>
                    );
                  })}
                </div>
                {collections.length === 0 && <span className="btn btn-sm btn-ghost">No collections</span>}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ===================== Flows View ===================== */
  if (view === 'flows') {
    return (
      <div className="app">
        {header}
        <div className="app-main">
          <h1 className="section-title">User Flows</h1>
          <div className="flow-grid">
            {flows.map(f => (
              <div key={f.id} className="flow-card">
                <h3>{f.title}</h3>
                <p>{f.description}</p>
                <div className="flow-steps">
                  {f.steps.map(step => {
                    const screen = screens.find(s => s.id === step.screenId);
                    return (
                      <span key={step.screenId} className="flow-step" title={screen?.title || step.label}>
                        {step.label}
                      </span>
                    );
                  })}
                </div>
                <div className="card-meta flow-meta">
                  <span className="badge">{f.appName}</span>
                  <span className="badge">{f.platform}</span>
                  <span className="badge">{f.type}</span>
                </div>
                <div className="flow-actions">
                  {f.steps.map(step => {
                    const screen = screens.find(s => s.id === step.screenId);
                    if (!screen) return null;
                    return (
                      <button key={step.screenId} className="btn btn-sm btn-ghost" onClick={() => setSelectedScreen(screen)}>
                        View {step.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
        {selectedScreen && (
          <div className="drawer-overlay" onClick={() => setSelectedScreen(null)}>
            <div className="drawer open" onClick={e => e.stopPropagation()}>
              <div className="drawer-header">
                <div className="drawer-title">{selectedScreen.title}</div>
                <div className="drawer-close" onClick={() => setSelectedScreen(null)}>✕</div>
              </div>
              <div className="drawer-body">
                <div className="mock-detail">
                  <ScreenMock screen={selectedScreen} className="mock-detail-full" />
                </div>
                <div className="tags-row">
                  {selectedScreen.tags.map(t => <span key={t} className="tag">{t}</span>)}
                </div>
                <div className="notes-box">
                  <h4>Notes</h4>
                  <p>{selectedScreen.notes || 'No notes yet.'}</p>
                </div>
              </div>
              <div className="drawer-footer">
                {collections.map(c => {
                  const has = c.items.some(i => i.kind === 'screen' && i.itemId === selectedScreen.id);
                  return (
                    <button key={c.id} className={`btn btn-sm ${has ? 'btn-primary' : 'btn-ghost'}`} onClick={() => addToCollection(c.id, 'screen', selectedScreen.id)}>
                      {has ? '✓ Saved' : `Save to ${c.name}`}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ===================== Compare View ===================== */
  if (view === 'compare') {
    const compScreens = compareSelection.map(id => screens.find(s => s.id === id)).filter(Boolean);
    return (
      <div className="app">
        {header}
        <div className="app-main">
          <h1 className="section-title">Compare</h1>
          <p className="section-subtitle">Select up to two screens from the gallery to compare side by side.</p>
          {compScreens.length === 0 ? (
            <div className="empty-state"><h3>No screens selected</h3><p>Browse the gallery and tap ⊕ on up to two screens to compare them.</p></div>
          ) : (
            <div className="compare-grid">
              {compScreens.map(s => (
                <div key={s.id} className="compare-card">
                  <ScreenMock screen={s} />
                  <div className="card-info">
                    <div className="card-header">
                      <div>
                        <div className="card-title">{s.title}</div>
                        <div className="card-sub">{s.appName}</div>
                      </div>
                      <button className="btn btn-sm btn-ghost" onClick={() => toggleCompare(s.id)}>✕</button>
                    </div>
                    <div className="card-sub">{s.sub}</div>
                    <div className="card-meta">
                      <span className="badge">{s.platform}</span>
                      <span className="badge">{s.category}</span>
                      <span className="badge">{s.type}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ===================== Collections View ===================== */
  if (view === 'collections') {
    return (
      <div className="app">
        {header}
        <div className="app-main">
          <div className="gallery-header">
            <h1 className="section-title">Collections</h1>
            <button className="btn btn-primary" onClick={() => setView('gallery')}>Browse gallery</button>
          </div>
          <form onSubmit={createCollection} className="auth-form collection-form">
            <input name="name" placeholder="New collection name" required />
            <button className="btn btn-primary" type="submit">Create collection</button>
          </form>
          <div className="collection-list">
            {collections.length === 0 ? (
              <div className="empty-state"><h3>No collections yet</h3><p>Create a collection and save screens from the gallery.</p></div>
            ) : (
              collections.map(c => {
                const screenItems = c.items.filter(i => i.kind === 'screen').map(i => screens.find(s => s.id === i.itemId)).filter(Boolean);
                const flowItems = c.items.filter(i => i.kind === 'flow').map(i => flows.find(f => f.id === i.itemId)).filter(Boolean);
                return (
                  <div key={c.id} className="collection-item">
                    <div>
                      <h4>{c.name}</h4>
                      <p>{c.items.length} item{c.items.length !== 1 ? 's' : ''}</p>
                    </div>
                    <div className="collection-actions">
                      <button className="btn btn-sm btn-ghost" onClick={() => deleteCollection(c.id)}>Delete</button>
                    </div>
                    <div className="collection-tags">
                      {[...screenItems, ...flowItems].map(item => (
                        <span key={item.id} className="tag">{item.title || item.name}</span>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
}