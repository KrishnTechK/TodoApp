// Shared shell for every auth screen: a branded left panel and a form
// panel on the right. `ledger` renders small mono key/value rows under
// the tagline (e.g. protocol / session status) to reinforce the
// "access ledger" concept without repeating on every page.
export default function AuthLayout({
  eyebrow,
  title,
  tagline,
  ledger = [],
  children,
}) {
  return (
    <div className="auth-screen">
      <div className="auth-brand">
        <div>
          <div className="auth-brand-mark">
            <span className="dot" />
            Ledger Access
          </div>
          <h1>{title}</h1>
          <p>{tagline}</p>
        </div>

        {ledger.length > 0 && (
          <div className="auth-brand-ledger">
            {ledger.map((row) => (
              <div className="row" key={row.label}>
                <span>{row.label}</span>
                <span>{row.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          {eyebrow && <p className="auth-card-eyebrow">{eyebrow}</p>}
          {children}
        </div>
      </div>
    </div>
  );
}
