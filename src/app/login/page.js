import LoginForm from "@/components/auth/LoginForm";
import Link from "next/link";

const LoginPage = () => {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute inset-0 " />
      <section
        className="relative w-full max-w-md"
        aria-labelledby="login-title"
      >
        <div className="rounded-card border border-line bg-surface p-6 shadow-card sm:p-8">
          <div className=" flex justify-center py-4">
            {" "}
            <Link href="/" className="   text-sm font-medium text-brand">
              Back to Chorus
            </Link>
          </div>
          <h1
            id="login-title"
            className="text-3xl font-semibold tracking-tight text-ink"
          >
            Start the conversation.
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Sign in with your details. If this is your first visit, we&apos;ll
            create your account automatically.
          </p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
};

export default LoginPage;
