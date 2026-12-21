import { PageShell, PageTitle } from "@/components/common/PageShell";
import { FeatureGrid } from "@/components/home/FeatureGrid";

export default function ExplorePage() {
    return (
        <PageShell>
            <div className="mx-auto max-w-5xl"><PageTitle title="Explore">Everything Faith Journey can do.</PageTitle><FeatureGrid headingLevel="h2" /></div>
        </PageShell>
    );
}
