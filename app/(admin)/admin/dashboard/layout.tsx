import { auth } from "@/lib/auth";
import { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import RootLayout from "./RootLayout";

export const metadata: Metadata = {
  title: "Admin Dashboard | Admission Portal",
  description: "Manage admission applications",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api
    .getSession({
      headers: await headers(),
    })
    .catch(() => null);

  // if (
  //   !session ||
  //   (session.user.role !== "admin" && session.user.role !== "super_admin")
  // ) {
  //   redirect("/admin/login");
  // }

  return <RootLayout session={session}>{children}</RootLayout>;
}
