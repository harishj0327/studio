import type { LucideIcon } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type FeatureCardProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
};

export function FeatureCard({
  title,
  description,
  icon: Icon,
  children,
  className,
  contentClassName
}: FeatureCardProps) {
  return (
    <Card className={cn("w-full h-full flex flex-col", className)}>
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Icon className="w-6 h-6 text-primary" />
          </div>
          <div>
            <CardTitle className="font-headline">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className={cn("flex-1 flex flex-col", contentClassName)}>
        {children}
      </CardContent>
    </Card>
  );
}
