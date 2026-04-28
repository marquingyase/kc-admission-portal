import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import RootLayout from "./Rootlayout";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return <RootLayout session={session}>{children}</RootLayout>;
}
