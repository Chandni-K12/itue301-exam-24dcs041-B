export default function AuthLayout({ title, description, children, alternate }) {
  return (
    <main className="auth-shell">
      <section className="surface auth-content" aria-labelledby="auth-title">
        <header className="auth-heading">
          <h1 id="auth-title">{title}</h1>
          <p>{description}</p>
        </header>
        {children}
        <p className="auth-alternate">{alternate}</p>
      </section>
    </main>
  );
}
