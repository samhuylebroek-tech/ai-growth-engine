import {
  CONSENT_SIGNALS,
  CONSENT_MAX_AGE_MS,
  CONSENT_HEAD_REGIONS,
  decodeConsentAnswer,
} from "@/lib/consent-rules";

// First head script; generated from the same rules as the interactive banner.
export const CONSENT_DEFAULTS = `window.consentAskEverywhere = false;
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
window.gtag = gtag;
(function () {
  var signals = ${JSON.stringify(CONSENT_SIGNALS)};
  var maxAges = ${JSON.stringify(CONSENT_MAX_AGE_MS)};
  var regions = ${JSON.stringify(CONSENT_HEAD_REGIONS)};
  var defaultChoice = window.consentAskEverywhere === true ? "denied" : "granted";
  var defaults = {};
  var regional = { wait_for_update: 500, region: regions };
  for (var purpose in signals) {
    signals[purpose].forEach(function (signal) {
      defaults[signal] = defaultChoice;
      regional[signal] = "denied";
    });
  }
  gtag("consent", "default", defaults);
  gtag("consent", "default", regional);
  var decode = ${decodeConsentAnswer.toString()};
  for (var purpose in signals) {
    var choice = null;
    try {
      var answer = decode(localStorage.getItem("cookie_consent_" + purpose), Date.now(), maxAges);
      if (answer && !(answer.stale && answer.choice === "granted")) choice = answer.choice;
    } catch (e) {}
    if (navigator.globalPrivacyControl === true) choice = "denied";
    if (!choice) continue;
    var update = {};
    signals[purpose].forEach(function (signal) { update[signal] = choice; });
    gtag("consent", "update", update);
  }
})();`;
