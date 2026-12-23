/**
 * Why the paywall has no plans to show.
 *
 * "Check your connection" used to be the only explanation, including when the
 * phone was online and the store had simply returned no products (a lapsed
 * agreement, an app off sale, an unapproved subscription). That sends the user
 * to fix something that is not broken and hides the real cause from us.
 */

export type OfferingsProblem = {
  /** True when retrying after fixing the connection is the right advice. */
  isNetwork: boolean;
  message: string;
  /** Short reference to show under the message and to quote in support mail. */
  reference: string;
};

// PURCHASES_ERROR_CODE values from react-native-purchases. Kept as literals so
// this module stays free of native imports and can be unit-tested in Node.
const NETWORK_ERROR = "10";
const OFFLINE_CONNECTION_ERROR = "35";

const NETWORK_MESSAGE = "Couldn't load pricing. Check your connection and try again.";
const STORE_MESSAGE =
  "Couldn't load pricing. The App Store isn't returning our plans right now. Please try again later.";

export function describeOfferingsProblem(error: unknown): OfferingsProblem {
  if (error == null) {
    // The request succeeded but no package came back with a product.
    return { isNetwork: false, message: STORE_MESSAGE, reference: "no-plans" };
  }
  const rawCode = (error as { code?: unknown }).code;
  const code = rawCode == null || rawCode === "" ? null : String(rawCode);
  const isNetwork = code === NETWORK_ERROR || code === OFFLINE_CONNECTION_ERROR;
  return {
    isNetwork,
    message: isNetwork ? NETWORK_MESSAGE : STORE_MESSAGE,
    reference: code ? `RC-${code}` : "unknown",
  };
}

/** One line with everything the SDK said, for the device log. */
export function offeringsErrorForLog(error: unknown): string {
  if (error == null) return "offering returned no usable packages";
  const e = error as { code?: unknown; message?: unknown; underlyingErrorMessage?: unknown };
  return [e.code != null ? `code=${String(e.code)}` : null, e.message, e.underlyingErrorMessage]
    .filter(Boolean)
    .map(String)
    .join(" | ");
}
