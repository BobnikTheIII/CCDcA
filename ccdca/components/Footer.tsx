export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-950 py-8 text-center text-sm text-slate-500">
      <p>&copy; {new Date().getFullYear()} Koło Naukowe. Wszelkie prawa zastrzeżone.</p>
      <p className="mt-2">
        Stworzone z pasją przy użyciu <span className="text-indigo-400">Next.js</span> & <span className="text-indigo-400">Discord API</span>
      </p>
    </footer>
  );
}