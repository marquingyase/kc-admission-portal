"use client";

import { resetPassword } from "@/lib/authClient";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, useState } from "react";
import { toast } from "sonner";

interface ResetPasswordFormProps {
  token: string;
}

export const ResetPasswordForm = ({ token }: ResetPasswordFormProps) => {
  const [visible, setVisible] = useState(false);
  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string | undefined>("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const confirmPassword = formData.confirmPassword;
    const password = formData.password;

    try {
      if (!formData.password) {
        setError("Please enter your password.");
        setLoading(false);
        return;
      }

      if (password !== confirmPassword) {
        setLoading(false);
        setError("Passwords do not match.");
        return;
      }
      const { error } = await resetPassword({
        token,
        newPassword: password,
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      setLoading(false);
      setVisible(true);
      setFormData({
        password: "",
        confirmPassword: "",
      });

      toast.success("Password reset successfully!");
      router.push("/sign-in");
    } catch (err) {
      console.error(err);
      setError("Failed to reset password. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="flex items-center justify-center min-h-screen tracking-tighter">
      <div className="px-4 ">
        <div className="flex flex-col space-y-12 w-sm">
          {/* header */}
          <div className="flex items-center space-x-4">
            <Link href="/" className="w-fit">
              <Image src="/logo.svg" width={60} height={60} alt="logo" />
            </Link>
            <div className="">
              <h1 className="font-bold text-4xl uppercase leading-8">
                Reset Password
              </h1>
              <p className="text-neutral-500 text-lg">
                Enter your new password below.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Password */}
            <div className="flex flex-col">
              <label htmlFor="password" className="font-semibold">
                New Password <span className="text-red-600">*</span>
              </label>
              <input
                type={visible ? "text" : "password"}
                name="password"
                id="password"
                className="border-b-2 py-2 border-neutral-300 w-full focus:outline-none focus:border-b-blue-600"
                placeholder=""
                onChange={handleChange}
                value={formData.password}
                required
                autoComplete="new-password"
              />
            </div>
            {/* Confirm Password */}
            <div className="flex flex-col">
              <label htmlFor="confirmPassword" className="font-semibold">
                Confirm Password <span className="text-red-600">*</span>
              </label>
              <input
                type={visible ? "text" : "password"}
                name="confirmPassword"
                id="confirmPassword"
                className="border-b-2 py-2 border-neutral-300 w-full focus:outline-none focus:border-b-blue-600"
                placeholder=""
                onChange={handleChange}
                value={formData.confirmPassword}
                required
                autoComplete="new-password"
              />
            </div>

            {/* submit button */}
            <button
              type="submit"
              className={`text-white rounded-md bg-blue-700 w-full py-2 font-semibold ${
                loading
                  ? "opacity-50 cursor-not-allowed"
                  : "cursor-pointer hover:bg-blue-800"
              }`}
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <span className="h-6 w-6 animate-spin rounded-full border-4 border-solid border-blue-500 border-t-transparent"></span>
                </div>
              ) : (
                <span>Submit</span>
              )}
            </button>

            {error && <p className="text-red-600 font-semibold">{error}</p>}
          </form>
        </div>

        {/* Divider */}
        <div className="border-t border-neutral-300 border-dashed my-8" />

        {/* Register an account */}
        <div className="flex flex-col space-y-4">
          <div className="w-full font-semibold text-center py-2">
            Remember your password{" "}
            <Link href="/login">
              <span className="text-blue-600">Sign in</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};
