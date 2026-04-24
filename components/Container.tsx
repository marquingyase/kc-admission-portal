export default function Container({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <div className="container max-w-6xl mx-auto px-8 md:px-12 lg:px-16">{children}</div>;
}
