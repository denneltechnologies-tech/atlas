import Link from 'next/link';

export default function Logo({
  variant = 'light',
  showTagline = true,
  className = '',
  collapsed = false,
  height = 42,
}: {
  variant?: 'dark' | 'light';
  showTagline?: boolean;
  className?: string;
  collapsed?: boolean;
  height?: number;
}) {
  const textColor = variant === 'light' ? '#ffffff' : '#007A3D';
  const subtextColor = variant === 'light' ? '#f97316' : '#ea580c';

  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-3 select-none ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: collapsed ? '0' : '10px',
        textDecoration: 'none',
        transition: 'all 0.25s ease',
      }}
    >
      <img
        src="/logo.png"
        alt="Atlas GSA Ghana Limited"
        style={{
          height: `${collapsed ? 36 : height}px`,
          width: 'auto',
          objectFit: 'contain',
          filter: 'drop-shadow(0 2px 8px rgba(22, 163, 74, 0.3))',
        }}
      />

      {!collapsed && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span
            style={{
              fontSize: '18px',
              fontWeight: '900',
              letterSpacing: '-0.3px',
              color: textColor,
              lineHeight: '1.1',
            }}
          >
            Atlas GSA
          </span>
          <span
            style={{
              fontSize: '13px',
              fontWeight: '800',
              letterSpacing: '1px',
              color: '#22c55e',
              lineHeight: '1.1',
              textTransform: 'uppercase',
            }}
          >
            Admin Console
          </span>
          {showTagline && (
            <span
              style={{
                fontSize: '10px',
                fontStyle: 'italic',
                color: subtextColor,
                marginTop: '1px',
                fontWeight: 600,
              }}
            >
              ...Memories Forever
            </span>
          )}
        </div>
      )}
    </Link>
  );
}
