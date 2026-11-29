"use server";

// ============================================================================
// lib/conversation/actions.ts
// Zakończenie rozmowy głosowej: jeden wpis aktywności na całą rozmowę (nie na
// każdą turę), żeby seria dni i prace domowe liczyły rozmowę raz. Bez migracji —
// activity_log.activity_type to wolny tekst.
// ============================================================================
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ACTIVITY_TYPES } from "@/lib/constants";

export async function finishConversation(): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("record_activity", { p_type: ACTIVITY_TYPES.SPEAKING });
  if (error) console.error("[conversation] record_activity failed:", error);
  revalidatePath("/jezyki");
}
