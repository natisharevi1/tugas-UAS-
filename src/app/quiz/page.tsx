import { redirect } from "next/navigation";

/** Alamat lama dipertahankan agar tautan lama tetap berfungsi. */
export default function QuizRedirectPage() {
  redirect("/kuesioner");
}
