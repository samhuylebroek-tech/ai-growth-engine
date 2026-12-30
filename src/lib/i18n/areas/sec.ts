import { defineArea } from "../define";

// Security hardening (proposal 0088): two-step verification, emergency stops, owner security overview. Keys start with "sec.".
export const sec = defineArea("sec", {
  en: {
    "sec.stop.byOrg":
      "AI work is stopped for the whole organization. An organization admin can lift this on the Organization page.",
    "sec.stop.byPlatform": "AI work is stopped for all businesses by the platform operator.",
    "sec.org.title": "Emergency stop for the organization",
    "sec.org.desc":
      "Stops new AI work, scheduled cycles and outside actions in every business of this organization at once. Work already accepted by an outside service cannot be called back. Business admins cannot lift this stop.",
    "sec.org.reason": "Reason for the stop (required)",
    "sec.org.stop": "Stop AI work everywhere",
    "sec.org.resume": "Lift organization stop",
    "sec.org.confirm": "Stop all AI work in every business of this organization?",
    "sec.org.active": "Stopped since {when} in {n} businesses: {reason}",
    "sec.org.platformActive":
      "The platform operator stopped AI work for everyone since {when}: {reason}",
    "sec.org.stopped": "AI work is stopped in every business.",
    "sec.org.resumed":
      "Organization stop lifted. Pauses set by individual businesses stay in place.",
    "sec.org.failed": "The stop could not be changed. Only organization admins can do this.",
    "sec.acc.title": "Two-step verification",
    "sec.acc.desc":
      "Protect your account with a code from an authenticator app (for example Google Authenticator, Microsoft Authenticator or 1Password). Once it is on, we ask for the code when you sign in and again only after 30 days.",
    "sec.acc.loadFailed": "Your sign-in methods could not be loaded.",
    "sec.acc.level2": "This session is confirmed with your authenticator app.",
    "sec.acc.level1":
      "Two-step verification is on. This session has not been confirmed with a code yet.",
    "sec.acc.noFactor": "Two-step verification is off.",
    "sec.acc.enabled": "Authenticator app, added {date}",
    "sec.acc.remove": "Remove",
    "sec.acc.confirmRemove":
      "Remove this authenticator app? Platform administration will be unavailable until you add one again.",
    "sec.acc.removed": "Authenticator app removed.",
    "sec.acc.needVerify":
      "Confirm this session with a code first (open the owner center or sign in again), then remove the app.",
    "sec.acc.setup": "Set up an authenticator app",
    "sec.acc.scan":
      "Scan this code with your authenticator app, or enter the key below by hand. Then type the 6-digit code it shows.",
    "sec.acc.qrAlt": "QR code for your authenticator app",
    "sec.acc.secret": "Key:",
    "sec.acc.code": "6-digit code",
    "sec.acc.verify": "Confirm",
    "sec.acc.cancel": "Cancel",
    "sec.acc.badCode":
      "That code is not correct. Check the time on your phone and try the current code.",
    "sec.acc.verified": "Two-step verification is on.",
    "sec.acc.failed": "That did not work. Please try again.",
    "sec.acc.sessionsTitle": "Other devices",
    "sec.acc.sessionsDesc":
      "Sign out everywhere except on this device, for example after losing a phone or laptop.",
    "sec.acc.signOutOthers": "Sign out other devices",
    "sec.acc.confirmOthers": "Sign out on all other devices?",
    "sec.acc.signedOutOthers": "Other devices are signed out.",
    "sec.mfa.title": "Confirm with your authenticator app",
    "sec.mfa.desc": "The control center asks for a code when you sign in and again after 30 days.",
    "sec.mfa.appDesc":
      "Enter the 6-digit code from your authenticator app. While you stay signed in, we ask again only after 30 days.",
    "sec.mfa.signOut": "Sign out",
    "sec.mfa.continue": "Continue",
    "sec.mfa.noFactor":
      "The control center needs two-step verification. Set it up here first, then continue.",
    "sec.mfa.goSetup": "Open settings",
    "sec.mfa.code": "6-digit code",
    "sec.mfa.verify": "Confirm",
    "sec.mfa.bad": "That code is not correct.",
    "sec.own.title": "Security",
    "sec.own.desc":
      "Checks that run when you open this page. They show signals from recorded data; they do not prove that an attack happened or did not happen.",
    "sec.own.notInstalled": "The security controls are not switched on in this database yet.",
    "sec.own.failed": "The security overview could not be loaded.",
    "sec.own.chain": "Audit log integrity",
    "sec.own.chainOk": "All {n} linked entries match their fingerprints.",
    "sec.own.chainBad": "Problem found: {kind} at entry {seq}.",
    "sec.own.problem.missing_entry": "an entry is missing",
    "sec.own.problem.broken_link": "a link is broken",
    "sec.own.problem.altered_entry": "an entry was changed",
    "sec.own.problem.missing_latest_entries": "the latest entries are missing",
    "sec.own.problem.head_mismatch": "the chain end does not match",
    "sec.own.unchained": "{n} older entries from before {date} are not linked.",
    "sec.own.head": "Latest entry {seq} · fingerprint {hash}…",
    "sec.own.chainNote":
      "Each entry carries a fingerprint of itself and the previous entry, so a changed or removed entry shows up here. Someone with full database access could rebuild the whole chain; note the latest fingerprint now and then to compare later.",
    "sec.own.events": "Refused access, last {n} days",
    "sec.own.kind.owner_access_denied": "Owner area without the owner role",
    "sec.own.kind.owner_mfa_required": "Owner area without two-step verification",
    "sec.own.kind.credit_price_denied": "Credit price change refused",
    "sec.own.kind.platform_stop_denied": "Platform stop refused",
    "sec.own.repeated": "Accounts with repeated refusals",
    "sec.own.repeatedRow": "Account {actor}…: {n} refusals, last {when}",
    "sec.own.noRepeated": "None.",
    "sec.own.spikes": "Unusual AI credit use (last 24 hours vs. own 7-day average)",
    "sec.own.spike": "Organization {org}…: {a} credits vs. {b} per day",
    "sec.own.noSpikes": "None.",
    "sec.own.signalsNote":
      "Failed sign-ins are handled by the sign-in service and are not listed here.",
    "sec.own.stopTitle": "Platform emergency stop",
    "sec.own.stopDesc":
      "Stops new AI work, scheduled cycles and outside actions for every organization. Work already accepted by an outside service cannot be called back. Organizations cannot lift this stop.",
    "sec.own.reason": "Reason for the stop (required)",
    "sec.own.reasonNeeded": "Give a reason for the stop.",
    "sec.own.stop": "Stop all AI work",
    "sec.own.resume": "Lift platform stop",
    "sec.own.confirmStop": "Stop AI work for every organization on the platform?",
    "sec.own.stopActive": "Stopped since {when}: {reason}",
    "sec.own.stopped": "AI work is stopped for every organization.",
    "sec.own.resumed":
      "Platform stop lifted. Stops set by organizations or businesses stay in place.",
    "sec.own.stopFailed": "The platform stop could not be changed.",
    "sec.doc.notIncluded": "Documents are not included in this organization's plan.",
  },
  nl: {
    "sec.stop.byOrg":
      "AI-werk is stilgelegd voor de hele organisatie. Een organisatiebeheerder kan dit opheffen op de pagina Organisatie.",
    "sec.stop.byPlatform": "AI-werk is door de platformbeheerder stilgelegd voor alle bedrijven.",
    "sec.org.title": "Noodstop voor de organisatie",
    "sec.org.desc":
      "Stopt nieuw AI-werk, geplande cycli en externe acties in alle bedrijven van deze organisatie tegelijk. Werk dat een externe dienst al heeft aangenomen, kan niet worden teruggeroepen. Bedrijfsbeheerders kunnen deze stop niet opheffen.",
    "sec.org.reason": "Reden voor de stop (verplicht)",
    "sec.org.stop": "AI-werk overal stoppen",
    "sec.org.resume": "Organisatiestop opheffen",
    "sec.org.confirm": "Al het AI-werk in alle bedrijven van deze organisatie stoppen?",
    "sec.org.active": "Gestopt sinds {when} in {n} bedrijven: {reason}",
    "sec.org.platformActive":
      "De platformbeheerder heeft AI-werk voor iedereen gestopt sinds {when}: {reason}",
    "sec.org.stopped": "AI-werk is in alle bedrijven gestopt.",
    "sec.org.resumed":
      "Organisatiestop opgeheven. Pauzes die afzonderlijke bedrijven zelf instelden, blijven gelden.",
    "sec.org.failed": "De stop kon niet worden gewijzigd. Alleen organisatiebeheerders kunnen dit.",
    "sec.acc.title": "Tweestapsverificatie",
    "sec.acc.desc":
      "Bescherm je account met een code uit een authenticator-app (bijvoorbeeld Google Authenticator, Microsoft Authenticator of 1Password). Staat het aan, dan vragen we de code bij het aanmelden en daarna pas na 30 dagen opnieuw.",
    "sec.acc.loadFailed": "Je aanmeldmethoden konden niet worden geladen.",
    "sec.acc.level2": "Deze sessie is bevestigd met je authenticator-app.",
    "sec.acc.level1":
      "Tweestapsverificatie staat aan. Deze sessie is nog niet met een code bevestigd.",
    "sec.acc.noFactor": "Tweestapsverificatie staat uit.",
    "sec.acc.enabled": "Authenticator-app, toegevoegd op {date}",
    "sec.acc.remove": "Verwijderen",
    "sec.acc.confirmRemove":
      "Deze authenticator-app verwijderen? Platformbeheer is dan niet beschikbaar tot je er weer een toevoegt.",
    "sec.acc.removed": "Authenticator-app verwijderd.",
    "sec.acc.needVerify":
      "Bevestig deze sessie eerst met een code (open het ownercentrum of meld je opnieuw aan) en verwijder de app daarna.",
    "sec.acc.setup": "Authenticator-app instellen",
    "sec.acc.scan":
      "Scan deze code met je authenticator-app of typ de sleutel hieronder over. Vul daarna de 6-cijferige code in die de app toont.",
    "sec.acc.qrAlt": "QR-code voor je authenticator-app",
    "sec.acc.secret": "Sleutel:",
    "sec.acc.code": "6-cijferige code",
    "sec.acc.verify": "Bevestigen",
    "sec.acc.cancel": "Annuleren",
    "sec.acc.badCode":
      "Die code klopt niet. Controleer de tijd op je telefoon en probeer de actuele code.",
    "sec.acc.verified": "Tweestapsverificatie staat aan.",
    "sec.acc.failed": "Dat is niet gelukt. Probeer het opnieuw.",
    "sec.acc.sessionsTitle": "Andere apparaten",
    "sec.acc.sessionsDesc":
      "Overal afmelden behalve op dit apparaat, bijvoorbeeld na verlies van een telefoon of laptop.",
    "sec.acc.signOutOthers": "Andere apparaten afmelden",
    "sec.acc.confirmOthers": "Op alle andere apparaten afmelden?",
    "sec.acc.signedOutOthers": "Andere apparaten zijn afgemeld.",
    "sec.mfa.title": "Bevestig met je authenticator-app",
    "sec.mfa.desc":
      "Het controlecentrum vraagt een code bij het aanmelden en daarna pas na 30 dagen opnieuw.",
    "sec.mfa.appDesc":
      "Vul de 6-cijferige code uit je authenticator-app in. Zolang je aangemeld blijft, vragen we ze pas na 30 dagen opnieuw.",
    "sec.mfa.signOut": "Afmelden",
    "sec.mfa.continue": "Verdergaan",
    "sec.mfa.noFactor":
      "Het controlecentrum vraagt tweestapsverificatie. Stel ze eerst hier in en ga dan verder.",
    "sec.mfa.goSetup": "Instellingen openen",
    "sec.mfa.code": "6-cijferige code",
    "sec.mfa.verify": "Bevestigen",
    "sec.mfa.bad": "Die code klopt niet.",
    "sec.own.title": "Beveiliging",
    "sec.own.desc":
      "Controles die lopen wanneer je deze pagina opent. Ze tonen signalen uit vastgelegde gegevens; ze bewijzen niet dat er wel of geen aanval was.",
    "sec.own.notInstalled": "De beveiligingscontroles staan in deze database nog niet aan.",
    "sec.own.failed": "Het beveiligingsoverzicht kon niet worden geladen.",
    "sec.own.chain": "Controleren of de wijzigingsgeschiedenis intact is",
    "sec.own.chainOk": "Alle {n} gekoppelde regels kloppen met hun vingerafdruk.",
    "sec.own.chainBad": "Probleem gevonden: {kind} bij regel {seq}.",
    "sec.own.problem.missing_entry": "er ontbreekt een regel",
    "sec.own.problem.broken_link": "een koppeling is verbroken",
    "sec.own.problem.altered_entry": "een regel is gewijzigd",
    "sec.own.problem.missing_latest_entries": "de laatste regels ontbreken",
    "sec.own.problem.head_mismatch": "het einde van de keten klopt niet",
    "sec.own.unchained": "{n} oudere regels van vóór {date} zijn niet gekoppeld.",
    "sec.own.head": "Laatste regel {seq} · vingerafdruk {hash}…",
    "sec.own.chainNote":
      "Elke regel draagt een vingerafdruk van zichzelf en de vorige regel, dus een gewijzigde of verwijderde regel valt hier op. Iemand met volledige databasetoegang zou de hele keten opnieuw kunnen opbouwen; noteer af en toe de laatste vingerafdruk om later te vergelijken.",
    "sec.own.events": "Geweigerde toegang, laatste {n} dagen",
    "sec.own.kind.owner_access_denied": "Ownergedeelte zonder ownerrol",
    "sec.own.kind.owner_mfa_required": "Ownergedeelte zonder tweestapsverificatie",
    "sec.own.kind.credit_price_denied": "Wijziging creditprijs geweigerd",
    "sec.own.kind.platform_stop_denied": "Platformstop geweigerd",
    "sec.own.repeated": "Accounts met herhaalde weigeringen",
    "sec.own.repeatedRow": "Account {actor}…: {n} weigeringen, laatst {when}",
    "sec.own.noRepeated": "Geen.",
    "sec.own.spikes": "Ongewoon AI-creditgebruik (laatste 24 uur t.o.v. eigen 7-daags gemiddelde)",
    "sec.own.spike": "Organisatie {org}…: {a} credits t.o.v. {b} per dag",
    "sec.own.noSpikes": "Geen.",
    "sec.own.signalsNote":
      "Mislukte aanmeldingen worden door de aanmelddienst afgehandeld en staan hier niet.",
    "sec.own.stopTitle": "Noodstop voor het platform",
    "sec.own.stopDesc":
      "Stopt nieuw AI-werk, geplande cycli en externe acties voor alle organisaties. Werk dat een externe dienst al heeft aangenomen, kan niet worden teruggeroepen. Organisaties kunnen deze stop niet opheffen.",
    "sec.own.reason": "Reden voor de stop (verplicht)",
    "sec.own.reasonNeeded": "Geef een reden voor de stop.",
    "sec.own.stop": "Al het AI-werk stoppen",
    "sec.own.resume": "Platformstop opheffen",
    "sec.own.confirmStop": "AI-werk stoppen voor alle organisaties op het platform?",
    "sec.own.stopActive": "Gestopt sinds {when}: {reason}",
    "sec.own.stopped": "AI-werk is voor alle organisaties gestopt.",
    "sec.own.resumed":
      "Platformstop opgeheven. Stops van organisaties of bedrijven blijven gelden.",
    "sec.own.stopFailed": "De platformstop kon niet worden gewijzigd.",
    "sec.doc.notIncluded": "Documenten zitten niet in het abonnement van deze organisatie.",
  },
  fr: {
    "sec.stop.byOrg":
      "Le travail IA est arrêté pour toute l’organisation. Un administrateur de l’organisation peut lever cet arrêt sur la page Organisation.",
    "sec.stop.byPlatform":
      "Le travail IA est arrêté pour toutes les entreprises par l’opérateur de la plateforme.",
    "sec.org.title": "Arrêt d’urgence de l’organisation",
    "sec.org.desc":
      "Arrête en une fois le nouveau travail IA, les cycles planifiés et les actions externes dans toutes les entreprises de l’organisation. Un travail déjà accepté par un service externe ne peut pas être rappelé. Les administrateurs d’entreprise ne peuvent pas lever cet arrêt.",
    "sec.org.reason": "Motif de l’arrêt (obligatoire)",
    "sec.org.stop": "Arrêter le travail IA partout",
    "sec.org.resume": "Lever l’arrêt de l’organisation",
    "sec.org.confirm":
      "Arrêter tout le travail IA dans toutes les entreprises de cette organisation ?",
    "sec.org.active": "Arrêté depuis {when} dans {n} entreprises : {reason}",
    "sec.org.platformActive":
      "L’opérateur de la plateforme a arrêté le travail IA pour tous depuis {when} : {reason}",
    "sec.org.stopped": "Le travail IA est arrêté dans toutes les entreprises.",
    "sec.org.resumed":
      "Arrêt de l’organisation levé. Les pauses définies par chaque entreprise restent en place.",
    "sec.org.failed":
      "L’arrêt n’a pas pu être modifié. Seuls les administrateurs de l’organisation peuvent le faire.",
    "sec.acc.title": "Validation en deux étapes",
    "sec.acc.desc":
      "Protégez votre compte avec un code d’une application d’authentification (par exemple Google Authenticator, Microsoft Authenticator ou 1Password). Une fois activée, nous demandons le code à la connexion, puis seulement après 30 jours.",
    "sec.acc.loadFailed": "Vos méthodes de connexion n’ont pas pu être chargées.",
    "sec.acc.level2": "Cette session est confirmée par votre application d’authentification.",
    "sec.acc.level1":
      "La validation en deux étapes est activée. Cette session n’a pas encore été confirmée par un code.",
    "sec.acc.noFactor": "La validation en deux étapes est désactivée.",
    "sec.acc.enabled": "Application d’authentification, ajoutée le {date}",
    "sec.acc.remove": "Supprimer",
    "sec.acc.confirmRemove":
      "Supprimer cette application d’authentification ? L’administration de la plateforme sera indisponible jusqu’à ce que vous en ajoutiez une autre.",
    "sec.acc.removed": "Application d’authentification supprimée.",
    "sec.acc.needVerify":
      "Confirmez d’abord cette session avec un code (ouvrez le centre du propriétaire ou reconnectez-vous), puis supprimez l’application.",
    "sec.acc.setup": "Configurer une application d’authentification",
    "sec.acc.scan":
      "Scannez ce code avec votre application d’authentification ou saisissez la clé ci-dessous. Entrez ensuite le code à 6 chiffres affiché.",
    "sec.acc.qrAlt": "Code QR pour votre application d’authentification",
    "sec.acc.secret": "Clé :",
    "sec.acc.code": "Code à 6 chiffres",
    "sec.acc.verify": "Confirmer",
    "sec.acc.cancel": "Annuler",
    "sec.acc.badCode":
      "Ce code n’est pas correct. Vérifiez l’heure de votre téléphone et essayez le code actuel.",
    "sec.acc.verified": "La validation en deux étapes est activée.",
    "sec.acc.failed": "Cela n’a pas fonctionné. Veuillez réessayer.",
    "sec.acc.sessionsTitle": "Autres appareils",
    "sec.acc.sessionsDesc":
      "Se déconnecter partout sauf sur cet appareil, par exemple après la perte d’un téléphone ou d’un ordinateur.",
    "sec.acc.signOutOthers": "Déconnecter les autres appareils",
    "sec.acc.confirmOthers": "Se déconnecter sur tous les autres appareils ?",
    "sec.acc.signedOutOthers": "Les autres appareils sont déconnectés.",
    "sec.mfa.title": "Confirmez avec votre application d’authentification",
    "sec.mfa.desc":
      "Le centre de contrôle demande un code à la connexion, puis seulement après 30 jours.",
    "sec.mfa.appDesc":
      "Saisissez le code à 6 chiffres de votre application d’authentification. Tant que vous restez connecté, nous ne le redemandons qu’après 30 jours.",
    "sec.mfa.signOut": "Se déconnecter",
    "sec.mfa.continue": "Continuer",
    "sec.mfa.noFactor":
      "Le centre de contrôle exige la validation en deux étapes. Configurez-la d’abord ici, puis continuez.",
    "sec.mfa.goSetup": "Ouvrir les paramètres",
    "sec.mfa.code": "Code à 6 chiffres",
    "sec.mfa.verify": "Confirmer",
    "sec.mfa.bad": "Ce code n’est pas correct.",
    "sec.own.title": "Sécurité",
    "sec.own.desc":
      "Contrôles exécutés à l’ouverture de cette page. Ils montrent des signaux issus des données enregistrées ; ils ne prouvent ni la présence ni l’absence d’une attaque.",
    "sec.own.notInstalled":
      "Les contrôles de sécurité ne sont pas encore activés dans cette base de données.",
    "sec.own.failed": "L’aperçu de sécurité n’a pas pu être chargé.",
    "sec.own.chain": "Intégrité du journal d’audit",
    "sec.own.chainOk": "Les {n} entrées liées correspondent toutes à leur empreinte.",
    "sec.own.chainBad": "Problème détecté : {kind} à l’entrée {seq}.",
    "sec.own.problem.missing_entry": "une entrée manque",
    "sec.own.problem.broken_link": "un lien est rompu",
    "sec.own.problem.altered_entry": "une entrée a été modifiée",
    "sec.own.problem.missing_latest_entries": "les dernières entrées manquent",
    "sec.own.problem.head_mismatch": "la fin de la chaîne ne correspond pas",
    "sec.own.unchained": "{n} entrées antérieures au {date} ne sont pas liées.",
    "sec.own.head": "Dernière entrée {seq} · empreinte {hash}…",
    "sec.own.chainNote":
      "Chaque entrée porte une empreinte d’elle-même et de l’entrée précédente : une entrée modifiée ou supprimée apparaît ici. Une personne disposant d’un accès complet à la base pourrait reconstruire toute la chaîne ; notez de temps en temps la dernière empreinte pour comparer plus tard.",
    "sec.own.events": "Accès refusés, {n} derniers jours",
    "sec.own.kind.owner_access_denied": "Espace propriétaire sans rôle de propriétaire",
    "sec.own.kind.owner_mfa_required": "Espace propriétaire sans validation en deux étapes",
    "sec.own.kind.credit_price_denied": "Modification du prix des crédits refusée",
    "sec.own.kind.platform_stop_denied": "Arrêt de la plateforme refusé",
    "sec.own.repeated": "Comptes avec refus répétés",
    "sec.own.repeatedRow": "Compte {actor}… : {n} refus, dernier le {when}",
    "sec.own.noRepeated": "Aucun.",
    "sec.own.spikes":
      "Consommation inhabituelle de crédits IA (24 dernières heures vs moyenne propre sur 7 jours)",
    "sec.own.spike": "Organisation {org}… : {a} crédits vs {b} par jour",
    "sec.own.noSpikes": "Aucune.",
    "sec.own.signalsNote":
      "Les échecs de connexion sont gérés par le service de connexion et ne figurent pas ici.",
    "sec.own.stopTitle": "Arrêt d’urgence de la plateforme",
    "sec.own.stopDesc":
      "Arrête le nouveau travail IA, les cycles planifiés et les actions externes pour toutes les organisations. Un travail déjà accepté par un service externe ne peut pas être rappelé. Les organisations ne peuvent pas lever cet arrêt.",
    "sec.own.reason": "Motif de l’arrêt (obligatoire)",
    "sec.own.reasonNeeded": "Indiquez un motif pour l’arrêt.",
    "sec.own.stop": "Arrêter tout le travail IA",
    "sec.own.resume": "Lever l’arrêt de la plateforme",
    "sec.own.confirmStop": "Arrêter le travail IA pour toutes les organisations de la plateforme ?",
    "sec.own.stopActive": "Arrêté depuis {when} : {reason}",
    "sec.own.stopped": "Le travail IA est arrêté pour toutes les organisations.",
    "sec.own.resumed":
      "Arrêt de la plateforme levé. Les arrêts définis par les organisations ou les entreprises restent en place.",
    "sec.own.stopFailed": "L’arrêt de la plateforme n’a pas pu être modifié.",
    "sec.doc.notIncluded":
      "Les documents ne sont pas inclus dans l’abonnement de cette organisation.",
  },
});
