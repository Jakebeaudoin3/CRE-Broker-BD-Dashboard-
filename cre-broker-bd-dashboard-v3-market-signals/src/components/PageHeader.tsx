export function PageHeader({
  title,
  description,
  children
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="page-title">
      <div>
        <h1>{title}</h1>
        <div className="subtle">{description}</div>
      </div>
      {children ? <div className="toolbar">{children}</div> : null}
    </div>
  );
}
