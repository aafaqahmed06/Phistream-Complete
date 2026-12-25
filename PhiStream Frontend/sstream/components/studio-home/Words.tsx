import type { CSSProperties } from "react";

/** Text split into masked words that rise into place. */
export function Words({ text }: { text: string }) {
  return text.split(" ").map((word, i, words) => (
    <span key={i}>
      <span className="m" style={{ "--i": i } as CSSProperties}>
        <span>{word}</span>
      </span>
      {i < words.length - 1 ? " " : null}
    </span>
  ));
}

/** One word split into masked letters. Screen readers get the whole word. */
export function Letters({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {[...text].map((letter, i) => (
          <span key={i} className="m">
            <span>{letter}</span>
          </span>
        ))}
      </span>
    </>
  );
}
