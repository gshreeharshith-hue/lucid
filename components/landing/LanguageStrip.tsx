import { Reveal } from "@/components/motion/Reveal";
import { languages } from "@/lib/languages";

export function LanguageStrip() {
  return (
    <section
      aria-labelledby="languages-title"
      className="border-y bg-card/40 px-6 py-16"
    >
      <Reveal className="mx-auto max-w-4xl text-center">
        <h2 id="languages-title" className="text-sm text-muted-foreground">
          Speaks the languages you do
        </h2>
        <ul className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-3 sm:gap-x-10">
          {languages.map((language) => (
            <li
              key={language.id}
              className="font-display text-2xl tracking-tight text-foreground/70 transition-colors hover:text-foreground sm:text-3xl"
            >
              {language.label}
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
