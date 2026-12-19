import MeetingPicker from "@/components/MeetingPicker";

export default function SelectMeetingToEditPage() {
  return (
    <MeetingPicker
      mode="edit"
      title="Edytuj Spotkanie"
      description="Wybierz wydarzenie, które chcesz zmodyfikować."
      hint="✎ Edytuj"
    />
  );
}
