/**
 * xy's menu — a full-page morph in the Gemini-app grammar, replacing the
 * Timepage card-pull drawer: instead of the app parking as a floating
 * card, the menu *is* a page. It grows out of the hamburger as a circle
 * (clip-path morph from the handle's exact spot) until it owns the whole
 * frame, and closes by pouring back into the same corner.
 *
 * Structure (the Gemini sidebar, in our ink):
 *   Top — the Atom mark (the splash screen's logo vector, /atom-mark.svg
 *   via CSS mask so the asset ships untouched) with the X opposite.
 *   Actions — New chat (seated as the active pill), Search chats,
 *   Projects, Artifacts, Wallet, Apps.
 *   Recents — the loose conversation history, bare titles.
 *   Footer — the account row: avatar + name, and the settings gear.
 *
 * The gear presents Settings as a bottom sheet (the Gemini account
 * sheet's grammar): a scrim dims the menu while the sheet slides up
 * with a subtle spring, carrying the account cargo (Preferences,
 * Notifications, Privacy, Help, Support), a live dark-mode switch
 * that re-inks the menu itself, and Log out. Drag down, tap the
 * scrim, or tap Done to dismiss.
 */
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";

const EASE = [0.32, 0.72, 0, 1] as const;

/** The morph's origin — the hamburger's center on the frame (left
    10px + 22, top safe-top(22) + 6 + 22). The circle is born here and
    dies here. */
const ORIGIN = "32px 50px";
const CLOSED = `circle(22px at ${ORIGIN})`;
const OPEN = `circle(1200px at ${ORIGIN})`;

/** The settings sheet's ride up — fast with a subtle spring (the
    Marathon sign-in sheet's feel: responsive, barely physical). */
const SHEET_SPRING = { type: "spring", stiffness: 420, damping: 38 } as const;

export type MenuAction =
  "new-chat" | "search" | "projects" | "artifacts" | "wallet" | "apps";

const NAV: { id: MenuAction; label: string; glyph: ReactNode }[] = [
  {
    id: "new-chat",
    label: "New chat",
    glyph: (
      <Stroke>
        <path d="M12 3.5H5a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h13.5a2 2 0 0 0 2-2v-7" />
        <path d="M18.4 2.6a2.1 2.1 0 1 1 3 3L12.5 14.5l-4 1 1-4Z" />
      </Stroke>
    ),
  },
  {
    id: "search",
    label: "Search chats",
    glyph: (
      <Stroke>
        <circle cx="11" cy="11" r="7.5" />
        <path d="m21 21-4.2-4.2" />
      </Stroke>
    ),
  },
  {
    id: "projects",
    label: "Projects",
    glyph: (
      <Stroke>
        <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
      </Stroke>
    ),
  },
  {
    id: "artifacts",
    label: "Artifacts",
    glyph: (
      <Stroke>
        <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
        <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
        <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
      </Stroke>
    ),
  },
  {
    id: "wallet",
    label: "Wallet",
    glyph: (
      <Stroke>
        <path d="M19 7V5a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v3.5h-3a2 2 0 0 0 0 4h3V20a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6" />
      </Stroke>
    ),
  },
  {
    id: "apps",
    label: "Apps",
    glyph: (
      <Stroke>
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.8" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.8" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.8" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.8" />
      </Stroke>
    ),
  },
];

/** Recent conversations — bare titles, newest first (the board's loose
    threads plus the live projects, read as history). */
const RECENTS = [
  "Sisters Birthday Weekend",
  "Kyoto in the fall",
  "Gift ideas for Mom",
  "Best espresso near the office",
  "Move Valette to 8 tonight",
  "Sunday brunch in Healdsburg",
  "Marathon training plan",
  "Anniversary dinner ideas",
];

