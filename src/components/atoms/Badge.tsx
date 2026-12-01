export const Badge = ({ tone, children }: { tone: 'bad' | 'ok'; children: string }) => (
  <span className={`badge badge-${tone}`}>{children}</span>
);
