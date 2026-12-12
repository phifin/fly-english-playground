import {patternUnits} from './course-patterns.js';
import { a1Units } from "./course-bank-a1.js";
import { a2Units } from "./course-bank-a2.js";
import { b1Units } from "./course-bank-b1.js";
import { b2Units } from "./course-bank-b2.js";
import { c1Units } from "./course-bank-c1.js";
import { c2Units } from "./course-bank-c2.js";

export const courseUnits = [
  ...a1Units,
  ...a2Units,
  ...b1Units,
  ...b2Units,
  ...c1Units,
  ...c2Units,
  ...patternUnits
];
