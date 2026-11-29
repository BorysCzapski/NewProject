// ============================================================================
// app/(main)/jezyki/nauka/rozmowa/page.tsx
// "Rozmowa" — głosowa rozmowa z AI w Linguo (angielski/hiszpański/rosyjski):
// nagrywasz wypowiedź, AI odpowiada na głos, poprawia błędy i odwołuje się do
// bieżącej lekcji z Ścieżki nauki. Sama rozmowa to trasa API
// (app/api/conversation/turn); tu tylko czytamy etap ucznia dla kontekstu.
// ============================================================================
import { requireProfile } from "@/lib/auth/get-profile";
import { createClient } from "@/lib/supabase/server";
import { getLearningPath } from "@/lib/learning-path/progress";
import { PageHeader } from "@/components/layout/page-header";
import { LevelBadge } from "@/components/ui/badge";
import { ConversationClient, type LessonInfo } from "@/components/conversation/conversation-client";

export default async function RozmowaPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  let lesson: LessonInfo | null = null;
  try {
    const { stages, currentStageIndex } = await getLearningPath(
      supabase,
      profile.id,
      profile.level,
      profile.target_language
    );
    const stage = stages[currentStageIndex] ?? stages[stages.length - 1];
    if (stage) {
      lesson = {
        stageId: stage.id,
        title: stage.title,
        grammar: stage.grammarTopicTitle,
        href: `/jezyki/nauka/sciezka/${stage.id}`,
      };
    }
  } catch {
    // Bez etapu rozmowa jest po prostu ogólna.
  }

  return (
    <div>
      <PageHeader title="Rozmowa" subtitle="Porozmawiaj z AI głosem" action={<LevelBadge level={profile.level} />} />
      <ConversationClient target={profile.target_language} lesson={lesson} />
    </div>
  );
}
