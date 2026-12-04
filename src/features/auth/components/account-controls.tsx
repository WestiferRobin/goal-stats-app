import Link from "next/link";

export function AccountControls() {
  return (
    <div className="flex items-center gap-2">
      <Link
        href="/login"
        className="rounded-lg border border-white/15 bg-[#162437] px-4 py-3 text-sm font-semibold text-white hover:bg-white/10"
      >
        Log in
      </Link>

      <Link
        href="/register"
        className="rounded-lg border border-pink-500/30 bg-[#be185d] px-4 py-3 text-sm font-semibold text-white hover:bg-pink-700"
      >
        Register
      </Link>
    </div>
  );
}