"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { toast } from "sonner";

import { loginAction } from "@/actions/auth";
import { AUTH_TOKEN_KEY } from "../../lib/api/config";
import { loginSchema } from "../../schemas/auth-schema";
import { PhoneInputField } from "./PhoneInputField";

export default function LoginForm() {
  const router = useRouter();
  const [submissionError, setSubmissionError] = useState("");

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      name: "",
      phone: "",
    },
    mode: "onTouched",
  });

  async function onSubmit(values) {
    setSubmissionError("");

    const result = await loginAction(values);

    if (!result.ok) {
      setSubmissionError(result.error);
      return;
    }

    window.localStorage.setItem(AUTH_TOKEN_KEY, result.token);

    toast.success(`Welcome, ${result.user.name}!`);

    router.push("/chat");
  }

  return (
    <form
      className="mt-8 space-y-5"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
      <div>
        <label
          className="mb-2 block text-sm font-medium text-ink"
          htmlFor="name"
        >
          Your name
        </label>

        <input
          {...register("name")}
          aria-describedby={errors.name ? "name-error" : undefined}
          aria-invalid={Boolean(errors.name)}
          autoComplete="name"
          className="w-full rounded-control border border-line bg-canvas px-3.5 py-3 text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand-glow aria-[invalid=true]:border-danger aria-[invalid=true]:focus:ring-danger-glow"
          id="name"
          placeholder="Ada Lovelace"
          type="text"
        />

        {errors.name && (
          <p className="mt-2 text-sm text-danger" id="name-error" role="alert">
            {errors.name.message}
          </p>
        )}
      </div>

      <Controller
        name="phone"
        control={control}
        render={({ field }) => (
          <PhoneInputField
            label="Phone number"
            required
            defaultCountry="BD"
            value={field.value}
            onChange={field.onChange}
            error={errors.phone?.message}
          />
        )}
      />

      {submissionError && (
        <p
          className="rounded-control border border-danger/25 bg-danger-soft px-3.5 py-3 text-sm text-danger"
          role="alert"
        >
          {submissionError}
        </p>
      )}

      <button
        className="flex w-full items-center justify-center rounded-control bg-brand px-4 py-3 font-medium text-white shadow-brand transition hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Connecting..." : "Continue to Chorus"}
      </button>
    </form>
  );
}
