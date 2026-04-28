import { redirect } from "next/navigation";

export default function RootLayout({
  children,
  session,
}: {
  children: React.ReactNode;
  session: { user: { name: string; email: string; phoneNumber: string } } | null;
}) {
  if (session) {
    redirect("/admin/dashboard");
  }
  return <>{children}</>;
}
