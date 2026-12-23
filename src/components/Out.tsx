/** A link that leaves the page: opens in a new tab, and says so to screen readers. */
export const Out = ({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) => <a className={className} href={href} target="_blank" rel="noopener">{children}<span className="sr"> (opens in a new tab)</span></a>;
