import { Logo } from "@/components/studio-home/Logo";

/** The Phi logo at text size, for the control room. Set the size with a text-* class. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-block align-middle [&_.star]:fill-gold [&_svg]:h-[1.7em] [&_svg]:w-auto ${className}`}>
      <Logo />
      <span className="sr-only">Phistream</span>
    </span>
  );
}

/**
 * The dot that says something is live. Purely decorative: the text beside it
 * always carries the meaning. It inherits `currentColor`.
 */
export function LiveDot({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`relative inline-flex h-2 w-2 shrink-0 ${className}`}>
      <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-60" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
    </span>
  );
}
