import { Badge } from '@/components/ui/badge'

type KnownStatus =
  | 'active'
  | 'pending'
  | 'closed'
  | 'expired'
  | 'flagged'
  | 'applied'
  | 'shortlisted'
  | 'accepted'
  | 'rejected'
  | 'verified'
  | 'suspended'
  | 'open'
  | 'resolved'
  | 'dismissed'

const STATUS_STYLE: Record<KnownStatus, { label: string; variant: 'default' | 'teal' | 'amber' | 'success' | 'danger' | 'outline' }> = {
  active: { label: 'Active', variant: 'success' },
  verified: { label: 'Verified', variant: 'teal' },
  accepted: { label: 'Accepted', variant: 'success' },
  shortlisted: { label: 'Shortlisted', variant: 'teal' },
  applied: { label: 'Applied', variant: 'default' },
  pending: { label: 'Pending', variant: 'amber' },
  open: { label: 'Open', variant: 'amber' },
  resolved: { label: 'Resolved', variant: 'success' },
  dismissed: { label: 'Dismissed', variant: 'outline' },
  closed: { label: 'Closed', variant: 'outline' },
  expired: { label: 'Expired', variant: 'outline' },
  flagged: { label: 'Flagged', variant: 'danger' },
  rejected: { label: 'Rejected', variant: 'danger' },
  suspended: { label: 'Suspended', variant: 'danger' },
}

export function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_STYLE[status as KnownStatus] ?? {
    label: status.charAt(0).toUpperCase() + status.slice(1),
    variant: 'default' as const,
  }
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>
}
