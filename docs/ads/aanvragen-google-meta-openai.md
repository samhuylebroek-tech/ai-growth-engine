# Advertenties: wat alleen de eigenaar kan aanvragen

Stand op 31 december 2026. Upnova kan campagnes echt aanmaken, live zetten, pauzeren en van budget wijzigen
(voorstel 0125). Hieronder staat wat er per platform nog van Upnova zelf nodig is voordat elke klant zijn account
met één klik kan koppelen.

## Google Ads

Wat ontbreekt: een ontwikkelaarstoken van Google op naam van Upnova. Zonder token toont de app bij Google Ads
"Wacht op goedkeuring van Google".

1. Maak een beheerdersaccount voor Google Ads op naam van Upnova (met info@upnova.be).
2. Vraag daarin, onder de API-instellingen, een ontwikkelaarstoken aan. Vraag standaardtoegang: de eerste toegang
   van Google is alleen bedoeld om te testen.
3. Tekst voor het aanvraagformulier (aan te passen):
   "Upnova (upnova.be) is een marketingplatform voor kleine en middelgrote bedrijven. Elke klant koppelt zijn eigen
   Google Ads-account via Google-aanmelding. Upnova maakt zoekcampagnes aan in gepauzeerde staat, op basis van
   gegevens die de klant zelf bevestigt. Een campagne gaat pas live nadat een beheerder van die klant de exacte
   campagne goedkeurt, en nooit boven een dagbudget dat de klant zelf instelt. Upnova leest daarnaast kosten,
   klikken en conversies voor de rapportage aan die klant. Upnova beheert geen accounts van derden zonder hun
   aanmelding en verkoopt geen gegevens door."
4. Geef het token door via Projectinstellingen → Secrets onder de naam `GOOGLE_ADS_DEVELOPER_TOKEN`.
5. In het bestaande Google-project van Upnova moet het bereik "Google Ads beheren" aan het toestemmingsscherm
   worden toegevoegd; Google kan daarvoor een extra controle van de app vragen.

## Meta (Facebook en Instagram)

Wat vandaag werkt: een klant plakt een toegangssleutel van een systeemgebruiker uit zijn eigen Meta-bedrijfsaccount,
samen met het nummer van zijn advertentieaccount en zijn pagina. Dat is veilig maar niet eenvoudig.

Wat ontbreekt voor koppelen met één klik: een Meta-app op naam van Upnova met bedrijfsverificatie en goedkeuring
voor advertentiebeheer.

1. Maak een Meta-bedrijfsportfolio voor Upnova en rond de bedrijfsverificatie af.
2. Maak een app van het type "Bedrijf" en vraag toegang aan tot advertentiebeheer en tot het lezen van pagina's.
3. Meta vraagt een schermopname van de werkende functie. Die kan gemaakt worden zodra jij je eigen account in de app
   hebt gekoppeld en een gepauzeerde testcampagne hebt aangemaakt.
4. Daarna bouw ik de aanmelding met één klik; de rest (aanmaken, goedkeuren, live zetten) is er al.

## ChatGPT Ads (OpenAI)

Wat vandaag werkt: een klant maakt in ChatGPT Ads Manager een API-sleutel en plakt die in Upnova.
Het is een bèta; OpenAI bepaalt in welke landen adverteren kan. Of België erbij is, is niet nagekeken.
Wie accounts van klanten wil beheren zonder dat zij zelf een sleutel maken, vraagt bij OpenAI partnertoegang aan.

## Gemini

In de Gemini-app zijn geen advertenties te koop. Google-zoekcampagnes kunnen wel in de AI-antwoorden van Google
verschijnen; dat loopt via Google Ads en vraagt niets extra.

## Wat nog niet gebouwd is

- Cijfers per dag (kosten, klikken, conversies) automatisch naar Resultaten halen.
- Beelden uploaden vanuit Upnova; nu geef je het adres van een afbeelding op.
- Meerdere advertenties of doelgroepen per campagne; nu is het één advertentie per campagne, gericht op één land.
- LinkedIn-, TikTok- en Microsoft-advertenties.

## Wat niet in de praktijk getest is

De koppelingen met Google Ads, Meta en ChatGPT Ads zijn getest met nagebootste antwoorden van de platformen en met
geweigerde sleutels, niet met een echt advertentieaccount. De eerste echte campagne maak je best gepauzeerd aan met
een dagbudget van enkele euro's en controleer je in het platform zelf voordat je ze live zet.
