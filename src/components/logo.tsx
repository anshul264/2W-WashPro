import { Droplet, Sparkles } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-2" aria-label="2W WashPro">
      <div className="relative flex-shrink-0">
        <Droplet className="h-8 w-8 text-primary" />
        <Sparkles className="h-4 w-4 text-accent absolute -top-1 -right-1" />
      </div>
      <span className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
        2W WashPro
      </span>
    </div>
  );
}
