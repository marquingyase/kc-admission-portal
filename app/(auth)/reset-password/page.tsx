import { ResetPasswordForm } from "@/components/resetPasswordForm";
import { redirect } from "next/navigation";

interface PageProps {
  searchParams: Promise<{ token: string }>;
}

export default async function Page({ searchParams }: PageProps) {
  const token = (await searchParams).token;

  if (!token) redirect("/sign-in");

  return <ResetPasswordForm token={token} />;
}
