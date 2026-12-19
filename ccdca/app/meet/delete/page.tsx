import MeetingPicker from "@/components/MeetingPicker";

export default function SelectMeetingToDeletePage() {
  return (
    <MeetingPicker
      mode="delete"
      title="Usuń Spotkanie"
      description="Wybierz wydarzenie, które chcesz trwale usunąć."
      hint="Usuń"
    />
  );
}