function Stroke({ children }: { children: ReactNode }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** The dark-mode switch — a plain track + thumb, the thumb springing
    across on toggle. */
function Toggle({ on, dark }: { on: boolean; dark: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-[26px] w-[44px] items-center rounded-full p-[3px] transition-colors duration-300 ${
        on ? "bg-ink" : dark ? "bg-white/20" : "bg-black/15"
      } ${on && dark ? "!bg-white" : ""}`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        className={`block size-5 rounded-full ${
          on ? (dark ? "bg-[#131117]" : "bg-white") : "bg-white"
        } shadow-[0_1px_3px_rgba(0,0,0,0.25)] ${on ? "ml-auto" : ""}`}
      />
    </span>
  );
}

/** The menu's rows develop in with a light stagger. */
const row = (i: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { delay: 0.12 + i * 0.03, duration: 0.3, ease: EASE },
  },
});

export function DemoMenu({
  open,
  onClose,
  onAction,
  onOpenThread,
}: {
  open: boolean;
  onClose: () => void;
  /** A top-row tap — the host decides which rows are real doorways. */
  onAction: (a: MenuAction) => void;
  /** A Recents row — sails straight into that conversation. */
  onOpenThread: (title: string) => void;
}) {
  const [sheet, setSheet] = useState(false);
  const [dark, setDark] = useState(false);
  // Reopening never inherits a hanging sheet — reset once the close
  // morph has finished so the dismissal isn't visible mid-morph.
  useEffect(() => {
    if (open) return;
    const t = window.setTimeout(() => setSheet(false), 500);
    return () => window.clearTimeout(t);
  }, [open]);

  const ink = dark ? "text-white" : "text-ink";
  const inkSecondary = dark ? "text-white/55" : "text-ink-secondary";
  const inkTertiary = dark ? "text-white/35" : "text-ink-tertiary";
  const press = "outline-none transition-colors duration-150";

  const settingsRows: {
    id: string;
    label: string;
    glyph: ReactNode;
    end?: ReactNode;
    danger?: boolean;
    onTap?: () => void;
  }[] = [
    {
      id: "preferences",
      label: "Preferences",
      glyph: (
        <Stroke>
          <line x1="21" y1="5" x2="14" y2="5" />
          <line x1="10" y1="5" x2="3" y2="5" />
          <line x1="21" y1="12" x2="12" y2="12" />
          <line x1="8" y1="12" x2="3" y2="12" />
          <line x1="21" y1="19" x2="16" y2="19" />
          <line x1="12" y1="19" x2="3" y2="19" />
          <line x1="14" y1="2.5" x2="14" y2="7.5" />
          <line x1="8" y1="9.5" x2="8" y2="14.5" />
          <line x1="16" y1="16.5" x2="16" y2="21.5" />
        </Stroke>
      ),
    },
    {
      id: "notifications",
      label: "Notifications",
      glyph: (
        <Stroke>
          <path d="M6.26 9a6 6 0 0 1 11.48 0c0 7 2.76 8.5 2.76 8.5H3.5S6.26 16 6.26 9" />
          <path d="M10 21a2.2 2.2 0 0 0 4 0" />
        </Stroke>
      ),
    },
    {
      id: "privacy",
      label: "Privacy",
      glyph: (
        <Stroke>
          <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1Z" />
        </Stroke>
      ),
    },
    {
      id: "help",
      label: "Help",
      glyph: (
        <Stroke>
          <circle cx="12" cy="12" r="9.5" />
          <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" />
          <path d="M12 17h.01" />
        </Stroke>
      ),
    },
    {
      id: "support",
      label: "Support",
      glyph: (
        <Stroke>
          <circle cx="12" cy="12" r="9.5" />
          <circle cx="12" cy="12" r="4" />
          <path d="m4.9 4.9 4.3 4.3" />
          <path d="m14.8 14.8 4.3 4.3" />
          <path d="m14.8 9.2 4.3-4.3" />
          <path d="m4.9 19.1 4.3-4.3" />
        </Stroke>
      ),
    },
    {
      id: "dark",
      label: "Dark mode",
      glyph: (
        <Stroke>
          <path d="M20.3 14.5A8.5 8.5 0 1 1 9.5 3.7a7 7 0 0 0 10.8 10.8" />
        </Stroke>
      ),
      end: <Toggle on={dark} dark={dark} />,
      onTap: () => setDark((d) => !d),
    },
    {
      id: "logout",
      label: "Log out",
      danger: true,
      glyph: (
        <Stroke>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="m16 17 5-5-5-5" />
          <path d="M21 12H9" />
        </Stroke>
      ),
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="demo-menu"
          role="dialog"
          aria-label="Menu"
          className={`absolute inset-0 z-40 flex flex-col transition-colors duration-300 ${
            dark ? "bg-[#131117]" : "bg-[#FCFCFC]"
          }`}
          style={{
            paddingTop: "calc(var(--safe-top) + 10px)",
            paddingBottom: "calc(var(--safe-bottom) + 10px)",
          }}
          initial={{ clipPath: CLOSED, opacity: 0 }}
          animate={{
            clipPath: OPEN,
            opacity: 1,
            transition: {
              clipPath: { duration: 0.55, ease: EASE },
              opacity: { duration: 0.12 },
            },
          }}
          exit={{
            clipPath: CLOSED,
            opacity: 0,
            transition: {
              clipPath: { duration: 0.4, ease: EASE },
              opacity: { delay: 0.3, duration: 0.12 },
            },
          }}
        >
          {/* Header — the Atom mark where Gemini writes its name, the X
              opposite. The mark is the splash's exact vector, inked via
              mask. */}
          <div className="flex h-12 shrink-0 items-center justify-between pr-4 pl-5">
            <motion.div
              {...row(0)}
              aria-label="Atom"
              className={`transition-colors duration-300 ${dark ? "bg-white" : "bg-ink"}`}
              style={{
                width: 28,
                height: 28.3,
                maskImage: "url(/atom-mark.svg)",
                WebkitMaskImage: "url(/atom-mark.svg)",
                maskSize: "100% 100%",
                WebkitMaskSize: "100% 100%",
                maskRepeat: "no-repeat",
                WebkitMaskRepeat: "no-repeat",
              }}
            />
            <motion.button
              {...row(0)}
              type="button"
              aria-label="Close menu"
              onClick={onClose}
              className={`pointer-events-auto flex size-10 items-center justify-center rounded-full ${
                dark ? "bg-white/10 text-white" : "bg-black/[0.05] text-ink"
              } ${press} active:scale-90`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </motion.button>
          </div>

          {/* The nav — the menu's one face; settings arrives as a sheet
              over it, not in its place. */}
          <div className="relative min-h-0 flex-1">
            <div
              className="absolute inset-0 overflow-y-auto px-3 pt-2"
              style={{ scrollbarWidth: "none" }}
            >
              <nav className="flex flex-col">
                {NAV.map((item, i) => (
                  <motion.button
                    {...row(i + 1)}
                    key={item.id}
                    type="button"
                    onClick={() => onAction(item.id)}
                    className={`flex h-12 items-center gap-4 rounded-full px-4 text-left ${press} ${
                      item.id === "new-chat"
                        ? dark
                          ? "bg-white/10"
                          : "bg-black/[0.05]"
                        : ""
                    } ${ink} ${dark ? "active:bg-white/10" : "active:bg-black/[0.05]"}`}
                  >
                    <span className={inkSecondary}>{item.glyph}</span>
                    <span className="text-[16px] tracking-[-0.01em]">
                      {item.label}
                    </span>
                  </motion.button>
                ))}
              </nav>

              <motion.p
                {...row(NAV.length + 1)}
                className={`mt-7 px-4 text-[13px] tracking-[-0.01em] ${inkTertiary}`}
              >
                Recents
              </motion.p>
              <div className="mt-1 flex flex-col pb-4">
                {RECENTS.map((title, i) => (
                  <motion.button
                    {...row(NAV.length + 2 + i)}
                    key={title}
                    type="button"
                    onClick={() => onOpenThread(title)}
                    className={`flex h-11 items-center rounded-full px-4 text-left ${press} ${
                      dark ? "active:bg-white/10" : "active:bg-black/[0.05]"
                    }`}
                  >
                    <span
                      className={`truncate text-[15px] tracking-[-0.01em] ${ink}`}
                    >
                      {title}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer — the account row, pinned under the nav. */}
          <motion.div
            {...row(2)}
            className="flex shrink-0 items-center justify-between pr-4 pl-5 pt-2"
          >
            <div className="flex items-center gap-3">
              <img
                src="/details/avatar-you.png"
                alt=""
                className="size-9 rounded-full object-cover"
              />
              <span
                className={`text-[15px] font-medium tracking-[-0.01em] ${ink}`}
              >
                Jarad Bell
              </span>
            </div>
            <button
              type="button"
              aria-label="Settings"
              aria-pressed={sheet}
              onClick={() => setSheet(true)}
              className={`flex size-10 items-center justify-center rounded-full ${press} active:scale-90 ${
                sheet
                  ? dark
                    ? "bg-white/10 text-white"
                    : "bg-black/[0.05] text-ink"
                  : inkSecondary
              }`}
            >
              <Stroke>
                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                <circle cx="12" cy="12" r="3" />
              </Stroke>
            </button>
          </motion.div>

          {/* Settings — a bottom sheet over the menu, not a second face.
              The scrim dims the nav; the sheet rides up on a subtle
              spring and leaves by scrim-tap, Done, or a downward drag. */}
          <AnimatePresence>
            {sheet && (
              <>
                <motion.div
                  key="settings-scrim"
                  aria-hidden="true"
                  className="absolute inset-0 z-10 bg-black/40"
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: 1,
                    transition: { duration: 0.25, ease: EASE },
                  }}
                  exit={{
                    opacity: 0,
                    transition: { duration: 0.2, ease: EASE },
                  }}
                  onClick={() => setSheet(false)}
                />
                <motion.div
                  key="settings-sheet"
                  role="dialog"
                  aria-label="Settings"
                  className={`absolute inset-x-0 bottom-0 z-20 rounded-t-[28px] px-3 transition-colors duration-300 ${
                    dark
                      ? "bg-[#1E1B23] shadow-[0_-8px_40px_rgba(0,0,0,0.5)]"
                      : "bg-white shadow-[0_-8px_40px_rgba(0,0,0,0.12)]"
                  }`}
                  style={{ paddingBottom: "calc(var(--safe-bottom) + 12px)" }}
                  initial={{ y: "100%" }}
                  animate={{ y: 0, transition: SHEET_SPRING }}
                  exit={{
                    y: "100%",
                    transition: { duration: 0.28, ease: EASE },
                  }}
                  drag="y"
                  dragConstraints={{ top: 0, bottom: 0 }}
                  dragElastic={{ top: 0, bottom: 0.6 }}
                  onDragEnd={(_, info) => {
                    if (info.offset.y > 90 || info.velocity.y > 600)
                      setSheet(false);
                  }}
                >
                  {/* Grabber — the sheet's handle. */}
                  <div
                    className={`mx-auto mt-2.5 h-1 w-9 rounded-full ${
                      dark ? "bg-white/25" : "bg-black/15"
                    }`}
                  />

                  {/* The sheet's name + Done, one band. */}
                  <div className="flex h-12 items-center justify-between px-2.5">
                    <span
                      className={`text-[17px] font-medium tracking-[-0.01em] ${ink}`}
                    >
                      Settings
                    </span>
                    <button
                      type="button"
                      onClick={() => setSheet(false)}
                      className={`rounded-full px-2 py-1 text-[15px] font-medium tracking-[-0.01em] ${ink} ${press} active:opacity-50`}
                    >
                      Done
                    </button>
                  </div>

                  <div className="flex flex-col pb-2">
                    {settingsRows.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={r.onTap ?? onClose}
                        className={`flex h-12 items-center gap-4 rounded-full px-4 text-left ${press} ${
                          dark ? "active:bg-white/10" : "active:bg-black/[0.05]"
                        }`}
                      >
                        <span
                          className={
                            r.danger
                              ? dark
                                ? "text-[#F28B82]"
                                : "text-[#C5221F]"
                              : inkSecondary
                          }
                        >
                          {r.glyph}
                        </span>
                        <span
                          className={`flex-1 text-[16px] tracking-[-0.01em] ${
                            r.danger
                              ? dark
                                ? "text-[#F28B82]"
                                : "text-[#C5221F]"
                              : ink
                          }`}
                        >
                          {r.label}
                        </span>
                        {r.end}
                      </button>
                    ))}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
