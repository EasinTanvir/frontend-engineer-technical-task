"use server";

import axios from "axios";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "@/lib/api/config";
import { loginSchema } from "@/schemas/auth-schema";
import { loginWithPhone } from "@/services/auth-service";

export async function loginAction(values) {
  const parsedValues = loginSchema.safeParse(values);

  if (!parsedValues.success) {
    return { ok: false, error: "Please correct the highlighted fields." };
  }

  try {
    const { token, user } = await loginWithPhone(parsedValues.data);

    if (!token || !user) {
      return {
        ok: false,
        error: "The login service returned an incomplete response.",
      };
    }

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return { ok: true, token, user };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message = error.response?.data?.message;

      return {
        ok: false,
        error:
          typeof message === "string"
            ? message
            : "We couldn't sign you in. Please check your details and try again.",
      };
    }

    return {
      ok: false,
      error: "We couldn't reach the login service. Please try again shortly.",
    };
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  return { ok: true };
}
