import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Reveal } from "@/components/motion/reveal";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/** Shared shell for the auth recovery pages, matching the login/register look. */
export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="relative flex min-h-[75vh] items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-primary/15 blur-3xl pointer-events-none" />

      <Reveal className="relative w-full max-w-md">
        <Card className="relative w-full overflow-hidden border border-border/60 bg-card/80 backdrop-blur-xl shadow-2xl transition-all">
          <div className="h-1.5 w-full bg-gradient-to-r from-primary via-primary/70 to-primary/30" />

          <div className="px-8 pt-8 pb-6 text-center space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>

          <CardContent className="px-8 space-y-5">{children}</CardContent>

          {footer && (
            <CardFooter className="flex flex-col space-y-4 border-t border-border/40 bg-muted/20 px-8 py-5">
              {footer}
            </CardFooter>
          )}
        </Card>
      </Reveal>
    </div>
  );
}
