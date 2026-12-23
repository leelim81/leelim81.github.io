// Registry of Chronicle scenarios shipped in this build.
import wei01 from './scenarios/wei_01_hulao.js';
import wei02 from './scenarios/wei_02_puyang.js';
import wei03 from './scenarios/wei_03_wancheng.js';
import wei04 from './scenarios/wei_04_xiapi.js';
import wei05 from './scenarios/wei_05_guandu.js';
import wei06 from './scenarios/wei_06_chibi.js';
import wei07 from './scenarios/wei_07_tongguan.js';
import wei08 from './scenarios/wei_08_xiaoyao.js';
import wei09 from './scenarios/wei_08_fancheng.js';
import wu01 from './scenarios/wu_01_sishui.js';
import wu02 from './scenarios/wu_02_xiangyang.js';
import wu03 from './scenarios/wu_03_jiangdong.js';
import wu04 from './scenarios/wu_04_jiangxia.js';
import wu05 from './scenarios/wu_05_chibi.js';
import wu06 from './scenarios/wu_06_hefei.js';
import wu07 from './scenarios/wu_07_jingzhou.js';
import wu08 from './scenarios/wu_08_yiling.js';
import shu01 from './scenarios/shu_01_taoyuan.js';
import shu02 from './scenarios/shu_02_xuzhou.js';
import shu04 from './scenarios/shu_04_changban.js';
import shu03 from './scenarios/shu_03_longzhong.js';
import shu05 from './scenarios/shu_05_luofeng.js';
import shu06 from './scenarios/shu_06_dingjun.js';
import shu07 from './scenarios/shu_07_baidi.js';
import shu08 from './scenarios/shu_08_wuzhang.js';

export const SCENARIOS = { [wei01.id]: wei01, [wei02.id]: wei02, [wei03.id]: wei03, [wei04.id]: wei04, [wei05.id]: wei05, [wei06.id]: wei06, [wei07.id]: wei07, [wei08.id]: wei08, [wei09.id]: wei09,
  [wu01.id]: wu01, [wu02.id]: wu02, [wu03.id]: wu03, [wu04.id]: wu04, [wu05.id]: wu05, [wu06.id]: wu06, [wu07.id]: wu07, [wu08.id]: wu08,
  [shu01.id]: shu01, [shu05.id]: shu05, [shu06.id]: shu06, [shu07.id]: shu07, [shu02.id]: shu02, [shu04.id]: shu04, [shu03.id]: shu03, [shu08.id]: shu08 };
export const DEFAULT_SCENARIO = wei01;
