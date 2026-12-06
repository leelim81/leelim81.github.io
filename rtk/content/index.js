// Registry of Chronicle scenarios shipped in this build.
import wei01 from './scenarios/wei_01_hulao.js';
import wei02 from './scenarios/wei_02_puyang.js';

export const SCENARIOS = { [wei01.id]: wei01, [wei02.id]: wei02 };
export const DEFAULT_SCENARIO = wei01;
