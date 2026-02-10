import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"

// strona archaiczna, nie w uzytku

export default async function AttendancePage({ params }: { params: { id: string } }) {
  
  // check sesji
  const session = await getServerSession()

  if (!session || !session.user) {
    redirect("/api/auth/signin")
  }

  // dane
  const discordId = session.user.id
  const meetingId = params.id
  const userName = session.user.name

  // test logiki 
  console.log(`Zapisano obecność: ${userName} (${discordId}) na spotkaniu ${meetingId}`)

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-green-100">
      <h1 className="text-3xl font-bold text-green-700">Obecność potwierdzona!</h1>
      <p className="mt-4">Dzięki, {userName}. Miłego spotkania!</p>
    </div>
  )
}