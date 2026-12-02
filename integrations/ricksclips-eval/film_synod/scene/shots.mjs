// card baker shim: the plan lives in ../plan.py (python plan.py exports plan_states.json)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const P = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'plan_states.json'), 'utf8'));
export const STATES = P.STATES, CAST = P.CAST;
