export default function DataTable({ rows = [], maxRows = 20 }) {
  if (!rows.length) return <div style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)', fontSize: 12, padding: 16 }}>No data</div>

  const cols = Object.keys(rows[0])
  const display = rows.slice(0, maxRows)

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{cols.map(c => <th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {display.map((row, i) => (
            <tr key={i}>
              {cols.map(c => {
                const v = row[c]
                const isNull = v === null || v === undefined || v === ''
                return <td key={c} className={isNull ? 'null-cell' : ''}>{isNull ? 'null' : String(v).slice(0, 60)}</td>
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
