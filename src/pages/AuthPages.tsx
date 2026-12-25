// src/pages/AuthPages.tsx
import type { ReactNode } from "react";
import { Link } from "react-router";
import { LoginForm, SignupForm } from "wasp/client/auth";

const Shell = ({ children }: { children: ReactNode }) => (
  <main className="mx-auto max-w-sm px-6 py-20">{children}</main>
);

export const LoginPage = () => (
  <Shell>
    <LoginForm />
    <Link className="underline" to="/signup">
      Create an account
    </Link>
  </Shell>
);

export const SignupPage = () => (
  <Shell>
    <SignupForm />
    <Link className="underline" to="/login">
      I already have an account
    </Link>
  </Shell>
);
