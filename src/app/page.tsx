import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/logo";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-8">
      <div className="flex flex-col items-center text-center max-w-2xl">
        <Logo className="w-24 h-24 mb-6 text-primary" />
        <h1 className="text-5xl font-bold tracking-tight text-foreground font-headline">
          Welcome to BhashaSetu
        </h1>
        <p className="mt-6 text-lg leading-8 text-muted-foreground max-w-lg">
          Bridging communication gaps for Deaf and hard-of-hearing individuals with real-time, simplified, multilingual captions. Your conversations, understood by everyone.
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Button asChild size="lg">
            <Link href="/login">
              Get Started <ArrowRight className="ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
