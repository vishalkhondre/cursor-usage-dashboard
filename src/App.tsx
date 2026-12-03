import { summarize, type Dataset } from './usage'

export function App({ dataset }: { dataset: Dataset }) {
  const summary = summarize(dataset)
  return (
    <main>
      <h1>Cursor usage dashboard</h1>
      <p className="sample-label">Sample data: these numbers are fictional.</p>
      <section aria-labelledby="active-users">
        <h2 id="active-users">Active users</h2>
        {summary.status === 'ok' ? (
          <p>
            <span className="value">{summary.activeUsers}</span> users
            <br />
            <span className="range">{summary.rangeLabel}</span>
          </p>
        ) : (
          <p>No usage data to show.</p>
        )}
      </section>
    </main>
  )
}
