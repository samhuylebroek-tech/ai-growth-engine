// Sentences that server functions return in English, in Dutch and French. The server keeps one English wording
// (it is also what gets stored with a run), and screens translate at display time, so a stored message shows in
// whatever language the person reads now. `src/test/server-messages.test.ts` fails when a server function gains
// a sentence that has no entry here, so customers never get an untranslated refusal.
import type { Locale } from "@/lib/i18n/messages";

const NO_RETRY_NL = "Het verbruik is geregistreerd; er is niet automatisch opnieuw geprobeerd.";
const NO_RETRY_FR =
  "L’utilisation est enregistrée ; aucune nouvelle tentative automatique n’a eu lieu.";
const RECOVER_NL = "Herstel eerst het bewaarde werk voordat je een nieuwe aanvraag doet.";
const RECOVER_FR = "Récupérez d’abord le travail enregistré avant une nouvelle demande.";
const NOT_SENT_NL = "Er is geen AI-aanvraag verstuurd.";
const NOT_SENT_FR = "Aucune demande d’IA n’a été envoyée.";

export const SERVER_MESSAGES: Record<string, readonly [nl: string, fr: string]> = {
  "This plan is not available.": [
    "Deze formule is niet beschikbaar.",
    "Cette formule n’est pas disponible.",
  ],
  "Only an administrator can change the registered website.": [
    "Alleen een beheerder kan de geregistreerde website wijzigen.",
    "Seul un administrateur peut modifier le site web enregistré.",
  ],
  "Only an administrator can choose or change the registered website.": [
    "Alleen een beheerder kan de website van het bedrijf kiezen of wijzigen.",
    "Seul un administrateur peut choisir ou modifier le site web de l’entreprise.",
  ],
  "The registered websites could not be read.": [
    "De geregistreerde websites konden niet worden gelezen.",
    "Les sites web enregistrés n’ont pas pu être lus.",
  ],
  "You need editor access to run an SEO check.": [
    "Je hebt bewerkrechten nodig om een SEO-controle te starten.",
    "Vous devez avoir des droits de modification pour lancer une vérification SEO.",
  ],
  "Only workspace administrators can connect data sources.": [
    "Alleen beheerders van dit bedrijf kunnen databronnen koppelen.",
    "Seuls les administrateurs de cette entreprise peuvent connecter des sources de données.",
  ],
  "No online subscription found for this organization.": [
    "Er is geen online abonnement gevonden voor deze organisatie.",
    "Aucun abonnement en ligne n’a été trouvé pour cette organisation.",
  ],
  "This organization already has a subscription. Use Manage subscription to change plans.": [
    "Deze organisatie heeft al een abonnement. Gebruik ‘Abonnement beheren’ om van formule te wisselen.",
    "Cette organisation a déjà un abonnement. Utilisez « Gérer l’abonnement » pour changer de formule.",
  ],
  "This action is already being carried out.": [
    "Deze actie wordt al uitgevoerd.",
    "Cette action est déjà en cours d’exécution.",
  ],
  "Action unavailable": ["Deze actie is niet beschikbaar.", "Cette action n’est pas disponible."],
  "This provider cannot execute actions": [
    "Deze koppeling kan geen acties uitvoeren.",
    "Cette connexion ne peut pas exécuter d’actions.",
  ],
  "This action has not been executed.": [
    "Deze actie is niet uitgevoerd.",
    "Cette action n’a pas été exécutée.",
  ],
  "Simulated: no data imported": [
    "Gesimuleerd: geen gegevens geïmporteerd",
    "Simulation : aucune donnée importée",
  ],
  "The analysis stopped, but closing its reservations failed. Check history before any new request.":
    [
      "De analyse is gestopt, maar de reserveringen konden niet worden afgesloten. Bekijk de geschiedenis voordat je een nieuwe aanvraag doet.",
      "L’analyse s’est arrêtée, mais la clôture de ses réservations a échoué. Consultez l’historique avant toute nouvelle demande.",
    ],
  "The website could not be reached.": [
    "De website was niet bereikbaar.",
    "Le site web n’a pas pu être atteint.",
  ],
  "Competitor not found.": ["Concurrent niet gevonden.", "Concurrent introuvable."],
  "This competitor is archived.": [
    "Deze concurrent is gearchiveerd.",
    "Ce concurrent est archivé.",
  ],
  "You need editor access to check a competitor.": [
    "Je hebt bewerkrechten nodig om een concurrent te controleren.",
    "Vous devez avoir des droits de modification pour vérifier un concurrent.",
  ],
  "Add the competitor's website first.": [
    "Voeg eerst de website van de concurrent toe.",
    "Ajoutez d’abord le site web du concurrent.",
  ],
  "The check finished but could not be saved.": [
    "De controle is afgerond, maar kon niet worden bewaard.",
    "La vérification est terminée, mais n’a pas pu être enregistrée.",
  ],
  "Page snapshot saved, but observations could not be saved.": [
    "De pagina’s zijn bewaard, maar de observaties niet.",
    "Les pages sont enregistrées, mais pas les observations.",
  ],
  "Price not found": ["De prijs is niet gevonden.", "Le prix est introuvable."],
  "AI accounting is not configured.": [
    "De AI-verrekening is niet ingesteld.",
    "La comptabilité de l’IA n’est pas configurée.",
  ],
  "Analysis unavailable in this workspace.": [
    "Deze analyse is niet beschikbaar voor dit bedrijf.",
    "Cette analyse n’est pas disponible pour cette entreprise.",
  ],
  "Campaign not found. No AI request was sent.": [
    `Campagne niet gevonden. ${NOT_SENT_NL}`,
    `Campagne introuvable. ${NOT_SENT_FR}`,
  ],
  "Choose a campaign.": ["Kies een campagne.", "Choisissez une campagne."],
  "Choose a different specialist for the second review.": [
    "Kies een andere specialist voor de tweede beoordeling.",
    "Choisissez un autre spécialiste pour la seconde évaluation.",
  ],
  "Choose each business once, including the one that records the request.": [
    "Kies elk bedrijf één keer, ook het bedrijf dat de aanvraag vastlegt.",
    "Choisissez chaque entreprise une seule fois, y compris celle qui enregistre la demande.",
  ],
  "Connected sources could not be read. No AI request was sent.": [
    `De gekoppelde bronnen konden niet worden gelezen. ${NOT_SENT_NL}`,
    `Les sources connectées n’ont pas pu être lues. ${NOT_SENT_FR}`,
  ],
  "Content not found.": ["Inhoud niet gevonden.", "Contenu introuvable."],
  "Could not allocate analysis steps.": [
    "De analysestappen konden niet worden voorbereid.",
    "Les étapes d’analyse n’ont pas pu être préparées.",
  ],
  "Could not check today's website analyses.": [
    "De websiteanalyses van vandaag konden niet worden gecontroleerd.",
    "Les analyses de site d’aujourd’hui n’ont pas pu être vérifiées.",
  ],
  "Could not inspect preserved output.": [
    "Het bewaarde resultaat kon niet worden bekeken.",
    "Le résultat conservé n’a pas pu être consulté.",
  ],
  "Could not link the AI request to this run.": [
    "De AI-aanvraag kon niet aan deze uitvoering worden gekoppeld.",
    "La demande d’IA n’a pas pu être liée à cette exécution.",
  ],
  "Could not prepare this month's AI credits.": [
    "De AI-credits van deze maand konden niet worden klaargezet.",
    "Les crédits d’IA de ce mois n’ont pas pu être préparés.",
  ],
  "Could not preserve specialist output. Check history before another request.": [
    "Het resultaat van de specialist kon niet worden bewaard. Controleer de historiek voor je een nieuwe aanvraag doet.",
    "Le résultat du spécialiste n’a pas pu être conservé. Vérifiez l’historique avant une nouvelle demande.",
  ],
  "Could not preserve synthesis. Check history before another request.": [
    "De samenvatting kon niet worden bewaard. Controleer de historiek voor je een nieuwe aanvraag doet.",
    "La synthèse n’a pas pu être conservée. Vérifiez l’historique avant une nouvelle demande.",
  ],
  "Could not read analysis usage.": [
    "Het verbruik van de analyse kon niet worden gelezen.",
    "L’utilisation de l’analyse n’a pas pu être lue.",
  ],
  "Could not read campaigns.": [
    "De campagnes konden niet worden gelezen.",
    "Les campagnes n’ont pas pu être lues.",
  ],
  "Could not read competitor observations.": [
    "De waarnemingen over concurrenten konden niet worden gelezen.",
    "Les observations sur les concurrents n’ont pas pu être lues.",
  ],
  "Could not read decisions. No AI request was sent.": [
    `De beslissingen konden niet worden gelezen. ${NOT_SENT_NL}`,
    `Les décisions n’ont pas pu être lues. ${NOT_SENT_FR}`,
  ],
  "Could not read initiatives.": [
    "De initiatieven konden niet worden gelezen.",
    "Les initiatives n’ont pas pu être lues.",
  ],
  "Could not read prerequisite decisions.": [
    "De beslissingen over voorafgaand werk konden niet worden gelezen.",
    "Les décisions sur les travaux préalables n’ont pas pu être lues.",
  ],
  "Could not read prerequisite results.": [
    "De resultaten van voorafgaand werk konden niet worden gelezen.",
    "Les résultats des travaux préalables n’ont pas pu être lus.",
  ],
  "Could not read preserved outputs.": [
    "De bewaarde resultaten konden niet worden gelezen.",
    "Les résultats conservés n’ont pas pu être lus.",
  ],
  "Could not read previous task work.": [
    "Het eerdere werk aan deze taak kon niet worden gelezen.",
    "Le travail précédent sur cette tâche n’a pas pu être lu.",
  ],
  "Could not read related tasks. No AI request was sent.": [
    `De gerelateerde taken konden niet worden gelezen. ${NOT_SENT_NL}`,
    `Les tâches liées n’ont pas pu être lues. ${NOT_SENT_FR}`,
  ],
  "Could not read review context.": [
    "De gegevens voor de beoordeling konden niet worden gelezen.",
    "Les données pour l’évaluation n’ont pas pu être lues.",
  ],
  "Could not read task dependencies. No AI request was sent.": [
    `De afhankelijkheden van de taak konden niet worden gelezen. ${NOT_SENT_NL}`,
    `Les dépendances de la tâche n’ont pas pu être lues. ${NOT_SENT_FR}`,
  ],
  "Could not read task prerequisites.": [
    "Het voorafgaande werk voor deze taak kon niet worden gelezen.",
    "Les travaux préalables de cette tâche n’ont pas pu être lus.",
  ],
  "Could not read the budget.": [
    "Het budget kon niet worden gelezen.",
    "Le budget n’a pas pu être lu.",
  ],
  "Could not read the business profile.": [
    "Het bedrijfsprofiel kon niet worden gelezen.",
    "Le profil de l’entreprise n’a pas pu être lu.",
  ],
  "Could not read the businesses.": [
    "De bedrijven konden niet worden gelezen.",
    "Les entreprises n’ont pas pu être lues.",
  ],
  "Could not read the file.": [
    "Het bestand kon niet worden gelezen.",
    "Le fichier n’a pas pu être lu.",
  ],
  "Could not read the growth opportunity.": [
    "De groeikans kon niet worden gelezen.",
    "L’opportunité de croissance n’a pas pu être lue.",
  ],
  "Could not read the linked campaign.": [
    "De gekoppelde campagne kon niet worden gelezen.",
    "La campagne liée n’a pas pu être lue.",
  ],
  "Could not read the linked goal.": [
    "Het gekoppelde doel kon niet worden gelezen.",
    "L’objectif lié n’a pas pu être lu.",
  ],
  "Could not read the linked initiative.": [
    "Het gekoppelde initiatief kon niet worden gelezen.",
    "L’initiative liée n’a pas pu être lue.",
  ],
  "Could not read the linked project.": [
    "Het gekoppelde project kon niet worden gelezen.",
    "Le projet lié n’a pas pu être lu.",
  ],
  "Could not read the organization.": [
    "De organisatie kon niet worden gelezen.",
    "L’organisation n’a pas pu être lue.",
  ],
  "Could not read the previous result decision.": [
    "De vorige beslissing over het resultaat kon niet worden gelezen.",
    "La décision précédente sur le résultat n’a pas pu être lue.",
  ],
  "Could not read the saved analysis.": [
    "De bewaarde analyse kon niet worden gelezen.",
    "L’analyse enregistrée n’a pas pu être lue.",
  ],
  "Could not read the saved answer.": [
    "Het bewaarde antwoord kon niet worden gelezen.",
    "La réponse enregistrée n’a pas pu être lue.",
  ],
  "Could not read the writing profile or campaign.": [
    "Het schrijfprofiel of de campagne kon niet worden gelezen.",
    "Le profil d’écriture ou la campagne n’a pas pu être lu.",
  ],
  "Could not read the writing profile.": [
    "Het schrijfprofiel kon niet worden gelezen.",
    "Le profil d’écriture n’a pas pu être lu.",
  ],
  "Could not reserve AI credits.": [
    "De AI-credits konden niet worden gereserveerd.",
    "Les crédits d’IA n’ont pas pu être réservés.",
  ],
  "Could not save extracted facts.": [
    "De gevonden gegevens konden niet worden bewaard.",
    "Les informations extraites n’ont pas pu être enregistrées.",
  ],
  "Could not save step history.": [
    "De historiek van de stappen kon niet worden bewaard.",
    "L’historique des étapes n’a pas pu être enregistré.",
  ],
  "Could not save the coordinated result. Check history before starting a new request.": [
    "Het gezamenlijke resultaat kon niet worden bewaard. Controleer de historiek voor je een nieuwe aanvraag start.",
    "Le résultat coordonné n’a pas pu être enregistré. Vérifiez l’historique avant de lancer une nouvelle demande.",
  ],
  "Could not start document reading.": [
    "Het lezen van het document kon niet starten.",
    "La lecture du document n’a pas pu démarrer.",
  ],
  "Could not start website analysis.": [
    "De websiteanalyse kon niet starten.",
    "L’analyse du site n’a pas pu démarrer.",
  ],
  "Goal not found.": ["Doel niet gevonden.", "Objectif introuvable."],
  "Missing analysis step.": ["Er ontbreekt een analysestap.", "Une étape d’analyse est manquante."],
  "Missing synthesis step.": [
    "De samenvattingsstap ontbreekt.",
    "L’étape de synthèse est manquante.",
  ],
  "Not enough AI credits left this period.": [
    "Er zijn deze periode niet genoeg AI-credits meer.",
    "Il ne reste pas assez de crédits d’IA pour cette période.",
  ],
  "Only a finished result can be reviewed.": [
    "Alleen een afgerond resultaat kan worden beoordeeld.",
    "Seul un résultat terminé peut être évalué.",
  ],
  "Only the organization owner can manage the subscription.": [
    "Alleen de eigenaar van de organisatie kan het abonnement beheren.",
    "Seul le propriétaire de l’organisation peut gérer l’abonnement.",
  ],
  "Paid output remains preserved, but final saving failed.": [
    "Het betaalde resultaat blijft bewaard, maar het definitief opslaan is mislukt.",
    "Le résultat payé reste conservé, mais l’enregistrement final a échoué.",
  ],
  "Paid outputs are retained, but the final analysis could not be saved.": [
    "De betaalde resultaten blijven bewaard, maar de eindanalyse kon niet worden opgeslagen.",
    "Les résultats payés sont conservés, mais l’analyse finale n’a pas pu être enregistrée.",
  ],
  "Re-planning proposal not found.": [
    "Voorstel voor herplanning niet gevonden.",
    "Proposition de replanification introuvable.",
  ],
  "Request unavailable in this workspace.": [
    "Deze aanvraag is niet beschikbaar voor dit bedrijf.",
    "Cette demande n’est pas disponible pour cette entreprise.",
  ],
  "Request unavailable.": [
    "Deze aanvraag is niet beschikbaar.",
    "Cette demande n’est pas disponible.",
  ],
  "Result not found.": ["Resultaat niet gevonden.", "Résultat introuvable."],
  "Saved analysis unavailable.": [
    "De bewaarde analyse is niet beschikbaar.",
    "L’analyse enregistrée n’est pas disponible.",
  ],
  "Saved conversation unavailable.": [
    "Het bewaarde gesprek is niet beschikbaar.",
    "La conversation enregistrée n’est pas disponible.",
  ],
  "Saved strategy unavailable.": [
    "De bewaarde strategie is niet beschikbaar.",
    "La stratégie enregistrée n’est pas disponible.",
  ],
  "Server verification is not configured.": [
    "De servercontrole is niet ingesteld.",
    "La vérification côté serveur n’est pas configurée.",
  ],
  "Task not found.": ["Taak niet gevonden.", "Tâche introuvable."],
  "The AI answer was preserved privately, but its credits could not be finalized.": [
    "Het AI-antwoord is privé bewaard, maar de credits konden niet definitief worden verrekend.",
    "La réponse de l’IA a été conservée en privé, mais ses crédits n’ont pas pu être finalisés.",
  ],
  "The AI call failed and its credit refund could not be completed.": [
    "De AI-aanvraag is mislukt en de credits konden niet worden teruggezet.",
    "La demande d’IA a échoué et le remboursement des crédits n’a pas pu être effectué.",
  ],
  "The analysis came back in an unexpected format. Usage is recorded; no automatic retry was made.":
    [
      `De analyse kwam terug in een onverwachte vorm. ${NO_RETRY_NL}`,
      `L’analyse est revenue dans un format inattendu. ${NO_RETRY_FR}`,
    ],
  "The analysis returned an invalid result. Usage is recorded; no automatic retry was made.": [
    `De analyse gaf een ongeldig resultaat. ${NO_RETRY_NL}`,
    `L’analyse a renvoyé un résultat non valide. ${NO_RETRY_FR}`,
  ],
  "The draft came back empty. Usage is recorded; no automatic retry was made.": [
    `Het concept kwam leeg terug. ${NO_RETRY_NL}`,
    `Le brouillon est revenu vide. ${NO_RETRY_FR}`,
  ],
  "The explanation came back in an unexpected format. Usage is recorded; no automatic retry was made.":
    [
      `De uitleg kwam terug in een onverwachte vorm. ${NO_RETRY_NL}`,
      `L’explication est revenue dans un format inattendu. ${NO_RETRY_FR}`,
    ],
  "The file content does not match its type.": [
    "De inhoud van het bestand past niet bij het bestandstype.",
    "Le contenu du fichier ne correspond pas à son type.",
  ],
  "The paid result is preserved; the run will be settled automatically.": [
    "Het betaalde resultaat is bewaard; de uitvoering wordt automatisch afgerond.",
    "Le résultat payé est conservé ; l’exécution sera réglée automatiquement.",
  ],
  "The result came back in an unexpected format. Usage is recorded; no automatic retry was made.": [
    `Het resultaat kwam terug in een onverwachte vorm. ${NO_RETRY_NL}`,
    `Le résultat est revenu dans un format inattendu. ${NO_RETRY_FR}`,
  ],
  "The review came back in an unexpected format. Usage is recorded; no automatic retry was made.": [
    `De beoordeling kwam terug in een onverwachte vorm. ${NO_RETRY_NL}`,
    `L’évaluation est revenue dans un format inattendu. ${NO_RETRY_FR}`,
  ],
  "The run's outcome could not be recorded; it will be settled automatically.": [
    "De uitkomst van de uitvoering kon niet worden vastgelegd; ze wordt automatisch afgerond.",
    "Le résultat de l’exécution n’a pas pu être enregistré ; elle sera réglée automatiquement.",
  ],
  "The saved result is unavailable.": [
    "Het bewaarde resultaat is niet beschikbaar.",
    "Le résultat enregistré n’est pas disponible.",
  ],
  "The stored file size does not match the document.": [
    "De grootte van het opgeslagen bestand komt niet overeen met het document.",
    "La taille du fichier stocké ne correspond pas au document.",
  ],
  "The strategy came back in an unexpected format. Usage is recorded; no automatic retry was made.":
    [
      `De strategie kwam terug in een onverwachte vorm. ${NO_RETRY_NL}`,
      `La stratégie est revenue dans un format inattendu. ${NO_RETRY_FR}`,
    ],
  "The website had too little readable text to analyze.": [
    "De website bevatte te weinig leesbare tekst om te analyseren.",
    "Le site contenait trop peu de texte lisible pour être analysé.",
  ],
  "The website has no accessible public text. You can enter your business details instead.": [
    "De website heeft geen toegankelijke publieke tekst. Je kunt je bedrijfsgegevens zelf invullen.",
    "Le site n’a pas de texte public accessible. Vous pouvez saisir vous-même les informations de votre entreprise.",
  ],
  "This feature is not included in your plan.": [
    "Dit onderdeel zit niet in je abonnement.",
    "Cette fonction n’est pas incluse dans votre abonnement.",
  ],
  "This organization has no active plan.": [
    "Deze organisatie heeft geen actief abonnement.",
    "Cette organisation n’a pas d’abonnement actif.",
  ],
  "This re-planning proposal has already been decided.": [
    "Over dit voorstel voor herplanning is al beslist.",
    "Cette proposition de replanification a déjà fait l’objet d’une décision.",
  ],
  "This request already exists. Recover saved work below; it will not be sent again.": [
    "Deze aanvraag bestaat al. Herstel het bewaarde werk hieronder; ze wordt niet opnieuw verstuurd.",
    "Cette demande existe déjà. Récupérez le travail enregistré ci-dessous ; elle ne sera pas renvoyée.",
  ],
  "This request already exists. Recover saved work on the organization page; it will not be sent again.":
    [
      "Deze aanvraag bestaat al. Herstel het bewaarde werk op de organisatiepagina; ze wordt niet opnieuw verstuurd.",
      "Cette demande existe déjà. Récupérez le travail enregistré sur la page de l’organisation ; elle ne sera pas renvoyée.",
    ],
  "This request already exists. Recover saved work; it will not be sent again.": [
    "Deze aanvraag bestaat al. Herstel het bewaarde werk; ze wordt niet opnieuw verstuurd.",
    "Cette demande existe déjà. Récupérez le travail enregistré ; elle ne sera pas renvoyée.",
  ],
  "This request is already running. Check coordinated history; it will not be sent again.": [
    "Deze aanvraag loopt al. Controleer de historiek van gezamenlijke analyses; ze wordt niet opnieuw verstuurd.",
    "Cette demande est déjà en cours. Vérifiez l’historique des analyses coordonnées ; elle ne sera pas renvoyée.",
  ],
  "This run belongs to another workspace.": [
    "Deze uitvoering hoort bij een ander bedrijf.",
    "Cette exécution appartient à une autre entreprise.",
  ],
  "Too many findings for one explanation. No AI request was sent.": [
    `Te veel bevindingen voor één uitleg. ${NOT_SENT_NL}`,
    `Trop de constats pour une seule explication. ${NOT_SENT_FR}`,
  ],
  "Version not found.": ["Versie niet gevonden.", "Version introuvable."],
  "Workspace not found.": ["Bedrijf niet gevonden.", "Entreprise introuvable."],
  "Write something before repurposing.": [
    "Schrijf eerst iets voordat je de tekst hergebruikt.",
    "Écrivez d’abord quelque chose avant de réutiliser le texte.",
  ],
  "Write something before requesting a review.": [
    "Schrijf eerst iets voordat je een beoordeling vraagt.",
    "Écrivez d’abord quelque chose avant de demander une évaluation.",
  ],
  "You don't have permission to do this.": [
    "Je hebt hiervoor geen toestemming.",
    "Vous n’avez pas l’autorisation de faire cela.",
  ],
  "You need access to every business in this analysis.": [
    "Je hebt toegang nodig tot elk bedrijf in deze analyse.",
    "Vous devez avoir accès à chaque entreprise de cette analyse.",
  ],
  "You need editor access to this business to analyze a website.": [
    "Je hebt bewerkersrechten voor dit bedrijf nodig om een website te analyseren.",
    "Vous devez être éditeur de cette entreprise pour analyser un site.",
  ],
  "You need editor access to this business to discover it from a website.": [
    "Je hebt bewerkersrechten voor dit bedrijf nodig om het vanaf een website te leren kennen.",
    "Vous devez être éditeur de cette entreprise pour la découvrir à partir d’un site.",
  ],
  "You need member access to every business in this analysis.": [
    "Je moet lid zijn van elk bedrijf in deze analyse.",
    "Vous devez être membre de chaque entreprise de cette analyse.",
  ],
  "You need member access to this workspace.": [
    "Je moet lid zijn van dit bedrijf.",
    "Vous devez être membre de cette entreprise.",
  ],
  "You need workspace member access.": [
    "Je moet lid zijn van dit bedrijf.",
    "Vous devez être membre de cette entreprise.",
  ],
  "Your paid analysis is preserved. Recover saved work before another request.": [
    `Je betaalde analyse is bewaard. ${RECOVER_NL}`,
    `Votre analyse payée est conservée. ${RECOVER_FR}`,
  ],
  "Your paid answer is preserved. Recover saved work before asking again.": [
    `Je betaalde antwoord is bewaard. ${RECOVER_NL}`,
    `Votre réponse payée est conservée. ${RECOVER_FR}`,
  ],
  "Your paid draft is preserved. Recover saved work before another request.": [
    `Je betaalde concept is bewaard. ${RECOVER_NL}`,
    `Votre brouillon payé est conservé. ${RECOVER_FR}`,
  ],
  "Your paid explanation is preserved. Recover saved work before another request.": [
    `Je betaalde uitleg is bewaard. ${RECOVER_NL}`,
    `Votre explication payée est conservée. ${RECOVER_FR}`,
  ],
  "Your paid result is preserved. Recover saved work before another request.": [
    `Je betaalde resultaat is bewaard. ${RECOVER_NL}`,
    `Votre résultat payé est conservé. ${RECOVER_FR}`,
  ],
  "Your paid review is preserved, but it could not be saved with the result.": [
    "Je betaalde beoordeling is bewaard, maar kon niet bij het resultaat worden opgeslagen.",
    "Votre évaluation payée est conservée, mais n’a pas pu être enregistrée avec le résultat.",
  ],
  "Your paid review is preserved. Recover saved work before another request.": [
    `Je betaalde beoordeling is bewaard. ${RECOVER_NL}`,
    `Votre évaluation payée est conservée. ${RECOVER_FR}`,
  ],
  "Your paid strategy is preserved. Recover saved work before another request.": [
    `Je betaalde strategie is bewaard. ${RECOVER_NL}`,
    `Votre stratégie payée est conservée. ${RECOVER_FR}`,
  ],
  "Your paid strategy is preserved. Recover saved work on the organization page; nothing will be sent again.":
    [
      "Je betaalde strategie is bewaard. Herstel het bewaarde werk op de organisatiepagina; er wordt niets opnieuw verstuurd.",
      "Votre stratégie payée est conservée. Récupérez le travail enregistré sur la page de l’organisation ; rien ne sera renvoyé.",
    ],
  "Your plan could not be checked. Nothing was used; try again.": [
    "Je abonnement kon niet worden gecontroleerd. Er is niets verbruikt; probeer opnieuw.",
    "Votre abonnement n’a pas pu être vérifié. Rien n’a été utilisé ; réessayez.",
  ],
  "Your trial has ended. Choose a plan to continue.": [
    "Je proefperiode is afgelopen. Kies een abonnement om verder te gaan.",
    "Votre essai est terminé. Choisissez un abonnement pour continuer.",
  ],
  "Interrupted; check saved receipts": [
    "Onderbroken; controleer de bewaarde resultaten",
    "Interrompu ; vérifiez les résultats enregistrés",
  ],
};

/** The sentence in the reader's language, or null when it is not a known server sentence (or the reader reads English). */
export function translateServerMessage(message: string, locale: Locale): string | null {
  if (locale === "en") return null;
  const entry = SERVER_MESSAGES[message.trim()];
  return entry ? entry[locale === "nl" ? 0 : 1] : null;
}
