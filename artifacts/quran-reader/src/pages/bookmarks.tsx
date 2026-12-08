import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, ScrollText, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { useListBookmarks, useDeleteBookmark, getListBookmarksQueryKey } from "@workspace/api-client-react";
import { Ornament, ErrorState } from "@/components/shell";
import { MangoldMasthead } from "@/components/mangold-masthead";
import { useToast } from "@/hooks/use-toast";

export default function Bookmarks() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data, isLoading, isError, refetch } = useListBookmarks();
  const del = useDeleteBookmark();

  const remove = (verseKey: string) =>
    del.mutate(
      { verseKey },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListBookmarksQueryKey() });
          qc.invalidateQueries({ queryKey: ["/api/page"] });
          qc.invalidateQueries({ queryKey: ["/api/verse"] });
          toast({ title: "Bookmark removed" });
        },
      },
    );

  return (
    <div className="mx-auto max-w-[1360px] px-4 md:px-10 py-6 md:py-8">
      <MangoldMasthead tone="burgundy" className="px-6 md:px-8 py-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FBF8F1]/90">
              Your margin notes
            </p>
            <h1 className="font-display text-4xl md:text-5xl leading-none mt-1.5 text-[#FBF8F1]">
              Saved Verses
            </h1>
          </div>
          <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#FBF8F1]/90">
            {data?.length ?? 0} Saved
          </div>
        </div>
      </MangoldMasthead>
      {isError ? (
        <ErrorState message="Your saved verses could not be loaded." onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="mt-8 space-y-4">{[0, 1, 2].map((i) => <div key={i} className="h-40 rounded-xl bg-muted animate-pulse" />)}</div>
      ) : !data?.length ? (
        <div className="mt-12 text-center py-16 rounded-2xl border border-dashed border-input bg-card/50">
          <Ornament />
          <p className="font-display text-2xl mt-6">Nothing saved yet.</p>
          <p className="text-muted-foreground mt-2 text-sm">Tap the bookmark beside any verse while reading to keep it here.</p>
          <Link href="/" data-testid="link-start-reading" className="inline-block mt-6 px-5 py-2 rounded-full bg-primary text-primary-foreground text-sm">
            Open the Mushaf
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-5">
          <AnimatePresence>
            {data.map((b) => (
              <motion.li
                key={b.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -40 }}
                data-testid={`card-bookmark-${b.verseKey}`}
                className="bg-card border border-card-border rounded-xl p-5 md:p-7 relative"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-display text-xl">
                    {b.surahName} <span className="text-muted-foreground font-mono text-sm">{b.verseKey}</span>
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    {format(new Date(b.createdAt), "d MMM yyyy")}
                  </p>
                </div>
                <p dir="rtl" lang="ar" className="font-arabic text-2xl mt-3 text-right">{b.arabicText}</p>
                <p className="text-muted-foreground mt-2">{b.translationText}</p>
                {b.note && (
                  <blockquote className="mt-4 border-s-4 border-accent bg-secondary/60 rounded-e-lg px-4 py-3 font-display italic" data-testid={`text-note-${b.verseKey}`}>
                    {b.note}
                  </blockquote>
                )}
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href={`/verse/${b.verseKey}`} data-testid={`link-tafsir-${b.verseKey}`} className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary text-primary-foreground text-sm">
                    <ScrollText className="h-4 w-4" /> Tafsir
                  </Link>
                  <Link href={`/page/${b.page}`} data-testid={`link-page-${b.verseKey}`} className="flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-input text-sm hover:bg-secondary">
                    <BookOpen className="h-4 w-4" /> Page {b.page}
                  </Link>
                  <button onClick={() => remove(b.verseKey)} data-testid={`button-remove-${b.verseKey}`} className="ms-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" /> Remove
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
