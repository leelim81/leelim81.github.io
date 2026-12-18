// Values that dev/build.mjs puts in when it bundles the app. A page loaded from src without a build gets the defaults.
/* global __FILES__ */
export const FILES = typeof __FILES__ === "object" ? __FILES__ : { pdf: "cheatsheet.pdf" };
