export function EmptyState({title,children}:{title:string;children:React.ReactNode}) {
 return <section className="empty-state"><span className="trail-node" aria-hidden="true"/><h2>{title}</h2><p>{children}</p></section>;
}
