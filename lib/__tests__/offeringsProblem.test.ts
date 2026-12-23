import test from "node:test";
import assert from "node:assert/strict";
import { describeOfferingsProblem, offeringsErrorForLog } from "../offeringsProblem";

test("only real network errors blame the connection", () => {
  for (const code of ["10", "35", 10]) {
    const p = describeOfferingsProblem({ code });
    assert.equal(p.isNetwork, true);
    assert.match(p.message, /Check your connection/);
  }
});

test("a store configuration error does not blame the connection", () => {
  const p = describeOfferingsProblem({ code: "23", message: "There is an issue with your configuration." });
  assert.equal(p.isNetwork, false);
  assert.doesNotMatch(p.message, /connection/);
  assert.equal(p.reference, "RC-23");
});

test("an empty offering and an unrecognised error are described too", () => {
  assert.equal(describeOfferingsProblem(null).reference, "no-plans");
  assert.equal(describeOfferingsProblem(new Error("boom")).reference, "unknown");
});

test("the log line keeps the underlying store message", () => {
  assert.equal(
    offeringsErrorForLog({ code: "23", message: "Configuration", underlyingErrorMessage: "None of the products" }),
    "code=23 | Configuration | None of the products"
  );
});
