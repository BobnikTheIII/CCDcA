import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"

// To jest komponent serwerowy - kod wykonuje się na serwerze, nie w przeglądarce!
export default async function AttendancePage({ params }: { params: { id: string } }) {
  
  // 1. Sprawdzamy, czy w ogóle ktoś jest zalogowany
  const session = await getServerSession()

  if (!session || !session.user) {
    // Nie zalogowany? Wyrzuć go do logowania
    redirect("/api/auth/signin")
  }

  // 2. Mamy dane użytkownika!
  const discordId = session.user.id
  const meetingId = params.id // np. "spotkanie-5"
  const userName = session.user.name

  // 3. TUTAJ WSTAWIASZ KOD ZAPISU DO BAZY DANYCH
  // np. await db.insertAttendance(discordId, meetingId)
  
  // Symulacja logiki w bazie:
  console.log(`Zapisano obecność: ${userName} (${discordId}) na spotkaniu ${meetingId}`)

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-green-100">
      <h1 className="text-3xl font-bold text-green-700">Obecność potwierdzona!</h1>
      <p className="mt-4">Dzięki, {userName}. Miłego spotkania!</p>
    </div>
  )
}