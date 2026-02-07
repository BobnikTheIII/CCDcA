import Link from "next/link";
import LoginButton from "./Login";

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-slate-950/50 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo / Nazwa */}
        <Link href="/" className="text-xl font-bold text-white transition hover:text-indigo-400">
          <span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-indigo-400">Centrum</span> Cyberbezpieczeństwa
        </Link>

        {/* Prawa strona - Login */}
        <div>
          <LoginButton />
        </div>
      </div>
    </nav>
  );
}