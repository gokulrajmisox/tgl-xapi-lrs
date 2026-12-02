"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Code2,
  ExternalLink,
  FileText,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  Paperclip,
  Play,
  Sparkles,
} from "lucide-react";
import type {
  KnowledgeCheckResultRecord,
  LessonExerciseCompletionRecord,
  LessonProgressStatus,
  LessonQuizAttemptRecord,
  SanitizedCourseLesson,
} from "@/lib/courses/store";

function formatClockSeconds(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function LessonStudyViewer({
  lesson,
  lessonStatus,
  exerciseCompletion,
  knowledgeCheckResult,
  lessonQuizAttempt,
  videoSeconds = 0,
  busyLesson,
  busyExercise,
  busyKnowledgeCheck,
  busyLessonQuiz,
  canGoPrev,
  canGoNext,
  allLessonsDone,
  onToggleLessonComplete,
  onToggleExerciseComplete,
  onSubmitKnowledgeCheck,
  onSubmitLessonQuiz,
  onSaveVideoProgress,
  onPrevLesson,
  onNextLesson,
  onContinueToQuiz,
  readOnlyPreview = false,
}: {
  lesson: SanitizedCourseLesson;
  lessonStatus: LessonProgressStatus;
  exerciseCompletion?: LessonExerciseCompletionRecord;
  knowledgeCheckResult?: KnowledgeCheckResultRecord;
  lessonQuizAttempt?: LessonQuizAttemptRecord;
  videoSeconds?: number;
  busyLesson: boolean;
  busyExercise?: boolean;
  busyKnowledgeCheck?: boolean;
  busyLessonQuiz?: boolean;
  canGoPrev: boolean;
  canGoNext: boolean;
  allLessonsDone: boolean;
  onToggleLessonComplete: () => void;
  onToggleExerciseComplete: (completed: boolean) => void;
  onSubmitKnowledgeCheck: (selectedIndex: number) => void;
  onSubmitLessonQuiz?: (answers: Record<string, number>) => Promise<void>;
  onSaveVideoProgress?: (seconds: number) => void;
  onPrevLesson: () => void;
  onNextLesson: () => void;
  onContinueToQuiz: () => void;
  readOnlyPreview?: boolean;
}) {
  const [showHints, setShowHints] = useState(false);
  const [selectedCheckIdx, setSelectedCheckIdx] = useState<number | null>(
    knowledgeCheckResult?.selectedIndex ?? null,
  );
  const [lessonQuizAnswers, setLessonQuizAnswers] = useState<Record<string, number>>(
    () => lessonQuizAttempt?.answers ?? {},
  );
  const [localQuizError, setLocalQuizError] = useState("");
  const [trackedSeconds, setTrackedSeconds] = useState<number>(videoSeconds);

  const kindLabel =
    lesson.lessonType === "video"
      ? "Curated Video + Study Guide"
      : lesson.lessonType === "project_milestone"
        ? "Project Milestone Guide"
        : "Written Study Notes";

  const exerciseDone = Boolean(exerciseCompletion);
  const hasMultiQuestionQuiz = Boolean(lesson.lessonQuiz && lesson.lessonQuiz.length > 0);
  const quizRequirementDone = hasMultiQuestionQuiz
    ? Boolean(lessonQuizAttempt?.passed)
    : lesson.knowledgeCheck
      ? Boolean(knowledgeCheckResult?.passed)
      : true;
  const exerciseRequirementDone = lesson.practicalExercise ? exerciseDone : true;
  const canMarkComplete =
    lessonStatus === "completed" || (exerciseRequirementDone && quizRequirementDone);

  const missingGates: string[] = [];
  if (!exerciseRequirementDone) missingGates.push("Practical Exercise");
  if (!quizRequirementDone) {
    missingGates.push(hasMultiQuestionQuiz ? "Lesson Quiz (70%+)" : "Knowledge Check");
  }

  const handleLessonQuizSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesson.lessonQuiz || !onSubmitLessonQuiz) return;
    if (Object.keys(lessonQuizAnswers).length < lesson.lessonQuiz.length) {
      setLocalQuizError("Answer every question in the lesson quiz before grading.");
      return;
    }
    setLocalQuizError("");
    await onSubmitLessonQuiz(lessonQuizAnswers);
  };

  const handleSaveTimestamp = (nextSec: number) => {
    const safeSec = Math.max(0, Math.round(nextSec));
    setTrackedSeconds(safeSec);
    onSaveVideoProgress?.(safeSec);
  };

  const embedStart = videoSeconds > 0 ? `&start=${Math.floor(videoSeconds)}` : "";

  return (
    <article className="min-w-0 space-y-5">
      {/* 1. Lesson Header & Activity-Gated Complete Toggle */}
      <div className="tgl-subsurface flex flex-wrap items-start justify-between gap-4 rounded-2xl p-5">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-accent tabular-nums">
            {kindLabel}
            <span aria-hidden="true"> · </span>
            {lesson.durationLabel}
            {lesson.isDraft ? " · Draft preview" : ""}
          </p>
          <h3 className="mt-1.5 text-xl font-semibold tracking-[-0.03em] text-foreground">
            {lesson.title}
          </h3>
          <p className="mt-1.5 text-xs leading-5 text-muted-foreground sm:text-sm">
            {lesson.summary}
          </p>
          {!readOnlyPreview && lessonStatus !== "completed" && missingGates.length > 0 && (
            <p className="mt-2.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
              Complete {missingGates.join(" + ")} below before marking this lesson complete.
            </p>
          )}
        </div>

        {!readOnlyPreview && (
          <button
            type="button"
            disabled={busyLesson || !canMarkComplete}
            onClick={onToggleLessonComplete}
            title={
              !canMarkComplete
                ? `Finish ${missingGates.join(" and ")} to unlock completion`
                : undefined
            }
            className={`inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-colors disabled:opacity-50 ${
              lessonStatus === "completed"
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-primary text-primary-foreground"
            }`}
          >
            <CheckCircle2 size={14} aria-hidden="true" />
            {lessonStatus === "completed" ? "Lesson completed" : "Mark lesson complete"}
          </button>
        )}
      </div>

      {/* 2. Learning Objectives & Real-World Context */}
      {(lesson.learningObjectives?.length || lesson.realWorldContext) && (
        <section className="tgl-subsurface rounded-2xl p-5 text-xs">
          <div className="grid gap-4 md:grid-cols-2">
            {lesson.learningObjectives && lesson.learningObjectives.length > 0 && (
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-foreground">
                  <Sparkles size={13} className="text-accent" aria-hidden="true" />
                  Learning Objectives
                </p>
                <ul className="mt-2.5 space-y-1.5 text-foreground/85">
                  {lesson.learningObjectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-2">
                      <CheckCircle2
                        size={13}
                        className="mt-0.5 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {lesson.realWorldContext && (
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="font-semibold text-foreground">Production Context</p>
                <p className="mt-1.5 leading-6 text-muted-foreground">
                  {lesson.realWorldContext}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. Curated YouTube Lecture + Playback Resume Controls */}
      {lesson.youtubeVideoId && (
        <div className="space-y-2.5">
          <div className="aspect-video w-full overflow-hidden rounded-2xl border border-border bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${lesson.youtubeVideoId}?rel=0&enablejsapi=1${embedStart}`}
              title={lesson.videoTitle ?? lesson.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
          <div className="tgl-subsurface flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 text-xs text-muted-foreground">
            <div className="space-y-0.5">
              <p>
                <strong className="text-foreground">
                  {lesson.videoTitle ?? lesson.title}
                </strong>{" "}
                · {lesson.videoCreator ?? "YouTube Educator"}
              </p>
              {lesson.videoDescription && (
                <p className="text-[11px] text-muted-foreground">{lesson.videoDescription}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!readOnlyPreview && onSaveVideoProgress && (
                <>
                  <span className="font-mono text-[11px] tabular-nums text-foreground">
                    Resume: {formatClockSeconds(trackedSeconds)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSaveTimestamp(trackedSeconds + 180)}
                    className="inline-flex min-h-8 items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-medium text-foreground hover:border-foreground/30"
                  >
                    <BookmarkCheck size={11} className="text-accent" aria-hidden="true" />
                    +3m Checkpoint
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveTimestamp(600)}
                    className="inline-flex min-h-8 items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-medium text-foreground hover:border-foreground/30"
                  >
                    <Play size={11} className="text-accent" aria-hidden="true" />
                    Watched
                  </button>
                </>
              )}
              {lesson.youtubeUrl && (
                <a
                  href={lesson.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
                >
                  Watch on YouTube <ExternalLink size={12} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. Architecture / System Flow Visual Diagram */}
      {lesson.diagram && lesson.diagram.nodes.length > 0 && (
        <section className="tgl-subsurface rounded-2xl p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="text-sm font-semibold text-foreground">{lesson.diagram.title}</h4>
            <span className="text-[11px] text-muted-foreground">Architecture Flow</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{lesson.diagram.caption}</p>

          <div
            className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
            role="list"
            aria-label={lesson.diagram.title}
          >
            {lesson.diagram.nodes.map((node, i) => (
              <div
                key={`${node.label}-${i}`}
                role="listitem"
                className="relative flex flex-col justify-between rounded-xl border border-border bg-card p-3.5"
              >
                <div>
                  {node.role && (
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
                      {node.role}
                    </p>
                  )}
                  <p className="mt-1 text-xs font-semibold text-foreground">{node.label}</p>
                  <p className="mt-1 text-[11px] leading-4 text-muted-foreground">
                    {node.detail}
                  </p>
                </div>
                {i < lesson.diagram!.nodes.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] text-accent lg:hidden"
                  >
                    Next <ArrowRight size={11} />
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Detailed Explanations & Code Examples */}
      <div className="space-y-4">
        {lesson.noteSections.map((sec) => (
          <section key={sec.heading} className="tgl-subsurface rounded-2xl p-5">
            <h4 className="text-sm font-semibold text-foreground sm:text-base">{sec.heading}</h4>
            <p className="mt-2 text-xs leading-6 text-foreground/85 sm:text-sm sm:leading-7">
              {sec.body}
            </p>
            {sec.codeSnippet && (
              <pre className="mt-3 overflow-x-auto rounded-xl border border-border bg-[#111216] p-4 font-mono text-xs leading-5 text-[#e4e4e7]">
                <code>{sec.codeSnippet}</code>
              </pre>
            )}
            <p className="mt-3 border-t border-border pt-2.5 text-xs font-medium text-accent">
              Key takeaway: {sec.takeaway}
            </p>
          </section>
        ))}
      </div>

      {/* 6. Best Practices & Real-World Creative Examples */}
      {((lesson.bestPractices && lesson.bestPractices.length > 0) ||
        (lesson.realWorldExamples && lesson.realWorldExamples.length > 0)) && (
        <section className="tgl-subsurface grid gap-4 rounded-2xl p-5 text-xs md:grid-cols-2">
          {lesson.bestPractices && lesson.bestPractices.length > 0 && (
            <div>
              <p className="flex items-center gap-1.5 font-semibold text-foreground">
                <CheckCircle2 size={13} className="text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
                Studio Best Practices
              </p>
              <ul className="mt-2.5 space-y-1.5 text-foreground/85">
                {lesson.bestPractices.map((bp) => (
                  <li key={bp} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                    <span>{bp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {lesson.realWorldExamples && lesson.realWorldExamples.length > 0 && (
            <div>
              <p className="flex items-center gap-1.5 font-semibold text-foreground">
                <Sparkles size={13} className="text-accent" aria-hidden="true" />
                Real-World Production Examples
              </p>
              <ul className="mt-2.5 space-y-2 text-foreground/85">
                {lesson.realWorldExamples.map((ex) => (
                  <li
                    key={`${ex.siteName}-${ex.url}`}
                    className="rounded-xl border border-border bg-card px-3 py-2.5 leading-5"
                  >
                    <a
                      href={ex.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
                    >
                      {ex.siteName}
                      <ExternalLink size={11} aria-hidden="true" />
                    </a>
                    <p className="mt-0.5 text-muted-foreground">{ex.note}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* 7. Key Concepts & Terminology */}
      {lesson.keyConcepts && lesson.keyConcepts.length > 0 && (
        <section className="tgl-subsurface rounded-2xl p-5 text-xs">
          <p className="flex items-center gap-1.5 font-semibold text-foreground">
            <BookOpen size={14} className="text-accent" aria-hidden="true" />
            Key Concepts &amp; Terminology
          </p>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            {lesson.keyConcepts.map((kc) => (
              <div key={kc.term} className="rounded-xl border border-border bg-card p-3.5">
                <dt className="font-semibold text-foreground">{kc.term}</dt>
                <dd className="mt-1 leading-5 text-muted-foreground">{kc.definition}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* 8. Hands-On Practical Exercise / Lab */}
      {lesson.practicalExercise && (
        <section className="tgl-subsurface rounded-2xl border border-accent/25 p-5 text-xs">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-accent tabular-nums">
                <FlaskConical size={13} aria-hidden="true" />
                Hands-On Practical Exercise
                {lesson.practicalExercise.difficulty
                  ? ` · ${lesson.practicalExercise.difficulty}`
                  : ""}
                {` · ${lesson.practicalExercise.estimatedMinutes} min`}
              </p>
              <h4 className="mt-1 text-base font-semibold text-foreground">
                {lesson.practicalExercise.title}
              </h4>
              <p className="mt-1 leading-5 text-muted-foreground">
                {lesson.practicalExercise.objective}
              </p>
            </div>

            {!readOnlyPreview && (
              <button
                type="button"
                disabled={busyExercise}
                onClick={() => onToggleExerciseComplete(!exerciseDone)}
                className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                  exerciseDone
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "border border-border bg-card text-foreground hover:border-foreground/30"
                }`}
              >
                <CheckCircle2 size={13} aria-hidden="true" />
                {exerciseDone ? "Exercise completed" : "Mark exercise done"}
              </button>
            )}
          </div>

          <ol className="mt-4 list-decimal space-y-1.5 pl-4 leading-5 text-foreground/85">
            {lesson.practicalExercise.instructions.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          {lesson.practicalExercise.starterCode && (
            <div className="mt-4">
              <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-foreground">
                <Code2 size={13} className="text-accent" aria-hidden="true" />
                Starter Snippet
              </p>
              <pre className="overflow-x-auto rounded-xl border border-border bg-[#111216] p-3.5 font-mono text-xs leading-5 text-[#e4e4e7]">
                <code>{lesson.practicalExercise.starterCode}</code>
              </pre>
            </div>
          )}

          {lesson.practicalExercise.sampleData && (
            <div className="mt-3">
              <p className="mb-1.5 font-semibold text-foreground">Sample Configuration</p>
              <pre className="overflow-x-auto rounded-xl border border-border bg-[#111216] p-3.5 font-mono text-xs leading-5 text-[#e4e4e7]">
                <code>{lesson.practicalExercise.sampleData}</code>
              </pre>
            </div>
          )}

          <div className="mt-4 rounded-xl border border-border bg-card p-3.5">
            <p className="font-semibold text-foreground">Expected Verification Output</p>
            <p className="mt-1 leading-5 text-muted-foreground">
              {lesson.practicalExercise.expectedOutput}
            </p>
          </div>

          {(lesson.practicalExercise.hints.length > 0 ||
            lesson.practicalExercise.solutionOutline) && (
            <div className="mt-3">
              <button
                type="button"
                aria-expanded={showHints}
                onClick={() => setShowHints((v) => !v)}
                className="inline-flex min-h-9 items-center gap-1.5 font-medium text-accent hover:underline"
              >
                <Lightbulb size={13} aria-hidden="true" />
                {showHints ? "Hide hints & solution guide" : "Show hints & solution guide"}
                <ChevronDown
                  size={13}
                  className={`transition-transform ${showHints ? "rotate-180" : ""}`}
                />
              </button>
              {showHints && (
                <div className="mt-2.5 space-y-2 rounded-xl border border-border bg-card p-3.5 text-muted-foreground">
                  {lesson.practicalExercise.hints.map((h) => (
                    <p key={h}>Hint: {h}</p>
                  ))}
                  {lesson.practicalExercise.solutionOutline && (
                    <p className="border-t border-border pt-2 font-medium text-foreground">
                      Solution guide: {lesson.practicalExercise.solutionOutline}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 9. Common Mistakes & Debugging Tips */}
      {lesson.commonMistakes && lesson.commonMistakes.length > 0 && (
        <section className="tgl-subsurface rounded-2xl p-5 text-xs">
          <p className="flex items-center gap-1.5 font-semibold text-foreground">
            <AlertTriangle size={14} className="text-amber-600 dark:text-amber-300" aria-hidden="true" />
            Common Mistakes &amp; Debugging Fixes
          </p>
          <div className="mt-3 space-y-2.5">
            {lesson.commonMistakes.map((cm) => (
              <div key={cm.mistake} className="rounded-xl border border-border bg-card p-3.5">
                <p className="font-semibold text-foreground">{cm.mistake}</p>
                <p className="mt-1 text-muted-foreground">Why: {cm.whyItHappens}</p>
                <p className="mt-1 font-medium text-emerald-700 dark:text-emerald-300">
                  Fix: {cm.fix}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 10. Lesson Key Takeaways Summary */}
      {lesson.keyTakeaways && lesson.keyTakeaways.length > 0 && (
        <section className="tgl-subsurface rounded-2xl p-5 text-xs">
          <p className="font-semibold text-foreground">Summary Takeaways</p>
          <ul className="mt-2.5 space-y-1.5 text-foreground/85">
            {lesson.keyTakeaways.map((tk) => (
              <li key={tk} className="flex items-start gap-2">
                <CheckCircle2
                  size={13}
                  className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-300"
                  aria-hidden="true"
                />
                <span>{tk}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 11. Interactive Multi-Question Lesson Quiz (or Quick Knowledge Check fallback) */}
      {!readOnlyPreview && hasMultiQuestionQuiz && lesson.lessonQuiz && onSubmitLessonQuiz ? (
        <section className="tgl-subsurface rounded-2xl border border-border p-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-accent">
                <ClipboardCheck size={13} aria-hidden="true" />
                Lesson Verification Quiz · Pass mark 70%
              </p>
              <p className="mt-0.5 text-muted-foreground">
                Complete this quiz ({lesson.lessonQuiz.length} questions) along with the practical exercise to unlock lesson completion.
              </p>
            </div>
            {lessonQuizAttempt && (
              <span
                className={`font-mono text-xs font-semibold tabular-nums ${
                  lessonQuizAttempt.passed
                    ? "text-emerald-700 dark:text-emerald-300"
                    : "text-amber-700 dark:text-amber-300"
                }`}
              >
                {lessonQuizAttempt.scorePercent}% ·{" "}
                {lessonQuizAttempt.passed ? "Passed" : "Retry needed"}
              </span>
            )}
          </div>

          {localQuizError && (
            <p role="alert" className="mt-3 font-medium text-rose-700 dark:text-rose-300">
              {localQuizError}
            </p>
          )}

          <form onSubmit={(e) => void handleLessonQuizSubmit(e)} className="mt-4 space-y-4">
            {lesson.lessonQuiz.map((q, qIdx) => {
              const explanation =
                lessonQuizAttempt?.explanations?.[q.id] ?? q.explanation;
              return (
                <fieldset key={q.id} className="rounded-xl border border-border bg-card p-4">
                  <legend className="font-semibold text-foreground">
                    {qIdx + 1}. {q.prompt}
                  </legend>
                  <div className="mt-3 space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const checked = lessonQuizAnswers[q.id] === optIdx;
                      return (
                        <label
                          key={opt}
                          className={`flex cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2 transition-colors ${
                            checked
                              ? "border-accent bg-accent/12 font-medium text-foreground"
                              : "border-border bg-background/50 text-foreground/85 hover:border-foreground/25"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`lq-${lesson.id}-${q.id}`}
                            checked={checked}
                            onChange={() =>
                              setLessonQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            className="mt-0.5 accent-[var(--accent)]"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                  {lessonQuizAttempt && explanation && (
                    <p className="mt-2.5 border-t border-border pt-2 text-[11px] font-medium text-accent">
                      Explanation: {explanation}
                    </p>
                  )}
                </fieldset>
              );
            })}

            <button
              type="submit"
              disabled={busyLessonQuiz}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-medium text-primary-foreground disabled:opacity-45"
            >
              <ClipboardCheck size={14} aria-hidden="true" />
              {busyLessonQuiz
                ? "Grading quiz..."
                : lessonQuizAttempt
                  ? "Retry lesson quiz"
                  : "Submit lesson quiz"}
            </button>
          </form>
        </section>
      ) : (
        lesson.knowledgeCheck &&
        !readOnlyPreview && (
          <section className="tgl-subsurface rounded-2xl p-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 font-semibold text-foreground">
                <HelpCircle size={14} className="text-accent" aria-hidden="true" />
                Quick Knowledge Check
              </p>
              {knowledgeCheckResult && (
                <span
                  className={`font-medium ${
                    knowledgeCheckResult.passed
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-amber-700 dark:text-amber-300"
                  }`}
                >
                  {knowledgeCheckResult.passed
                    ? "Correct answer verified"
                    : "Try reviewing option"}
                </span>
              )}
            </div>
            <p className="mt-2 font-medium text-foreground">{lesson.knowledgeCheck.question}</p>
            <div className="mt-3 space-y-2">
              {lesson.knowledgeCheck.options.map((opt, idx) => {
                const checked =
                  (selectedCheckIdx ?? knowledgeCheckResult?.selectedIndex) === idx;
                return (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border px-3.5 py-2.5 transition-colors ${
                      checked
                        ? "border-accent bg-accent/12 font-medium text-foreground"
                        : "border-border bg-card text-foreground/85 hover:border-foreground/25"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`kc-${lesson.id}`}
                      checked={checked}
                      onChange={() => setSelectedCheckIdx(idx)}
                      className="mt-0.5 accent-[var(--accent)]"
                    />
                    <span>{opt}</span>
                  </label>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={busyKnowledgeCheck || selectedCheckIdx === null}
                onClick={() => {
                  if (selectedCheckIdx !== null) {
                    onSubmitKnowledgeCheck(selectedCheckIdx);
                  }
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-45"
              >
                {busyKnowledgeCheck ? "Checking..." : "Check answer"}
              </button>
            </div>
            {knowledgeCheckResult?.explanation && (
              <p className="mt-3 border-t border-border pt-2.5 text-[11px] font-medium text-accent">
                Explanation: {knowledgeCheckResult.explanation}
              </p>
            )}
          </section>
        )
      )}

      {/* 12. Curated Reference Docs & Attachments */}
      {(lesson.resources.length > 0 || (lesson.attachments && lesson.attachments.length > 0)) && (
        <section className="tgl-subsurface rounded-2xl p-5 text-xs">
          {lesson.resources.length > 0 && (
            <div>
              <p className="font-semibold text-foreground">Verified Reference Documentation</p>
              <ul className="mt-2.5 space-y-1.5">
                {lesson.resources.map((resLink) => (
                  <li key={resLink.id}>
                    <a
                      href={resLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
                    >
                      {resLink.title} ({resLink.provider}
                      {resLink.duration ? ` · ${resLink.duration}` : ""})
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {lesson.attachments && lesson.attachments.length > 0 && (
            <div className={lesson.resources.length > 0 ? "mt-4 border-t border-border pt-4" : ""}>
              <p className="flex items-center gap-1.5 font-semibold text-foreground">
                <Paperclip size={13} className="text-accent" aria-hidden="true" />
                Downloadable Study Attachments
              </p>
              <ul className="mt-2.5 space-y-1.5">
                {lesson.attachments.map((att) => (
                  <li key={att.id}>
                    <a
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-foreground hover:text-accent hover:underline"
                    >
                      <FileText size={12} className="text-accent" aria-hidden="true" />
                      <span>
                        {att.title} ({att.fileType.toUpperCase()}
                        {att.sizeLabel ? ` · ${att.sizeLabel}` : ""})
                      </span>
                      <ExternalLink size={11} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Footer Navigation */}
      {!readOnlyPreview && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={onPrevLesson}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground disabled:opacity-40"
          >
            <ArrowLeft size={13} aria-hidden="true" />
            Previous lesson
          </button>

          {canGoNext ? (
            <button
              type="button"
              onClick={onNextLesson}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground"
            >
              Next lesson <ArrowRight size={13} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!allLessonsDone}
              onClick={onContinueToQuiz}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-medium text-accent-foreground disabled:opacity-45"
            >
              Continue to Final Assessment <ArrowRight size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </article>
  );
}
