"use client";

// import { forgetPassword } from "@/lib/authClient";
import Image from "next/image";
import Link from "next/link";
import { ChangeEvent, useState } from "react";
import { toast } from "sonner";

export default function Page() {
  const [formData, setFormData] = useState({
    email: "",
  });
  const [error, setError] = useState<string | undefined>("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  //   e.preventDefault();
  //   setLoading(true);

  //   try {
  //     const { error } = await forgetPassword({
  //       email: formData.email,
  //     });

  //     if (error) {
  //       setError(error.message);
  //       setLoading(false);
  //       return;
  //     }

  //     setLoading(false);
  //     setFormData({
  //       email: "",
  //     });

  //     toast.success("Password reset link sent to your email.", {
  //       description:
  //         "Please check your inbox and follow the instructions to reset your password.",
  //     });
  //   } catch (err) {
  //     console.error(err);
  //     setError("Failed to send password reset link. Please try again.");
  //     setLoading(false);
  //   }
  // }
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
              <h1 className="font-bold text-2xl uppercase leading-8">
                Forgot Password
              </h1>
              <p className="text-neutral-500">
                Please enter your email address to receive a password reset
                link.
              </p>
            </div>
          </div>

          {/* Form */}
          <form className="space-y-8">
            {/* Email */}
            <div className="flex flex-col">
              <label htmlFor="email" className="font-semibold">
                Email <span className="text-red-600">*</span>
              </label>
              <input
                type="email"
                name="email"
                id="email"
                className="border-b-2 py-2 border-neutral-300 w-full focus:outline-none focus:border-b-blue-600"
                placeholder=""
                onChange={handleChange}
                value={formData.email}
                required
                autoComplete="email"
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
            Remember your password?{" "}
            <Link href="/sign-in">
              <span className="text-blue-600">Sign in</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
