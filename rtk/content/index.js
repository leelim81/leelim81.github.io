// Registry of Chronicle scenarios shipped in this build.
import wei01 from './scenarios/wei_01_hulao.js';
import wei02 from './scenarios/wei_02_puyang.js';
import wei03 from './scenarios/wei_03_wancheng.js';
import wei04 from './scenarios/wei_04_xiapi.js';
import wei05 from './scenarios/wei_05_guandu.js';
import wei06 from './scenarios/wei_06_chibi.js';
import wei07 from './scenarios/wei_07_tongguan.js';
import wei08 from './scenarios/wei_08_fancheng.js';

export const SCENARIOS = { [wei01.id]: wei01, [wei02.id]: wei02, [wei03.id]: wei03, [wei04.id]: wei04, [wei05.id]: wei05, [wei06.id]: wei06, [wei07.id]: wei07, [wei08.id]: wei08 };
export const DEFAULT_SCENARIO = wei01;
