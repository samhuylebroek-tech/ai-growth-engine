import { createFileRoute } from "@tanstack/react-router";
import { localHead } from "@/lib/page-head";
import { PageHeader } from "@/components/app/status";
import { BusinessOverview } from "@/components/bi/business-overview";
import { useI18n } from "@/lib/i18n";
import { Link } from "@tanstack/react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { performanceSearch, PERFORMANCE_VIEWS } from "@/lib/performance-workspace";
import { GrowthEconomics } from "@/components/econ/growth-economics";
import { PerformanceBoard } from "@/components/performance/performance-board";
import { RevenueAttribution } from "@/components/bi/revenue";
import { Costs } from "@/components/growth/costs";
import { Experiments } from "@/components/bi/experiments";
import { BusinessReports } from "@/components/reports/business-reports";

export const Route = createFileRoute("/_authenticated/app/business")({
  validateSearch: performanceSearch,
  head: () => localHead("business"),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  const { unit, view = "overview" } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <Tabs
      value={view}
      onValueChange={(next) => {
        const selected = PERFORMANCE_VIEWS.find((value) => value === next);
        if (selected) void navigate({ search: { view: selected } });
      }}
      className="space-y-5"
    >
      {unit ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <p className="text-sm text-muted-foreground">{t("bi.hub.unitScope")}</p>
          <Button asChild variant="outline" size="sm">
            <Link to="/app/business" search={{ view: "overview" }}>
              {t("bi.hub.allBusiness")}
            </Link>
          </Button>
        </div>
      ) : (
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
          {PERFORMANCE_VIEWS.map((value) => (
            <TabsTrigger key={value} value={value} className="min-h-10">
              {t(`bi.hub.${value}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      )}
      <TabsContent value="overview">
        <PageHeader title={t("bi.page.business.title")} description={t("bi.page.business.desc")} />
        <BusinessOverview key={unit ?? "all"} initialUnit={unit ?? null} />
      </TabsContent>
      <TabsContent value="economics">
        <GrowthEconomics />
      </TabsContent>
      <TabsContent value="metrics">
        <PerformanceBoard />
      </TabsContent>
      <TabsContent value="revenue">
        <PageHeader title={t("bi.page.revenue.title")} description={t("bi.page.revenue.desc")} />
        <RevenueAttribution />
      </TabsContent>
      <TabsContent value="costs">
        <Costs />
      </TabsContent>
      <TabsContent value="experiments">
        <PageHeader
          title={t("bi.page.experiments.title")}
          description={t("bi.page.experiments.desc")}
        />
        <Experiments />
      </TabsContent>
      <TabsContent value="reports">
        <PageHeader title={t("rep.title")} description={t("rep.desc")} />
        <BusinessReports />
      </TabsContent>
    </Tabs>
  );
}
