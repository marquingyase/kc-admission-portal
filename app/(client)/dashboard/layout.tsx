import { auth } from "@/lib/auth";
import { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import RootLayout from "./RootLayout";

export const metadata: Metadata = {
  title: "Dashboard | Admission Portal",
  description: "Manage your applications and track your admission status",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  if (session.user.role === "admin" || session.user.role === "super_admin") {
    redirect("/admin/dashboard");
  } else {
    return <RootLayout session={session!}>{children}</RootLayout>;
  }
}
