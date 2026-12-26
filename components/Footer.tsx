import { GitHubIcon, LinkedInIcon } from "@/components/icons";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";

const socials = [
  { label: "GitHub", href: site.links.github, Icon: GitHubIcon },
  { label: "LinkedIn", href: site.links.linkedin, Icon: LinkedInIcon },
] as const;

export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 py-10 sm:flex-row sm:justify-between">
        <div className="flex flex-col items-center gap-2 sm:items-start">
          <Logo />
          <p className="text-sm text-muted-foreground">{site.tagline}</p>
        </div>
        <div className="flex items-center gap-2">
          <p className="mr-2 text-sm text-muted-foreground">
            Built by <span className="text-foreground">{site.author}</span>
          </p>
          {socials.map(({ label, href, Icon }) => (
            <Button key={label} asChild variant="ghost" size="icon">
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
              >
                <Icon />
              </a>
            </Button>
          ))}
        </div>
      </div>
    </footer>
  );
}
