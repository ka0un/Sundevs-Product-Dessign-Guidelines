const { useState, useEffect, useRef } = React;

// ── Sub-components ─────────────────────────────────────

function SectionHeader({ num, title, desc }) {
  return (
    <>
      <div className="sec-header">
        <span className="sec-num">{String(num).padStart(2, "0")}</span>
        <h2 className="sec-title">{title}</h2>
      </div>
      {desc && <p className="sec-desc">{desc}</p>}
    </>
  );
}

function Swatch({ name, hex, css, role, border }) {
  return (
    <div className="swatch">
      <div
        className="swatch-color"
        style={{ background: css, border: border ? "1px solid #eee" : undefined }}
      />
      <div className="swatch-body">
        <div className="swatch-name">{name}</div>
        <div className="swatch-hex">{hex}</div>
        <div className="swatch-role">{role}</div>
      </div>
    </div>
  );
}

// ── CRUD Section ───────────────────────────────────────
function CrudSection() {
  const [selected, setSelected] = useState(crudEmployees[2]);
  const [form, setForm] = useState({ ...crudEmployees[2] });

  const selectRow = (emp) => {
    setSelected(emp);
    setForm({ ...emp });
  };

  const cols = [
    { key: "firstName",  label: "First Name" },
    { key: "lastName",   label: "Last Name" },
    { key: "email",      label: "Email" },
    { key: "phone",      label: "Phone" },
    { key: "dob",        label: "Date of Birth" },
    { key: "occupation", label: "Occupation" },
  ];

  return (
    <div className="crud-shell">
      {/* Table */}
      <div className="crud-table-panel">
        <table className="crud-table">
          <thead>
            <tr>
              {cols.map(c => (
                <th key={c.key}>
                  {c.label}
                  <span className="sort-icon">
                    <svg width="8" height="10" viewBox="0 0 8 10" fill="currentColor">
                      <path d="M4 0L7 4H1L4 0Z" opacity="0.5"/>
                      <path d="M4 10L1 6H7L4 10Z" opacity="0.5"/>
                    </svg>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {crudEmployees.map(emp => (
              <tr
                key={emp.id}
                className={selected?.id === emp.id ? "crud-selected" : ""}
                onClick={() => selectRow(emp)}
              >
                <td>{emp.firstName}</td>
                <td>{emp.lastName}</td>
                <td style={{ color: "var(--color-text-secondary)" }}>{emp.email}</td>
                <td>{emp.phone}</td>
                <td style={{ color: "var(--color-text-secondary)" }}>{emp.dob}</td>
                <td>{emp.occupation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Form */}
      <div className="crud-form-panel">
        {selected ? (
          <>
            <div className="crud-form-heading">{selected.firstName} {selected.lastName}</div>
            <div className="crud-fields">
              {[
                { label: "First Name",   key: "firstName"  },
                { label: "Last Name",    key: "lastName"   },
                { label: "Email",        key: "email"      },
                { label: "Phone",        key: "phone"      },
                { label: "Date of Birth",key: "dob"        },
                { label: "Occupation",   key: "occupation" },
                { label: "Role",         key: "role"       },
              ].map(f => (
                <div key={f.key}>
                  <label className="crud-field-label">{f.label}</label>
                  <input
                    className="crud-field-input"
                    value={form[f.key] || ""}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  />
                </div>
              ))}
              <div className="crud-checkbox-row">
                <input
                  type="checkbox"
                  id="important"
                  checked={form.important || false}
                  onChange={e => setForm(p => ({ ...p, important: e.target.checked }))}
                />
                <label className="crud-checkbox-label" htmlFor="important">Important</label>
              </div>
            </div>
            <div className="crud-form-actions">
              <button className="btn-primary" style={{ flex: 1 }}>Save</button>
              <button className="btn-secondary" onClick={() => setForm({ ...selected })}>Cancel</button>
            </div>
          </>
        ) : (
          <div className="crud-empty">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.4">
              <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9h6M9 12h6M9 15h4"/>
            </svg>
            Select a row to edit
          </div>
        )}
      </div>
    </div>
  );
}

// ── App ────────────────────────────────────────────────
function App() {
  const [active, setActive] = useState("colors");

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActive(id);
  };

  useEffect(() => {
    const allIds = navGroups.flatMap(g => g.items.map(i => i.id));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) setActive(e.target.id);
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    allIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div style={{ display: "flex" }}>

      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-logo">
            <div className="brand-mark">SD</div>
            <span className="brand-name">Sundevs</span>
          </div>
          <div className="brand-sub">UI Design Guidelines · v1.0</div>
        </div>

        <nav className="sidebar-nav">
          {navGroups.map((group, gi) => (
            <div key={gi}>
              <div className="nav-group-label">{group.label}</div>
              {group.items.map(item => (
                <button
                  key={item.id}
                  className={`nav-item${active === item.id ? " active" : ""}`}
                  onClick={() => scrollTo(item.id)}
                >
                  <span className="nav-dot" />
                  {item.label}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          Satoshi · Lumo Tokens<br />Updated April 2026
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="main">

        {/* Hero */}
        <div className="hero">
          <div className="hero-grid" />
          <div className="hero-inner">
            <div className="hero-pill">
              <div className="hero-pill-dot" />
              Sundevs Product Design
            </div>
            <h1>
              UI Design<br />
              <span className="muted">Guidelines</span>
            </h1>
            <p className="hero-desc">
              A unified design language for building consistent, accessible,
              and refined product interfaces across the Sundevs platform.
            </p>
            <div className="hero-stats">
              <div className="hero-stat">
                <div className="hero-stat-value">Satoshi</div>
                <div className="hero-stat-label">Primary typeface</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-value">3</div>
                <div className="hero-stat-label">Radius tokens</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-value">5</div>
                <div className="hero-stat-label">Spacing steps</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-value">12+</div>
                <div className="hero-stat-label">Color roles</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-value">4</div>
                <div className="hero-stat-label">Shadow levels</div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Content ── */}
        <div className="content">

          {/* ─────── 01 COLORS ─────── */}
          <section id="colors">
            <SectionHeader
              num={1} title="Color System"
              desc="Colors are defined as semantic tokens, always use token names in code, never raw values. This ensures global changes propagate consistently and themes can be swapped without code changes."
            />
            {colorGroups.map((group, gi) => (
              <div key={gi} className="color-group">
                <div className="color-group-title">{group.title}</div>
                <div className="color-group-desc">{group.desc}</div>
                <div className="swatches">
                  {group.swatches.map((sw, si) => <Swatch key={si} {...sw} />)}
                </div>
              </div>
            ))}
          </section>

          {/* ─────── 02 BACKGROUNDS ─────── */}
          <section id="backgrounds">
            <SectionHeader
              num={2} title="Backgrounds & Gradients"
              desc="The page background uses a three-layer fixed gradient system derived from the Vaadin Lumo design tokens. The dark theme is directly inspired by Starpass — Vaadin's flagship admin demo — using deep navy hues (hsl 214–220, 22–35% saturation) layered with subtle radial glows. It adapts fully between light and dark themes using CSS custom properties, no separate gradient values needed in product code."
            />

            {/* Live preview grid */}
            <div className="bg-preview-grid">

              {/* Light mode */}
              <div className="bg-preview">
                <div className="bg-preview-canvas" style={{
                  background: `
                    radial-gradient(83% 132% at 76% 20%, transparent 84%, rgba(255,255,255,0.8) 100%),
                    radial-gradient(50% 80% at 25% 70%, rgba(177,200,231,0.4) 0%, transparent 100%),
                    linear-gradient(to bottom right, rgb(239,243,250) 20%, rgb(221,227,238) 50%, rgb(231,241,243) 100%)
                  `,
                }}>
                  <div className="bg-preview-card" style={{
                    background: `radial-gradient(circle at 25% 0%, rgba(255,255,255,0.9), transparent 50%), rgba(250,250,250,0.7)`,
                    backdropFilter: 'blur(8px)',
                    boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.6), 0 2px 12px rgba(29,37,52,0.08)',
                  }}>
                    <div className="bg-preview-card-title" style={{ color: '#1d2534' }}>Surface card</div>
                    <div className="bg-preview-card-sub" style={{ color: '#1d2534' }}>--view-background · light</div>
                  </div>
                </div>
                <div className="bg-preview-footer">
                  <div className="bg-preview-label">Light Mode</div>
                  <div className="bg-preview-value">hsl(220, 35%, base) · fixed attachment</div>
                </div>
              </div>

              {/* Dark mode */}
              <div className="bg-preview">
                <div className="bg-preview-canvas" style={{
                  background: `
                    radial-gradient(83% 132% at 76% 20%, transparent 84%, rgba(0,0,0,0.8) 100%),
                    radial-gradient(50% 80% at 25% 70%, rgba(27,41,54,0.4) 0%, transparent 100%),
                    linear-gradient(to bottom right, rgb(18,21,28) 20%, rgb(12,14,19) 50%, rgb(11,15,19) 100%)
                  `,
                }}>
                  <div className="bg-preview-card" style={{
                    background: `radial-gradient(circle at 25% 0%, rgba(255,255,255,0.06), transparent 50%), rgba(29,37,52,0.55)`,
                    backdropFilter: 'blur(8px)',
                    boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.07), 0 2px 12px rgba(0,0,0,0.3)',
                  }}>
                    <div className="bg-preview-card-title" style={{ color: 'rgba(255,255,255,0.92)' }}>Surface card</div>
                    <div className="bg-preview-card-sub" style={{ color: 'rgba(255,255,255,0.45)' }}>--view-background · dark</div>
                  </div>
                </div>
                <div className="bg-preview-footer-dark">
                  <div className="bg-preview-label-dark">Dark Mode</div>
                  <div className="bg-preview-value-dark">hsl(220, 22%, base) · fixed attachment</div>
                </div>
              </div>
            </div>

            {/* Layer breakdown */}
            <div className="card">
              <div className="card-body">
                <div className="card-label">Light Mode, Gradient Layers (stacked, front to back)</div>
                <div className="bg-layer-list">
                  {[
                    {
                      name: "grad3 · Top-right glow",
                      swatch: "radial-gradient(circle, rgba(255,255,255,0.8), rgba(255,255,255,0))",
                      desc: "Radial: 83% × 132% at 76% 20%, soft white bloom fading in top-right corner",
                      code: "radial-gradient(83% 132% at 76% 20%, transparent 84%, rgba(255,255,255,.8) 100%)",
                    },
                    {
                      name: "grad2 · Bottom-left fill",
                      swatch: "radial-gradient(circle, rgba(177,200,231,0.5), rgba(177,200,231,0))",
                      desc: "Radial: 50% × 80% at 25% 70%, periwinkle-blue depth at 40% opacity",
                      code: "radial-gradient(50% 80% at 25% 70%, rgba(177,200,231,.4) 0%, transparent 100%)",
                    },
                    {
                      name: "grad1 · Directional sweep",
                      swatch: "linear-gradient(to bottom right, rgb(239,243,250), rgb(221,227,238))",
                      desc: "Linear: top-left → bottom-right, pale ice-blue (#EFF3FA) fading to cool mist (#E7F1F3)",
                      code: "linear-gradient(to bottom right, #EFF3FA 20%, #DDE3EE 50%, #E7F1F3 100%)",
                    },
                    {
                      name: "base · Solid fallback",
                      swatch: "linear-gradient(rgb(221,227,238), rgb(221,227,238))",
                      desc: "Solid base colour, shown if gradients fail or in forced-colors mode",
                      code: "rgb(221, 227, 238)   ·   hsl(220, 35%, 90%)",
                    },
                  ].map((layer, i) => (
                    <div key={i} className="bg-layer-row">
                      <div className="bg-layer-swatch" style={{ background: layer.swatch }} />
                      <div className="bg-layer-info">
                        <div className="bg-layer-name">{layer.name}</div>
                        <div className="bg-layer-desc">{layer.desc}</div>
                        <div className="bg-layer-code">{layer.code}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="divider" />

                <div className="card-label">Dark Mode, Gradient Layers (stacked, front to back)</div>
                <div className="bg-layer-list">
                  {[
                    {
                      name: "grad3 · Top-right vignette",
                      swatch: "radial-gradient(circle, rgba(0,0,0,0.8), rgba(0,0,0,0))",
                      desc: "Radial: 83% × 132% at 76% 20%, deep black vignette that deepens the top-right corner",
                      code: "radial-gradient(83% 132% at 76% 20%, transparent 84%, rgba(0,0,0,.8) 100%)",
                    },
                    {
                      name: "grad2 · Bottom-left depth",
                      swatch: "radial-gradient(circle, rgba(27,41,54,0.5), rgba(27,41,54,0))",
                      desc: "Radial: 50% × 80% at 25% 70%, dark navy-blue radial at 40% opacity",
                      code: "radial-gradient(50% 80% at 25% 70%, rgba(27,41,54,.4) 0%, transparent 100%)",
                    },
                    {
                      name: "grad1 · Directional sweep",
                      swatch: "linear-gradient(to bottom right, rgb(18,21,28), rgb(11,15,19))",
                      desc: "Linear: top-left → bottom-right, near-black navy (#12151C) to deep ink (#0B0F13)",
                      code: "linear-gradient(to bottom right, #12151C 20%, #0C0E13 50%, #0B0F13 100%)",
                    },
                    {
                      name: "base · Solid fallback",
                      swatch: "linear-gradient(rgb(22,26,34), rgb(22,26,34))",
                      desc: "Solid base colour, dark navy fallback",
                      code: "rgb(22, 26, 34)   ·   hsl(220, 22%, 11%)",
                    },
                  ].map((layer, i) => (
                    <div key={i} className="bg-layer-row">
                      <div className="bg-layer-swatch" style={{ background: layer.swatch, border: '1px solid rgba(255,255,255,0.1)' }} />
                      <div className="bg-layer-info">
                        <div className="bg-layer-name">{layer.name}</div>
                        <div className="bg-layer-desc">{layer.desc}</div>
                        <div className="bg-layer-code">{layer.code}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="divider" />

                <div className="card-label">Surface / Card Background (--view-background)</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  {[
                    {
                      label: "Light", mode: "light",
                      bg: "radial-gradient(circle at 25% 0%, rgba(255,255,255,0.9), transparent 50%), rgba(250,250,250,0.7)",
                      shadow: "inset 0 0 0 1px rgba(255,255,255,0.6), 0 2px 12px rgba(29,37,52,0.08)",
                      textColor: "#1d2534", subColor: "rgba(29,37,52,0.5)",
                      wrapBg: "#DDE3EE",
                      code: "radial-gradient(circle at 25% 0%, hsl(0 0% 100% / .3), transparent 50%), hsl(220 35% 100% / .8)",
                    },
                    {
                      label: "Dark", mode: "dark",
                      bg: "radial-gradient(circle at 25% 0%, rgba(255,255,255,0.06), transparent 50%), rgba(29,37,52,0.55)",
                      shadow: "inset 0 0 0 1px rgba(255,255,255,0.07), 0 4px 16px rgba(0,0,0,0.4)",
                      textColor: "rgba(255,255,255,0.92)", subColor: "rgba(255,255,255,0.4)",
                      wrapBg: "#0C0E13",
                      code: "radial-gradient(circle at 25% 0%, hsl(0 0% 54% / .1), transparent 50%), hsl(220 22% 13% / .7)",
                    },
                  ].map((v, i) => (
                    <div key={i} style={{ borderRadius: 'var(--r-l)', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
                      <div style={{ background: v.wrapBg, padding: '20px 20px 0', height: 100, display: 'flex', alignItems: 'flex-end' }}>
                        <div style={{
                          background: v.bg, backdropFilter: 'blur(8px)',
                          boxShadow: v.shadow,
                          borderRadius: 'var(--r-l) var(--r-l) 0 0',
                          padding: '14px 18px', width: '100%',
                        }}>
                          <div style={{ fontSize: '0.875rem', fontWeight: 700, color: v.textColor }}>Card surface</div>
                          <div style={{ fontSize: '0.75rem', color: v.subColor, marginTop: 2 }}>--view-background · {v.label.toLowerCase()}</div>
                        </div>
                      </div>
                      <div style={{ padding: '12px 16px', background: 'white', borderTop: '1px solid var(--color-border)' }}>
                        <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--color-text-secondary)', marginBottom: 3 }}>{v.label} mode</div>
                        <code style={{ fontSize: '0.625rem', wordBreak: 'break-all', lineHeight: 1.5 }}>{v.code}</code>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="divider" />

                <div className="card-label">Usage</div>
                <table className="type-table">
                  <thead><tr><th>Token</th><th>Applied to</th><th>Notes</th></tr></thead>
                  <tbody>
                    <tr>
                      <td><code>--bg</code></td>
                      <td style={{ color: 'var(--color-text-tertiary)' }}>html element</td>
                      <td style={{ color: 'var(--color-text-tertiary)', fontSize: '0.8125rem' }}>background-attachment: fixed, stays anchored during scroll</td>
                    </tr>
                    <tr>
                      <td><code>--view-background</code></td>
                      <td style={{ color: 'var(--color-text-tertiary)' }}>Cards, panels, dialogs</td>
                      <td style={{ color: 'var(--color-text-tertiary)', fontSize: '0.8125rem' }}>Semi-transparent, layers over --bg for depth</td>
                    </tr>
                    <tr>
                      <td><code>--view-glow</code></td>
                      <td style={{ color: 'var(--color-text-tertiary)' }}>Part of --view-background</td>
                      <td style={{ color: 'var(--color-text-tertiary)', fontSize: '0.8125rem' }}>White radial bloom at top-left of each card surface</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ─────── 03 TYPOGRAPHY ─────── */}
          <section id="typography">
            <SectionHeader
              num={3} title="Typography"
              desc="Satoshi is chosen for its geometric precision, wide weight range, and distinctive character, qualities that balance authority with approachability. Use weight and size to create hierarchy, never relying on color alone."
            />

            {/* Specimen */}
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-body">
                <div className="card-label">Primary Typeface</div>
                <div style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 1, color: "var(--color-primary)" }}>
                  Satoshi
                </div>
                <div style={{ fontSize: "var(--fs-l)", color: "var(--color-text-secondary)", marginTop: 10, maxWidth: 520 }}>
                  A geometric sans-serif with expressive weight range. Fallback stack:{" "}
                  <code>system-ui, ui-sans-serif, sans-serif</code>
                </div>
                <div style={{ fontSize: "var(--fs-m)", color: "var(--color-text-tertiary)", fontWeight: 400, marginTop: 12, letterSpacing: "0.01em", maxWidth: 560 }}>
                  ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />
                  abcdefghijklmnopqrstuvwxyz<br />
                  0123456789 !@#$%&amp;()+-=
                </div>
                <div className="specimen-weights">
                  {[["Light", 300], ["Regular", 400], ["Medium", 500], ["Bold", 700], ["Black", 900]].map(([label, w]) => (
                    <div key={w} className="weight-item">
                      <div className="weight-glyph" style={{ fontWeight: w }}>Aa</div>
                      <div className="weight-label">{label} {w}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Scale table */}
            <div className="card">
              <table className="type-table">
                <thead>
                  <tr>
                    <th>Scale</th>
                    <th>Size</th>
                    <th>Rem</th>
                    <th>Weight</th>
                    <th>Usage</th>
                    <th>Preview</th>
                  </tr>
                </thead>
                <tbody>
                  {typeScale.map((t, i) => (
                    <tr key={i}>
                      <td><code>{t.size}</code></td>
                      <td style={{ color: "var(--color-text-tertiary)" }}>{t.px}</td>
                      <td><code>{t.rem}</code></td>
                      <td style={{ color: "var(--color-text-tertiary)" }}>{t.weight}</td>
                      <td style={{ color: "var(--color-text-tertiary)", fontSize: "0.8125rem" }}>{t.usage}</td>
                      <td>
                        <span style={{
                          fontSize: t.rem,
                          fontWeight: parseInt(t.weight.split("–")[1] || t.weight),
                          color: "var(--color-primary)",
                          lineHeight: 1.1,
                          display: "block",
                        }}>
                          The quick brown fox
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* ─────── 04 SPACING ─────── */}
          <section id="spacing">
            <SectionHeader
              num={4} title="Spacing System"
              desc="A 5-step scale rooted in multiples of 4px. Consistent spacing creates visual rhythm and makes layouts predictable across screen sizes and component densities."
            />
            <div className="card">
              <div className="card-body">
                {spacingData.map((s, i) => (
                  <div key={i} className="sp-row">
                    <span className="sp-tag">{s.tag}</span>
                    <div className="sp-bar-wrap">
                      <div className="sp-bar" style={{ width: `${s.pct}%` }} />
                    </div>
                    <span className="sp-px">{s.px}</span>
                    <span className="sp-rem"><code>{s.rem}</code></span>
                    <span className="sp-use">{s.use}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ─────── 05 BORDER RADIUS ─────── */}
          <section id="radii">
            <SectionHeader
              num={5} title="Border Radius"
              desc="Three semantic radius tokens create a consistent softness hierarchy. Larger containers use larger radii; compact inline elements use smaller ones. The full pill is reserved for tags, avatars, and status indicators."
            />
            <div className="card">
              <div className="card-body">
                <div className="radii-grid">
                  {radiiData.map((r, i) => (
                    <div key={i} className="radii-item">
                      <div className="radii-box" style={{ borderRadius: r.value }}>
                        {r.value}
                      </div>
                      <div className="radii-label">
                        <div className="radii-name">{r.name}</div>
                        <div className="radii-token"><code>{r.token}</code></div>
                        <div className="radii-use">{r.use}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ─────── 06 SHADOWS ─────── */}
          <section id="shadows">
            <SectionHeader
              num={6} title="Shadows & Elevation"
              desc="Four shadow levels communicate depth and elevation. Avoid mixing shadow levels within a single stacking context. Prefer XS and S in most UI surfaces."
            />
            <div className="card">
              <div className="card-body">
                <div className="shadows-grid">
                  {shadowData.map((s, i) => (
                    <div key={i} className="shadow-card" style={{ boxShadow: s.css }}>
                      <div className="shadow-name">{s.name}</div>
                      <div className="shadow-use">{s.use}</div>
                    </div>
                  ))}
                </div>

                <div className="divider" />

                <div className="card-label">CSS Values</div>
                <table className="type-table">
                  <thead>
                    <tr><th>Token</th><th>CSS</th></tr>
                  </thead>
                  <tbody>
                    {shadowData.map((s, i) => (
                      <tr key={i}>
                        <td><code>--shadow-{s.name.toLowerCase()}</code></td>
                        <td style={{ fontSize: "0.75rem", color: "var(--color-text-tertiary)", wordBreak: "break-all" }}>{s.css}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ─────── 07 COMPONENT SIZES ─────── */}
          <section id="sizes">
            <SectionHeader
              num={7} title="Component Sizes"
              desc="A unified height scale for all interactive controls, buttons, inputs, selects, and toggles. Using size tokens ensures consistent touch targets (minimum 30px) and visual alignment across components."
            />
            <div className="card">
              <div className="card-body">
                <div className="sizes-list">
                  {sizeData.map((s, i) => (
                    <div key={i} className="size-row">
                      <div
                        className="size-block"
                        style={{
                          height: s.px,
                          width: `${Math.max(48, parseInt(s.px) * 2.2)}px`,
                        }}
                      >
                        {s.tag}
                      </div>
                      <div className="size-info">
                        <span className="size-tag">{s.tag}</span>
                        <span className="size-val">
                          {s.px} · <code>{s.rem}</code>
                        </span>
                        <span className="size-desc">{s.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ─────── 08 BUTTONS ─────── */}
          <section id="buttons">
            <SectionHeader
              num={8} title="Buttons"
              desc="The button hierarchy, Primary → Secondary → Tertiary, reflects decreasing visual weight. Place at most one Primary button per view. Use Error and Success variants only for confirming irreversible or critical actions."
            />

            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-body">
                <div className="card-label">Variants</div>
                {buttonVariants.map((v, i) => (
                  <div key={i} className="btn-row">
                    <span className="btn-row-label">{v.label}</span>
                    <button className={`btn ${v.cls}`}>{v.label}</button>
                    <button className={`btn ${v.cls}`} disabled>{v.label}</button>
                    <span className="btn-desc">{v.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <div className="card-label">Sizes</div>
                <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                  <button className="btn btn-primary btn-sm">Small</button>
                  <button className="btn btn-primary">Medium</button>
                  <button className="btn btn-primary btn-lg">Large</button>
                  <button className="btn btn-primary btn-xl">X-Large</button>
                </div>

                <div className="divider" />

                <div className="card-label">All variants at Medium size</div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                  <button className="btn btn-primary">Primary</button>
                  <button className="btn btn-secondary">Secondary</button>
                  <button className="btn btn-tertiary">Tertiary</button>
                  <button className="btn btn-error">Delete</button>
                  <button className="btn btn-success">Confirm</button>
                </div>
              </div>
            </div>
          </section>

          {/* ─────── 09 INPUTS ─────── */}
          <section id="inputs">
            <SectionHeader
              num={9} title="Input Fields"
              desc="Inputs use a 1.5px border at border-radius M (7px). Focus states show a 3px offset ring in primary color. Error states shift border color to semantic error. Never rely only on color to indicate error, pair with an error message."
            />
            <div className="card">
              <div className="card-body">
                <div className="input-grid">

                  <div className="field">
                    <label className="field-label">Default</label>
                    <input className="field-input" type="text" placeholder="Placeholder text" />
                    <span className="field-hint">Helper text for additional context</span>
                  </div>

                  <div className="field">
                    <label className="field-label">Focused</label>
                    <input
                      className="field-input"
                      type="text"
                      placeholder="Click to focus"
                      style={{ borderColor: "var(--color-primary)", boxShadow: "0 0 0 3px rgba(29,37,52,0.08)" }}
                    />
                    <span className="field-hint">Primary-color ring on focus</span>
                  </div>

                  <div className="field">
                    <label className="field-label">Error</label>
                    <input className="field-input is-error" type="text" defaultValue="invalid.email" />
                    <span className="field-error">Please enter a valid email address</span>
                  </div>

                  <div className="field">
                    <label className="field-label">Disabled</label>
                    <input className="field-input is-disabled" type="text" defaultValue="500.00 EUR" disabled />
                    <span className="field-hint">Read-only / disabled state</span>
                  </div>

                </div>
              </div>
            </div>
          </section>

          {/* ─────── 10 BADGES ─────── */}
          <section id="badges">
            <SectionHeader
              num={10} title="Badges"
              desc="Badges label status, category, or count. Use soft badges in most contexts, reserve filled badges for high-visibility or standalone contexts. Always use uppercase text and limit to 1–2 words."
            />
            <div className="card">
              <div className="card-body">

                <div className="subsec-title">Soft (Outline)</div>
                <div className="badge-row" style={{ marginBottom: 24 }}>
                  <span className="badge badge-default-soft">Default</span>
                  <span className="badge badge-success-soft">Success</span>
                  <span className="badge badge-error-soft">Error</span>
                  <span className="badge badge-warning-soft">Warning</span>
                </div>

                <div className="divider" style={{ margin: "0 0 20px" }} />

                <div className="subsec-title">Filled</div>
                <div className="badge-row" style={{ marginBottom: 24 }}>
                  <span className="badge badge-default-filled">Default</span>
                  <span className="badge badge-success-filled">Success</span>
                  <span className="badge badge-error-filled">Error</span>
                  <span className="badge badge-warning-filled">Warning</span>
                </div>

                <div className="divider" style={{ margin: "0 0 20px" }} />

                <div className="subsec-title">In Context, User List</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    { name: "Maria Santos",  email: "maria@sundevs.com",  role: "Admin",     status: "Active",   statusCls: "badge-success-filled" },
                    { name: "James Okafor",  email: "james@sundevs.com",  role: "Developer", status: "Inactive", statusCls: "badge-default-soft" },
                    { name: "Li Wei",        email: "li@sundevs.com",     role: "Designer",  status: "Pending",  statusCls: "badge-warning-soft" },
                    { name: "Sara Müller",   email: "sara@sundevs.com",   role: "QA",        status: "Error",    statusCls: "badge-error-soft" },
                  ].map((row, i) => (
                    <div key={i} className="context-row">
                      <div className="avatar">
                        {row.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: "var(--fs-s)" }}>{row.name}</div>
                        <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-tertiary)" }}>{row.email}</div>
                      </div>
                      <span className={`badge badge-default-soft`}>{row.role}</span>
                      <span className={`badge ${row.statusCls}`}>{row.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ─────── 10 NOTIFICATIONS ─────── */}
          <section id="notifications">
            <SectionHeader
              num={11} title="Notifications"
              desc="Inline notifications surface contextual feedback without interrupting flow. Each maps to a semantic color. Show at most one notification at a time per context area. Always include a clear title and a concise message."
            />
            <div className="card">
              <div className="card-body">
                <div className="notif-list">
                  <div className="notif info">
                    <div className="notif-icon" style={{ background: "rgba(29,37,52,0.12)", color: "var(--color-primary)" }}>
                      <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="8" cy="8" r="6.5"/><path d="M8 7v5"/><circle cx="8" cy="4.5" r="0.8" fill="currentColor" stroke="none"/></svg>
                    </div>
                    <div>
                      <span className="notif-title">Information</span>
                      <span className="notif-text">This action will affect all team members in your workspace.</span>
                    </div>
                  </div>

                  <div className="notif success">
                    <div className="notif-icon" style={{ background: "hsla(160,88%,27%,0.15)", color: "var(--color-success-text)" }}>
                      <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8l3.5 3.5L13 5"/></svg>
                    </div>
                    <div>
                      <span className="notif-title">Changes saved</span>
                      <span className="notif-text">Your profile has been updated successfully.</span>
                    </div>
                  </div>

                  <div className="notif error">
                    <div className="notif-icon" style={{ background: "hsla(342,68%,51%,0.15)", color: "var(--color-error-text)" }}>
                      <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>
                    </div>
                    <div>
                      <span className="notif-title">Upload failed</span>
                      <span className="notif-text">The file exceeds the maximum size limit of 10 MB. Please compress it and try again.</span>
                    </div>
                  </div>

                  <div className="notif warning">
                    <div className="notif-icon" style={{ background: "hsla(48,100%,50%,0.2)", color: "var(--color-warning-text)" }}>
                      <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2L14.5 13H1.5L8 2z"/><path d="M8 6v4"/><circle cx="8" cy="11.5" r="0.7" fill="currentColor" stroke="none"/></svg>
                    </div>
                    <div>
                      <span className="notif-title">Session expiring</span>
                      <span className="notif-text">Your session will expire in 5 minutes. Save your work to avoid losing changes.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </section>

          {/* ─────── 12 GRIDS & LAYOUTS ─────── */}
          <section id="layouts">
            <SectionHeader
              num={12} title="Grids and Layouts"
              desc="All layouts use a 12-column grid with token-based gutters. Choose a layout pattern based on content density, not personal preference. Consistent spatial structure makes interfaces feel stable and trustworthy."
            />

            {/* 12-col grid */}
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-body">
                <div className="layout-section">
                  <div className="layout-label">12-Column Grid</div>
                  <div className="layout-desc">The base grid divides content into 12 equal columns with a 16px gutter (--sp-m). Columns collapse to 6 at medium and 1 at small viewports. Never use arbitrary pixel widths for layout columns.</div>
                  <div className="col-grid-demo" style={{ marginBottom: 12 }}>
                    {Array.from({ length: 12 }, (_, i) => (
                      <div key={i} className="col-cell active" style={{ opacity: 0.75 }}>
                        {i + 1}
                      </div>
                    ))}
                  </div>
                  <table className="col-span-table">
                    <thead>
                      <tr><th>Span</th><th>Columns</th><th>Use case</th><th>Visual</th></tr>
                    </thead>
                    <tbody>
                      {[
                        { span: "Full width", cols: "12 / 12", use: "Hero sections, data tables, full-bleed content", pct: 100 },
                        { span: "Three-quarter", cols: "9 / 12", use: "Main content area with narrow sidebar", pct: 75 },
                        { span: "Two-thirds", cols: "8 / 12", use: "Article body, form sections", pct: 66 },
                        { span: "Half", cols: "6 / 12", use: "Side-by-side cards, split views", pct: 50 },
                        { span: "One-third", cols: "4 / 12", use: "Feature cards, stat blocks", pct: 33 },
                        { span: "Quarter", cols: "3 / 12", use: "Narrow sidebars, icon tiles", pct: 25 },
                      ].map((r, i) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 600 }}>{r.span}</td>
                          <td><code>{r.cols}</code></td>
                          <td style={{ color: "var(--color-text-tertiary)", fontSize: "0.8125rem" }}>{r.use}</td>
                          <td style={{ width: 140 }}>
                            <div className="span-bar" style={{ width: `${r.pct}%` }} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Layout patterns */}
            <div className="card">
              <div className="card-body">
                <div className="card-label">Page Layout Patterns</div>
                <div className="layout-grid-4" style={{ marginBottom: 28 }}>

                  {/* Full width */}
                  <div>
                    <div className="layout-diagram">
                      <div className="layout-diagram-inner">
                        <div className="layout-block accent" style={{ height: 24 }}>Header</div>
                        <div className="layout-block primary" style={{ flex: 1, minHeight: 60 }}>Content</div>
                        <div className="layout-block" style={{ height: 18 }}>Footer</div>
                      </div>
                    </div>
                    <div className="layout-name">Full Width</div>
                    <div style={{ fontSize: "0.625rem", color: "var(--color-text-disabled)", textAlign: "center", marginTop: 2 }}>Tables, dashboards</div>
                  </div>

                  {/* Sidebar + content */}
                  <div>
                    <div className="layout-diagram">
                      <div className="layout-diagram-inner">
                        <div className="layout-block accent" style={{ height: 24 }}>Header</div>
                        <div style={{ display: "flex", gap: 6, flex: 1 }}>
                          <div className="layout-block primary" style={{ width: 40, flexShrink: 0, minHeight: 60 }}>Nav</div>
                          <div className="layout-block" style={{ flex: 1 }}>Content</div>
                        </div>
                      </div>
                    </div>
                    <div className="layout-name">Sidebar + Content</div>
                    <div style={{ fontSize: "0.625rem", color: "var(--color-text-disabled)", textAlign: "center", marginTop: 2 }}>Apps, admin panels</div>
                  </div>

                  {/* Split */}
                  <div>
                    <div className="layout-diagram">
                      <div className="layout-diagram-inner">
                        <div className="layout-block accent" style={{ height: 24 }}>Header</div>
                        <div style={{ display: "flex", gap: 6, flex: 1 }}>
                          <div className="layout-block primary" style={{ flex: 1, minHeight: 60 }}>Main</div>
                          <div className="layout-block" style={{ flex: 1 }}>Detail</div>
                        </div>
                      </div>
                    </div>
                    <div className="layout-name">Master / Detail</div>
                    <div style={{ fontSize: "0.625rem", color: "var(--color-text-disabled)", textAlign: "center", marginTop: 2 }}>List views, email</div>
                  </div>

                  {/* Centered */}
                  <div>
                    <div className="layout-diagram">
                      <div className="layout-diagram-inner" style={{ alignItems: "center", justifyContent: "center" }}>
                        <div className="layout-block accent" style={{ height: 24, width: "100%" }}>Header</div>
                        <div className="layout-block primary" style={{ width: "70%", minHeight: 60 }}>Centered</div>
                      </div>
                    </div>
                    <div className="layout-name">Centered Content</div>
                    <div style={{ fontSize: "0.625rem", color: "var(--color-text-disabled)", textAlign: "center", marginTop: 2 }}>Forms, settings, auth</div>
                  </div>
                </div>

                <div className="divider" />
                <div className="card-label">Card Grid Patterns</div>
                <div className="layout-grid-3" style={{ marginBottom: 24 }}>
                  {[
                    { cols: 2, label: "2-Column Grid", use: "Detail cards, stat blocks" },
                    { cols: 3, label: "3-Column Grid", use: "Feature tiles, dashboards" },
                    { cols: 4, label: "4-Column Grid", use: "Media thumbnails, compact tiles" },
                  ].map((g, i) => (
                    <div key={i}>
                      <div className="layout-diagram">
                        <div style={{ padding: 8, display: "grid", gridTemplateColumns: `repeat(${g.cols}, 1fr)`, gap: 5, background: "var(--color-bg)" }}>
                          {Array.from({ length: g.cols * 2 }, (_, j) => (
                            <div key={j} className="layout-block" style={{ height: 36, borderRadius: "var(--r-s)" }}>
                              {j === 0 ? "Card" : ""}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="layout-name">{g.label}</div>
                      <div style={{ fontSize: "0.625rem", color: "var(--color-text-disabled)", textAlign: "center", marginTop: 2 }}>{g.use}</div>
                    </div>
                  ))}
                </div>

                <div className="divider" />
                <div className="card-label">Spacing Between Layout Regions</div>
                <table className="col-span-table">
                  <thead>
                    <tr><th>Region pair</th><th>Token</th><th>Value</th><th>Note</th></tr>
                  </thead>
                  <tbody>
                    {[
                      { pair: "Page edge padding", token: "--sp-xl", val: "40px", note: "Minimum outer gutter on desktop" },
                      { pair: "Section to section", token: "--sp-xl", val: "40px", note: "Vertical gap between major content blocks" },
                      { pair: "Card to card", token: "--sp-m", val: "16px", note: "Gap between sibling cards in a grid" },
                      { pair: "Inside card padding", token: "--sp-l", val: "24px", note: "Consistent internal padding for all cards" },
                      { pair: "Form field rows", token: "--sp-m", val: "16px", note: "Vertical gap between input rows" },
                      { pair: "Inline element gap", token: "--sp-s", val: "8px", note: "Between icon and label, badge and text" },
                    ].map((r, i) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 600 }}>{r.pair}</td>
                        <td><code>{r.token}</code></td>
                        <td style={{ color: "var(--color-text-tertiary)" }}>{r.val}</td>
                        <td style={{ color: "var(--color-text-tertiary)", fontSize: "0.8125rem" }}>{r.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ─────── 13 CRUD ─────── */}
          <section id="crud">
            <SectionHeader
              num={13} title="CRUD / Data Tables"
              desc="The master-detail layout pairs a scrollable data table with a contextual edit form. Clicking any row loads its values into the form panel. This pattern is used across all admin and management views in the Sundevs platform."
            />
            <div className="card">
              <div className="card-body" style={{ padding: 0 }}>
                <CrudSection />
              </div>
            </div>
            <div className="card" style={{ marginTop: 16 }}>
              <div className="card-body">
                <div className="card-label">Usage Rules</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  {[
                    { rule: "Always show a selected state", detail: "Highlight the active row with --color-primary-10 background so users know which record they are editing." },
                    { rule: "Sticky column headers", detail: "Keep headers visible on scroll using position: sticky so column context is never lost in long lists." },
                    { rule: "Form mirrors table columns", detail: "The edit form should expose exactly the same fields shown in the table, plus any additional detail fields." },
                    { rule: "Inline validation on blur", detail: "Validate each field when the user leaves it, not on submit. Show the error message below the field immediately." },
                  ].map((item, i) => (
                    <div key={i} style={{ padding: "14px 16px", background: "var(--color-bg)", borderRadius: "var(--r-m)", border: "1px solid var(--color-border)" }}>
                      <div style={{ fontSize: "var(--fs-s)", fontWeight: 700, color: "var(--color-text-primary)", marginBottom: 4 }}>{item.rule}</div>
                      <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)", lineHeight: 1.5 }}>{item.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ─────── 14 DOS & DONTS ─────── */}
          <section id="dosdonts">
            <SectionHeader
              num={14} title="Do's and Don'ts"
              desc="Concrete examples of correct and incorrect usage. Follow these patterns to maintain visual consistency, accessibility, and interaction quality across all Sundevs product surfaces."
            />

            {/* 1. Icons */}
            <div className="dd-pair">
              <div className="dd-topic">Icons and Visual Indicators</div>
              <div className="dd-rule">Use flat, single-color icons from the Vaadin icon set. Avoid colorful emoji characters in UI elements, they render inconsistently across platforms and undermine visual hierarchy.</div>
              <div className="dd-grid">
                <div className="dd-card dont">
                  <div className="dd-header dont">
                    <div className="dd-icon dont">✕</div>
                    Don't
                  </div>
                  <div className="dd-body">
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {[
                        { icon: "🟢", label: "Online", color: "rgba(29,37,52,0.08)", text: "rgba(29,37,52,0.98)" },
                        { icon: "✅", label: "Task complete", color: "rgba(29,37,52,0.08)", text: "rgba(29,37,52,0.98)" },
                        { icon: "🔴", label: "Error occurred", color: "rgba(29,37,52,0.08)", text: "rgba(29,37,52,0.98)" },
                      ].map((item, i) => (
                        <div key={i} className="flat-tag" style={{ background: item.color, color: item.text }}>
                          <span>{item.icon}</span>
                          <span>{item.label}</span>
                        </div>
                      ))}
                    </div>
                    <div className="dd-caption">Colorful emoji characters: inconsistent rendering, no size control</div>
                  </div>
                </div>
                <div className="dd-card do">
                  <div className="dd-header do">
                    <div className="dd-icon do">✓</div>
                    Do
                  </div>
                  <div className="dd-body">
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {[
                        { color: "var(--color-success-soft)", textColor: "var(--color-success-text)", dot: "var(--color-success)", label: "Online" },
                        { color: "var(--color-primary-soft)", textColor: "var(--color-text-primary)", dot: "var(--color-primary)", label: "Task complete" },
                        { color: "var(--color-error-soft)", textColor: "var(--color-error-text)", dot: "var(--color-error)", label: "Error occurred" },
                      ].map((item, i) => (
                        <div key={i} className="flat-tag" style={{ background: item.color, color: item.textColor }}>
                          <svg width="8" height="8" viewBox="0 0 8 8"><circle cx="4" cy="4" r="4" fill={item.dot} /></svg>
                          <span>{item.label}</span>
                        </div>
                      ))}
                    </div>
                    <div className="dd-caption">Flat semantic-color dots: sharp, consistent, scalable</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Button overflow */}
            <div className="dd-pair">
              <div className="dd-topic">Action Buttons and Progressive Disclosure</div>
              <div className="dd-rule">Expose at most two actions prominently. Group secondary and destructive actions under a contextual overflow menu (three-dot button or Settings). A toolbar with five or more visible buttons overwhelms the user and flattens hierarchy.</div>
              <div className="dd-grid">
                <div className="dd-card dont">
                  <div className="dd-header dont"><div className="dd-icon dont">✕</div>Don't</div>
                  <div className="dd-body">
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {["Edit", "Share", "Archive", "Export", "Duplicate", "Delete"].map((label, i) => (
                        <button key={i} className={`btn ${label === "Delete" ? "btn-error" : "btn-secondary"} btn-sm`}>{label}</button>
                      ))}
                    </div>
                    <div className="dd-caption">Six visible actions overwhelm; user cannot identify the primary task</div>
                  </div>
                </div>
                <div className="dd-card do">
                  <div className="dd-header do"><div className="dd-icon do">✓</div>Do</div>
                  <div className="dd-body">
                    <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                      <button className="btn btn-primary btn-sm">Save changes</button>
                      <div style={{ position: "relative" }}>
                        <button className="btn btn-secondary btn-sm" style={{ padding: "0 10px" }}>
                          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                            <circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/>
                          </svg>
                        </button>
                        <div className="overflow-menu" style={{ position: "absolute", top: "calc(100% + 6px)", right: 0, zIndex: 10 }}>
                          {[
                            { label: "Share", icon: "M10 6L14 2M14 2H10M14 2V6" },
                            { label: "Archive", icon: "M2 4h12v2H2zM4 6v8h8V6" },
                            { label: "Export", icon: "M8 2v10M4 8l4 4 4-4" },
                            { label: "Duplicate", icon: "M6 4H4v10h8v-2M6 2h6l2 2v8h-8z" },
                          ].map((item, i) => (
                            <div key={i} className="overflow-item">
                              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.55 }}>
                                <path d={item.icon} />
                              </svg>
                              {item.label}
                            </div>
                          ))}
                          <div className="overflow-divider" />
                          <div className="overflow-item danger">
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ opacity: 0.7 }}>
                              <path d="M4 4l8 8M12 4l-8 8"/>
                            </svg>
                            Delete
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="dd-caption">Primary action visible; secondary options grouped in overflow menu</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Hover animation */}
            <div className="dd-pair">
              <div className="dd-topic">Hover Interactions</div>
              <div className="dd-rule">Interactive elements should respond to hover with a subtle background or opacity shift only. Moving elements on hover (translate, scale) causes visual instability and can trigger motion-sensitivity issues.</div>
              <div className="dd-grid">
                <div className="dd-card dont">
                  <div className="dd-header dont"><div className="dd-icon dont">✕</div>Don't</div>
                  <div className="dd-body">
                    <div style={{ background: "rgba(29,37,52,0.03)", borderRadius: "var(--r-m)", padding: "12px 14px", marginBottom: 12, fontFamily: "'SF Mono','Fira Code',monospace", fontSize: "0.75rem", color: "var(--color-text-tertiary)", lineHeight: 1.7 }}>
                      .btn:hover {"{"}<br />
                      &nbsp;&nbsp;background: #2a3550;<br />
                      &nbsp;&nbsp;<span style={{ color: "var(--color-error-text)", fontWeight: 700 }}>transform: translateY(-2px);</span><br />
                      &nbsp;&nbsp;<span style={{ color: "var(--color-error-text)", fontWeight: 700 }}>box-shadow: 0 4px 12px ...;</span><br />
                      {"}"}
                    </div>
                    <button className="btn btn-primary btn-sm" style={{ cursor: "default" }}>Hover me</button>
                    <div className="dd-caption">Element jumps upward, causing layout shift and motion distraction</div>
                  </div>
                </div>
                <div className="dd-card do">
                  <div className="dd-header do"><div className="dd-icon do">✓</div>Do</div>
                  <div className="dd-body">
                    <div style={{ background: "rgba(29,37,52,0.03)", borderRadius: "var(--r-m)", padding: "12px 14px", marginBottom: 12, fontFamily: "'SF Mono','Fira Code',monospace", fontSize: "0.75rem", color: "var(--color-text-tertiary)", lineHeight: 1.7 }}>
                      .btn:hover {"{"}<br />
                      &nbsp;&nbsp;<span style={{ color: "var(--color-success-text)", fontWeight: 700 }}>background: #2a3550;</span><br />
                      &nbsp;&nbsp;{/* no transform */}<br />
                      {"}"}
                    </div>
                    <button className="btn btn-primary btn-sm" style={{ cursor: "default" }}>Hover me</button>
                    <div className="dd-caption">Only background shifts; element stays in place, interaction feels calm</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Punctuation */}
            <div className="dd-pair">
              <div className="dd-topic">Text Punctuation in UI Copy</div>
              <div className="dd-rule">Use standard punctuation: commas, colons, and semicolons. Never use em dash characters (—) in visible UI text, they require special input, render inconsistently across platforms, and make copy feel typographically heavy.</div>
              <div className="dd-grid">
                <div className="dd-card dont">
                  <div className="dd-header dont"><div className="dd-icon dont">✕</div>Don't</div>
                  <div className="dd-body">
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {[
                        "Search the list \u2014 then filter by date \u2014 then export.",
                        "Select a file \u2014 any format is supported \u2014 and upload.",
                        "Configure settings \u2014 save \u2014 then restart the service.",
                      ].map((txt, i) => (
                        <div key={i} style={{ fontSize: "var(--fs-s)", color: "var(--color-text-primary)", padding: "8px 12px", background: "var(--color-error-soft)", borderRadius: "var(--r-s)", borderLeft: "3px solid var(--color-error)" }}>
                          {txt}
                        </div>
                      ))}
                    </div>
                    <div className="dd-caption">Em dashes (—) are hard to type, render inconsistently, and feel overly formal in UI copy</div>
                  </div>
                </div>
                <div className="dd-card do">
                  <div className="dd-header do"><div className="dd-icon do">✓</div>Do</div>
                  <div className="dd-body">
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {[
                        "Search the list, filter by date, then export.",
                        "Select a file (any format is supported) and upload.",
                        "Configure settings, save, then restart the service.",
                      ].map((txt, i) => (
                        <div key={i} style={{ fontSize: "var(--fs-s)", color: "var(--color-text-primary)", padding: "8px 12px", background: "var(--color-success-soft)", borderRadius: "var(--r-s)", borderLeft: "3px solid var(--color-success)" }}>
                          {txt}
                        </div>
                      ))}
                    </div>
                    <div className="dd-caption">Clean, comma-separated flow reads naturally and looks professional</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. Error state */}
            <div className="dd-pair">
              <div className="dd-topic">Form Error States</div>
              <div className="dd-rule">Never rely on color alone to communicate errors. Pair the error border with an icon and a plain-language message. This supports colorblind users and makes the problem immediately actionable.</div>
              <div className="dd-grid">
                <div className="dd-card dont">
                  <div className="dd-header dont"><div className="dd-icon dont">✕</div>Don't</div>
                  <div className="dd-body">
                    <div className="field">
                      <label className="field-label" style={{ fontSize: "var(--fs-s)" }}>Email address</label>
                      <input className="demo-field error" type="text" defaultValue="not-an-email" readOnly />
                    </div>
                    <div className="dd-caption">Red border with no message: user cannot tell what is wrong or how to fix it</div>
                  </div>
                </div>
                <div className="dd-card do">
                  <div className="dd-header do"><div className="dd-icon do">✓</div>Do</div>
                  <div className="dd-body">
                    <div className="field">
                      <label className="field-label" style={{ fontSize: "var(--fs-s)" }}>Email address</label>
                      <input className="demo-field error" type="text" defaultValue="not-an-email" readOnly />
                      <div className="demo-msg" style={{ color: "var(--color-error-text)" }}>
                        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                          <circle cx="8" cy="8" r="6.5"/><path d="M8 5v4"/><circle cx="8" cy="11.5" r="0.75" fill="currentColor"/>
                        </svg>
                        Please enter a valid email address
                      </div>
                    </div>
                    <div className="dd-caption">Border, icon, and message together: scannable and actionable for all users</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 6. Pure black / white */}
            <div className="dd-pair">
              <div className="dd-topic">Pure Black and White</div>
              <div className="dd-rule">Never use #000000 or #FFFFFF directly in UI backgrounds or body text. Pure extremes create harsh contrast that causes eye strain. Use the brand-derived near-black and near-white tokens instead — they carry warmth and feel intentional.</div>
              <div className="dd-grid">
                <div className="dd-card dont">
                  <div className="dd-header dont"><div className="dd-icon dont">✕</div>Don't</div>
                  <div className="dd-body">
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <div style={{ background: "#000000", color: "#ffffff", padding: "12px 14px", borderRadius: "var(--r-m)", fontSize: "var(--fs-s)" }}>
                        #000000 background with #FFFFFF text
                      </div>
                      <div style={{ background: "#ffffff", color: "#000000", padding: "12px 14px", borderRadius: "var(--r-m)", fontSize: "var(--fs-s)", border: "1px solid #eee" }}>
                        #FFFFFF background with #000000 text
                      </div>
                    </div>
                    <div className="dd-caption">Pure extremes feel harsh, unbranded, and cause eye strain on high-DPI displays</div>
                  </div>
                </div>
                <div className="dd-card do">
                  <div className="dd-header do"><div className="dd-icon do">✓</div>Do</div>
                  <div className="dd-body">
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <div style={{ background: "var(--color-primary)", color: "rgba(255,255,255,0.95)", padding: "12px 14px", borderRadius: "var(--r-m)", fontSize: "var(--fs-s)" }}>
                        #1D2534 background with rgba(255,255,255,0.95) text
                      </div>
                      <div style={{ background: "var(--color-bg)", color: "var(--color-text-primary)", padding: "12px 14px", borderRadius: "var(--r-m)", fontSize: "var(--fs-s)", border: "1px solid var(--color-border)" }}>
                        #EEF0F5 background with rgba(29,37,52,0.98) text
                      </div>
                    </div>
                    <div className="dd-caption">Warm near-black and cool near-white feel crafted and reduce visual fatigue</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 7. Font weight overuse */}
            <div className="dd-pair">
              <div className="dd-topic">Font Weight Hierarchy</div>
              <div className="dd-rule">Use at most two font weights in a single content block. When everything is bold, nothing stands out. Reserve weight 700+ for primary headings and critical labels only — body copy should stay at 400–500.</div>
              <div className="dd-grid">
                <div className="dd-card dont">
                  <div className="dd-header dont"><div className="dd-icon dont">✕</div>Don't</div>
                  <div className="dd-body">
                    <div style={{ padding: "14px", background: "var(--color-error-soft)", borderRadius: "var(--r-m)", display: "flex", flexDirection: "column", gap: 4 }}>
                      <div style={{ fontWeight: 900, fontSize: "var(--fs-m)" }}>Dashboard Overview</div>
                      <div style={{ fontWeight: 800, fontSize: "var(--fs-s)" }}>Total Revenue</div>
                      <div style={{ fontWeight: 700, fontSize: "var(--fs-s)" }}>This month performance has improved significantly compared to last quarter results.</div>
                      <div style={{ fontWeight: 600, fontSize: "var(--fs-xs)" }}>Updated just now</div>
                    </div>
                    <div className="dd-caption">Four different weights in one block — no clear hierarchy, everything competes</div>
                  </div>
                </div>
                <div className="dd-card do">
                  <div className="dd-header do"><div className="dd-icon do">✓</div>Do</div>
                  <div className="dd-body">
                    <div style={{ padding: "14px", background: "var(--color-success-soft)", borderRadius: "var(--r-m)", display: "flex", flexDirection: "column", gap: 4 }}>
                      <div style={{ fontWeight: 800, fontSize: "var(--fs-m)" }}>Dashboard Overview</div>
                      <div style={{ fontWeight: 600, fontSize: "var(--fs-s)", color: "var(--color-text-secondary)" }}>Total Revenue</div>
                      <div style={{ fontWeight: 400, fontSize: "var(--fs-s)" }}>This month performance has improved significantly compared to last quarter results.</div>
                      <div style={{ fontWeight: 400, fontSize: "var(--fs-xs)", color: "var(--color-text-tertiary)" }}>Updated just now</div>
                    </div>
                    <div className="dd-caption">Two weights only — bold for heading, regular for everything else. Clear hierarchy</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 8. Disabled states */}
            <div className="dd-pair">
              <div className="dd-topic">Disabled Element Visibility</div>
              <div className="dd-rule">Disabled elements must remain visible and recognizable. Never hide them or make them invisible — users need to know the element exists and understand why it is unavailable. Aim for at least 3:1 contrast against the background.</div>
              <div className="dd-grid">
                <div className="dd-card dont">
                  <div className="dd-header dont"><div className="dd-icon dont">✕</div>Don't</div>
                  <div className="dd-body">
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <button style={{ height: "var(--sz-m)", background: "rgba(29,37,52,0.03)", color: "rgba(29,37,52,0.08)", border: "1px solid rgba(29,37,52,0.04)", borderRadius: "var(--r-m)", fontSize: "var(--fs-s)", cursor: "not-allowed" }}>Submit Order</button>
                      <input style={{ height: "var(--sz-s)", border: "1px solid rgba(29,37,52,0.05)", borderRadius: "var(--r-m)", padding: "0 10px", fontSize: "var(--fs-s)", color: "rgba(29,37,52,0.06)", background: "rgba(29,37,52,0.02)" }} defaultValue="Invisible input" readOnly />
                    </div>
                    <div className="dd-caption">Near-invisible disabled elements leave users confused about what is on the page</div>
                  </div>
                </div>
                <div className="dd-card do">
                  <div className="dd-header do"><div className="dd-icon do">✓</div>Do</div>
                  <div className="dd-body">
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <button disabled className="btn-primary" style={{ opacity: 0.38, cursor: "not-allowed", pointerEvents: "none" }}>Submit Order</button>
                      <input className="demo-field" style={{ opacity: 0.45, cursor: "not-allowed" }} defaultValue="Read-only field" readOnly />
                    </div>
                    <div className="dd-caption">38–45% opacity preserves the element's shape and label while clearly signalling unavailability</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 9. Border radius mixing */}
            <div className="dd-pair">
              <div className="dd-topic">Border Radius Consistency</div>
              <div className="dd-rule">Only use the four defined radius tokens (5px, 7px, 12px, 9999px). Never mix arbitrary pixel values or apply a larger radius to a smaller component than to its container — a card cannot have a smaller radius than a chip inside it.</div>
              <div className="dd-grid">
                <div className="dd-card dont">
                  <div className="dd-header dont"><div className="dd-icon dont">✕</div>Don't</div>
                  <div className="dd-body">
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {[
                        { label: "Modal container", r: "3px" },
                        { label: "Button inside modal", r: "20px" },
                        { label: "Input inside modal", r: "0px" },
                        { label: "Badge inside modal", r: "6px" },
                      ].map((item, i) => (
                        <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 10px", background: "var(--color-error-soft)", borderRadius: item.r, fontSize: "var(--fs-xs)" }}>
                          <span>{item.label}</span>
                          <code style={{ fontSize: "0.625rem" }}>border-radius: {item.r}</code>
                        </div>
                      ))}
                    </div>
                    <div className="dd-caption">Arbitrary, inconsistent radii make the UI feel unplanned and fragmented</div>
                  </div>
                </div>
                <div className="dd-card do">
                  <div className="dd-header do"><div className="dd-icon do">✓</div>Do</div>
                  <div className="dd-body">
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {[
                        { label: "Modal container", r: "var(--r-l)", val: "12px" },
                        { label: "Button inside modal", r: "var(--r-m)", val: "7px" },
                        { label: "Input inside modal", r: "var(--r-m)", val: "7px" },
                        { label: "Badge inside modal", r: "var(--r-s)", val: "5px" },
                      ].map((item, i) => (
                        <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 10px", background: "var(--color-success-soft)", borderRadius: item.r, fontSize: "var(--fs-xs)" }}>
                          <span>{item.label}</span>
                          <code style={{ fontSize: "0.625rem" }}>{item.val}</code>
                        </div>
                      ))}
                    </div>
                    <div className="dd-caption">Token-based radii scale correctly — outer containers always have larger or equal radius to inner elements</div>
                  </div>
                </div>
              </div>
            </div>

          </section>

          {/* Footer */}
          <div style={{
            marginTop: 72,
            paddingTop: 32,
            borderTop: "1px solid var(--color-border)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16,
          }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <div style={{ width: 24, height: 24, background: "var(--color-primary)", borderRadius: 5, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 900, color: "white" }}>SD</div>
                <span style={{ fontSize: "var(--fs-m)", fontWeight: 800, color: "var(--color-primary)", letterSpacing: "-0.02em" }}>Sundevs Design System</span>
              </div>
              <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-disabled)" }}>
                Version 1.0 · Updated April 2026 · Built on Satoshi &amp; Lumo Design Tokens
              </div>
            </div>
            <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-disabled)", textAlign: "right" }}>
              14 sections · 5 spacing steps<br />
              3 radius tokens · 4 shadow levels
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
