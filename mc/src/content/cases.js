// The worked cases. The first four are the ones the plan uses, in plan order.
// The rest are other kinds of case a panel might ask. Each of those is marked "extra".
import c1 from "./case1.js";
import c2 from "./case2.js";
import c3 from "./case3.js";
import c4 from "./case4.js";
import c5 from "./case5.js";
import c6 from "./case6.js";
import c7 from "./case7.js";
import c8 from "./case8.js";
import c9 from "./case9.js";
import c10 from "./case10.js";
import c11 from "./case11.js";
import c12 from "./case12.js";
import c13 from "./case13.js";
import c14 from "./case14.js";

export const CASES = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12, c13, c14];
export const caseById = (id) => CASES.find((c) => c.id === id);

// A count in words, for the headings that say how many cases there are.
const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen"];
export const countWord = (n) => WORDS[n] || String(n);
export const caseCountWord = () => countWord(CASES.length);
