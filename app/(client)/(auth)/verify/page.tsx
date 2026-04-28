import { SendVerificationEmailForm } from "@/components/sendVerificationEmailForm";
import { redirect } from "next/navigation";

interface PageProps {
  searchParams: Promise<{ error: string }>;
}

export default async function Page({ searchParams }: PageProps) {
  const emailError = (await searchParams).error;

  if (!emailError) redirect("/dashboard");

  return <SendVerificationEmailForm emailError={emailError} />;
}
