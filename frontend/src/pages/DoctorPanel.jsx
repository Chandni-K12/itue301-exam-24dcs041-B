export default function DoctorPanel() {
  return (
    <main className="page-shell">
      <header className="page-heading">
        <h1>Doctor Panel</h1>
      </header>
      <section className="surface empty-state" aria-labelledby="status-updates-title">
        <h2 id="status-updates-title">Appointment status updates</h2>
        <p>Patient visit updates will appear here.</p>
      </section>
    </main>
  );
}
