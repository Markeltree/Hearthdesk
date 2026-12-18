/** items: [label, value][] */
const DetailList = ({ items }) => (
  <dl className="detail-list mb-0">
    {items.map(([label, value]) => (
      <div key={label}>
        <dt className="text-muted fw-normal">{label}</dt>
        <dd className="mb-0 fw-medium text-break">{value || '—'}</dd>
      </div>
    ))}
  </dl>
)
export default DetailList
