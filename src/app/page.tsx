import { CalculatorView } from "@/app/calculator-view";
import { Icons } from "@/components/icons";

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-40 flex h-16 w-full items-center border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex items-center justify-start gap-4">
          <div className="flex items-center gap-2">
            <Icons.logo className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold tracking-tight text-primary">
              FD Calci
            </span>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <CalculatorView />
      </main>
      <footer className="py-6 md:px-8 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            Built with
            <a
              href="https://nextjs.org"
              target="_blank"
              rel="noreferrer"
              className="font-medium underline underline-offset-4"
            >
              {" "}Next.js
            </a>
            ,{" "}
            <a
              href="https://firebase.google.com"
              target="_blank"
              rel="noreferrer"
              className="font-medium underline underline-offset-4"
            >
              Firebase
            </a>
            , and Genkit.
          </p>
        </div>
      </footer>
    </div>
  );
}
