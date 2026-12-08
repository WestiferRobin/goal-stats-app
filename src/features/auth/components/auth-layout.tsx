"use client";
import Link from "next/link";
import { useAccessState } from "../api/session-state";
import { AccountControls } from "./account-controls";
import type { ReactNode } from "react";
import Image from "next/image";
import { PageLayout } from "@/components/layout/page-layout";

type AuthLayoutProps = {
  currentPath: "/login" | "/register";
  children: ReactNode;
};

export function AuthLayout({
  currentPath,
  children,
}: AuthLayoutProps) {
  const access = useAccessState();
  const isLogin = currentPath === "/login";

  return (
    <PageLayout currentPath={currentPath} variant="home" accountControls={<AccountControls />}>
      {access === "authenticated" && <Link href="/matches" className="goalstats-secondary inline-block rounded-lg px-4 py-3">Return to workspace</Link>}
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 py-10 lg:grid-cols-2">

        {/* Left side: Football imagery and introduction */}
        <section className="overflow-hidden rounded-2xl border border-white/15 bg-[#0b1220]">
          <div className="relative h-[300px] sm:h-[400px]">
            <Image
              src="/images/womens-soccer-hero.png"
              alt="Women's football players on the field"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1220] via-transparent to-transparent" />
          </div>

          <div className="p-8">
            <p className="mb-4 text-xs font-bold uppercase tracking-widest text-pink-300">
                Women&apos;s football. A clearer perspective.
            </p>

            <h2 className="text-3xl font-bold text-white">
              {isLogin
                ? "Your next perspective"
                : "A place for your"}
              <span className="block text-pink-300">
                {isLogin
                  ? "starts here."
                  : "football perspective."}
              </span>
            </h2>

            <p className="mt-5 leading-relaxed text-slate-400">
              Explore historical results, build hypothetical
              match scenarios and discover the story behind
              the numbers.
            </p>
          </div>
        </section>

        {/* Right side: Login or registration form */}
        <section className="rounded-2xl border border-white/15 bg-[#111c2d] p-6 sm:p-9">
          {children}
        </section>

      </div>
    </PageLayout>
  );
}
