import type { Locale } from "@/lib/i18n/messages";

/** Readable names for the permanent change history; the stored action key itself never changes. */
const ACTIONS: Record<string, readonly [en: string, nl: string, fr: string]> = {
  "ai.outcome.accepted_as_used": [
    "Uncertain AI result closed as used",
    "Onzeker AI-resultaat afgesloten als verbruikt",
    "Résultat IA incertain clôturé comme utilisé",
  ],
  "analysis.coordination.completed": [
    "Combined analysis completed",
    "Gecombineerde analyse afgerond",
    "Analyse combinée terminée",
  ],
  "analysis.coordination.failed": [
    "Combined analysis failed",
    "Gecombineerde analyse mislukt",
    "Analyse combinée échouée",
  ],
  "analysis.coordination.recovered": [
    "Combined analysis recovered",
    "Gecombineerde analyse hersteld",
    "Analyse combinée récupérée",
  ],
  "analysis.coordination.started": [
    "Combined analysis started",
    "Gecombineerde analyse gestart",
    "Analyse combinée lancée",
  ],
  "analysis.single.completed": ["Analysis completed", "Analyse afgerond", "Analyse terminée"],
  "approval.approved": [
    "Recommendation approved",
    "Aanbeveling goedgekeurd",
    "Recommandation approuvée",
  ],
  "approval.rejected": [
    "Recommendation rejected",
    "Aanbeveling afgewezen",
    "Recommandation refusée",
  ],
  "budget.allocation_changed": [
    "Budget allocation changed",
    "Budgetverdeling gewijzigd",
    "Répartition du budget modifiée",
  ],
  "budget.allocation_refused": [
    "Budget allocation refused",
    "Budgetverdeling geweigerd",
    "Répartition du budget refusée",
  ],
  "budget.change_decided": [
    "Budget change decided",
    "Budgetwijziging beslist",
    "Changement de budget décidé",
  ],
  "budget.change_rejected": [
    "Budget change rejected",
    "Budgetwijziging afgewezen",
    "Changement de budget refusé",
  ],
  "budget.change_requested": [
    "Budget change requested",
    "Budgetwijziging aangevraagd",
    "Changement de budget demandé",
  ],
  "budget.moved": ["Budget moved", "Budget verplaatst", "Budget déplacé"],
  "business.cost_model_set": ["Cost model set", "Kostenmodel ingesteld", "Modèle de coûts défini"],
  "business.cost_recorded": ["Cost recorded", "Kost geregistreerd", "Coût enregistré"],
  "business.currency_changed": ["Currency changed", "Munteenheid gewijzigd", "Devise modifiée"],
  "business_answer.added": [
    "Business answer added",
    "Bedrijfsantwoord toegevoegd",
    "Réponse d’entreprise ajoutée",
  ],
  "business_answer.changed": [
    "Business answer changed",
    "Bedrijfsantwoord gewijzigd",
    "Réponse d’entreprise modifiée",
  ],
  "business_answer.cleared": [
    "Business answer cleared",
    "Bedrijfsantwoord gewist",
    "Réponse d’entreprise effacée",
  ],
  "business_profile.confirmed": [
    "Business knowledge confirmed",
    "Bedrijfskennis bevestigd",
    "Connaissances d’entreprise confirmées",
  ],
  "business_unit.created": ["Business created", "Bedrijf aangemaakt", "Entreprise créée"],
  "billing.subscription_synced": [
    "Plan updated by payment",
    "Abonnement bijgewerkt door betaling",
    "Abonnement mis à jour par paiement",
  ],
  "campaign.spend_blocked": [
    "Campaign spend blocked",
    "Campagne-uitgave geblokkeerd",
    "Dépense de campagne bloquée",
  ],
  "campaign.spend_recorded": [
    "Campaign spend recorded",
    "Campagne-uitgave geregistreerd",
    "Dépense de campagne enregistrée",
  ],
  "campaign.status_changed": [
    "Campaign status changed",
    "Campagnestatus gewijzigd",
    "Statut de campagne modifié",
  ],
  "credits.adjusted": ["Credits adjusted", "Credits aangepast", "Crédits ajustés"],
  "credits.monthly_granted": [
    "Monthly credits granted",
    "Maandelijkse credits toegekend",
    "Crédits mensuels accordés",
  ],
  "execution.cycle.finished": [
    "Work cycle finished",
    "Werkcyclus afgerond",
    "Cycle de travail terminé",
  ],
  "execution.cycle.planned": [
    "Work cycle planned",
    "Werkcyclus gepland",
    "Cycle de travail planifié",
  ],
  "execution.governance.updated": [
    "AI work rules updated",
    "Regels voor AI-werk bijgewerkt",
    "Règles du travail IA mises à jour",
  ],
  "execution.org_resumed": [
    "AI work resumed for the organization",
    "AI-werk hervat voor de organisatie",
    "Travail IA repris pour l’organisation",
  ],
  "execution.org_stopped": [
    "AI work stopped for the organization",
    "AI-werk gestopt voor de organisatie",
    "Travail IA arrêté pour l’organisation",
  ],
  "execution.paused": ["AI work paused", "AI-werk gepauzeerd", "Travail IA mis en pause"],
  "execution.resumed": ["AI work resumed", "AI-werk hervat", "Travail IA repris"],
  "execution.settings.updated": [
    "AI work settings updated",
    "Instellingen voor AI-werk bijgewerkt",
    "Paramètres du travail IA mis à jour",
  ],
  "facts.conflict_resolved": [
    "Conflicting facts resolved",
    "Tegenstrijdige feiten opgelost",
    "Faits contradictoires résolus",
  ],
  "finance.exchange_rate_recorded": [
    "Exchange rate recorded",
    "Wisselkoers geregistreerd",
    "Taux de change enregistré",
  ],
  "finance.official_rates_imported": [
    "Official exchange rates imported",
    "Officiële wisselkoersen geïmporteerd",
    "Taux de change officiels importés",
  ],
  "member.invited": ["Team member invited", "Teamlid uitgenodigd", "Membre invité"],
  "member.joined": ["Team member joined", "Teamlid toegetreden", "Membre arrivé"],
  "member.removed": ["Team member removed", "Teamlid verwijderd", "Membre retiré"],
  "member.role_changed": ["Team role changed", "Teamrol gewijzigd", "Rôle modifié"],
  "monitoring.check_recorded": [
    "Check recorded",
    "Controle geregistreerd",
    "Vérification enregistrée",
  ],
  "monitoring.frequency_set": [
    "Check frequency set",
    "Controlefrequentie ingesteld",
    "Fréquence de vérification définie",
  ],
  "org.allocation.proposed": [
    "Organization allocation proposed",
    "Organisatieverdeling voorgesteld",
    "Répartition d’organisation proposée",
  ],
  "org.commitment.approved": [
    "Organization commitment approved",
    "Organisatieafspraak goedgekeurd",
    "Engagement d’organisation approuvé",
  ],
  "org.commitment.declined": [
    "Organization commitment declined",
    "Organisatieafspraak afgewezen",
    "Engagement d’organisation refusé",
  ],
  "org.initiative.proposed": [
    "Organization initiative proposed",
    "Organisatie-initiatief voorgesteld",
    "Initiative d’organisation proposée",
  ],
  "org.opportunity.recorded": [
    "Organization opportunity recorded",
    "Organisatiekans vastgelegd",
    "Opportunité d’organisation enregistrée",
  ],
  "org.strategy.drafted": [
    "Organization strategy drafted",
    "Organisatiestrategie opgesteld",
    "Stratégie d’organisation rédigée",
  ],
  "organization.created": ["Organization created", "Organisatie aangemaakt", "Organisation créée"],
  "organization.renamed": ["Organization renamed", "Organisatie hernoemd", "Organisation renommée"],
  "platform.credit_price_set": [
    "Credit price set",
    "Creditprijs ingesteld",
    "Prix du crédit défini",
  ],
  "policy.changed": ["AI rule changed", "AI-regel gewijzigd", "Règle IA modifiée"],
  "recommendation.learning_recorded": [
    "Lesson recorded",
    "Les vastgelegd",
    "Enseignement enregistré",
  ],
  "specialist.allocation_changed": [
    "Specialist allocation changed",
    "Verdeling van specialisten gewijzigd",
    "Répartition des spécialistes modifiée",
  ],
  "subscription.plan_changed": ["Plan changed", "Abonnement gewijzigd", "Abonnement modifié"],
  "task.replan_analyzed": [
    "Re-planning analysed",
    "Herplanning geanalyseerd",
    "Replanification analysée",
  ],
  "task.replan_proposed": [
    "Re-planning proposed",
    "Herplanning voorgesteld",
    "Replanification proposée",
  ],
  "workspace.access_changed": [
    "Business access changed",
    "Toegang tot bedrijf gewijzigd",
    "Accès à l’entreprise modifié",
  ],
  "workspace.created": ["Business created", "Bedrijf aangemaakt", "Entreprise créée"],
};

export function auditActionText(action: string, locale: Locale): string {
  const known = ACTIONS[action];
  if (known) return known[locale === "nl" ? 1 : locale === "fr" ? 2 : 0];
  const words = action.replace(/[._]+/g, " ").trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : action;
}
