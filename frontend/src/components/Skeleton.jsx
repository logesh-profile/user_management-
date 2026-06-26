// Reusable skeleton loader components

export function SkeletonLine({ width = '100%', height = 16, mb = 8 }) {
  return (
    <div
      className="skeleton"
      style={{ width, height, marginBottom: mb, borderRadius: 6 }}
    />
  )
}

export function SkeletonCard() {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <SkeletonLine width="40%" height={12} />
      <SkeletonLine width="60%" height={32} />
      <SkeletonLine width="50%" height={12} />
    </div>
  )
}

export function SkeletonRow() {
  return (
    <tr>
      {[40, 200, 100, 80, 80].map((w, i) => (
        <td key={i} style={{ padding: '0.9rem 1rem' }}>
          <div className="skeleton" style={{ width: w, height: 14, borderRadius: 4 }} />
        </td>
      ))}
    </tr>
  )
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {['#', 'Name / Email', 'Role', 'Status', 'Actions'].map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function SkeletonProfile() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 600 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div className="skeleton" style={{ width: 80, height: 80, borderRadius: '50%' }} />
        <div style={{ flex: 1 }}>
          <SkeletonLine width="50%" height={20} mb={10} />
          <SkeletonLine width="70%" height={14} />
        </div>
      </div>
      <SkeletonLine height={48} />
      <SkeletonLine height={48} />
      <SkeletonLine height={48} />
      <SkeletonLine width="30%" height={40} />
    </div>
  )
}