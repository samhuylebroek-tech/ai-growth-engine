// People must come back from Stripe to a page of this app, never to an address a caller picked.
// A free-form destination would let a paid customer be handed to a site we do not control.
export function sameOriginReturnUrl(value: string, siteOrigin: string): string {
  const target = new URL(value);
  const site = new URL(siteOrigin);
  if (target.origin !== site.origin)
    throw new Error("The return address must be a page of this app.");
  return target.toString();
}
