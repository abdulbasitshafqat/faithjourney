import Link from "next/link";
import { featureGroups } from "@/lib/data/features";

export function FeatureGrid({ headingLevel: Heading = "h3" }: { headingLevel?: "h2" | "h3" }) {
    return (
        <div className="grid gap-x-10 gap-y-10 md:grid-cols-2">
            {featureGroups.map((group) => (
                <section key={group.title}>
                    <Heading className="mb-2 font-serif text-xl font-bold text-primary">{group.title}</Heading>
                    <ul className="divide-y divide-border">
                        {group.items.map(({ name, href, detail, icon: Icon }) => (
                            <li key={href}>
                                <Link href={href} className="flex min-h-16 items-center gap-4 rounded-lg px-2 py-3 transition-colors hover:bg-primary/5">
                                    <Icon aria-hidden className="h-6 w-6 shrink-0 text-primary" />
                                    <span><span className="block font-semibold text-foreground">{name}</span><span className="block text-sm text-muted-foreground">{detail}</span></span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}
