"use client"
import { signIn, signOut, useSession } from "next-auth/react"

export default function LoginButton() {
  const { data: session } = useSession()

  if (session) {
    return (
      <div className="text-center flex flex-row items-center gap-2">

        Cześć,
        <img
            src={session.user?.image || "/default-avatar.png"} 
            alt="Avatar"
            className="w-7 h-7 rounded-full" 
        />
        <b>{session.user?.name}</b>!
        <button onClick={() => signOut()} className="ml-2 text-sm bg-red-800 text-white px-3 py-1 rounded hover:bg-red-900 transition">Wyloguj się</button>
      
      </div>
    )
  }

  return (
    <button 
      onClick={() => signIn("discord")}
      className="bg-indigo-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-indigo-800 transition"
    >
      Zaloguj przez Discord
    </button>
  )
}