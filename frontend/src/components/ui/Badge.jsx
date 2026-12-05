const STATUS_TONE = {
  ACTIVE: 'success',
  GRADUATED: 'info',
  INACTIVE: 'warning',
  SUSPENDED: 'danger',
};

export default function Badge({ status }) {
  const tone = STATUS_TONE[status] || 'info';
  return <span className={`badge badge-${tone}`}>{status}</span>;
}

