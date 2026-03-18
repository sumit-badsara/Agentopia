interface StatusDotProps {
  status: 'active' | 'waiting';
}

export function StatusDot({ status }: StatusDotProps) {
  if (status === 'active') {
    return (
      <span
        className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse-dot"
        style={{ boxShadow: '0 0 8px rgba(34, 197, 94, 0.4)' }}
        aria-label="Agent active"
      />
    );
  }

  return (
    <span
      className="inline-block w-2 h-2 rounded-full bg-yellow-500"
      style={{ boxShadow: '0 0 8px rgba(234, 179, 8, 0.3)' }}
      aria-label="Waiting for input"
    />
  );
}
