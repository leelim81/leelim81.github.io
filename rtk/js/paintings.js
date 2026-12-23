// Shared by cards, battle cut-ins, Annals and the dialogue stage. One decode per atlas.
// Coordinates exclude neighbouring plumes and the soft fringe along the row boundaries.
export const paintings = new Map();
function register(no, bounds, ids) {
  const n = bounds.length;
  ids.trim().split(/\s+/).forEach((name, i) => {
    const [y, bottom] = bounds[Math.floor(i / n)];
    const step = 1254 / n, x = Math.round((i % n) * step);
    paintings.set(name.replace('*',''), {
      no, gazeLeft: name.endsWith('*'),
      rect: [x + 5, y, Math.floor(step) - 10, bottom - y]
    });
  });
}
register(7, [[4,307],[319,618],[634,933],[946,1246]], `
  caopi simayi zhenji yueying
  weiyan guanping huangzhong xingcai
  fazheng sunce xiaoqiao sunshangxiang
  luxun daqiao huaxiong zhangjiao`);
register(8, [[2,304],[316,617],[632,930],[947,1244]], `
  zhoucang peiyuanshao zhangmancheng zhangbao
  guanhai zhangliang liaohua bocai
  menghuo zhurong duosi dailaidongzhu
  mengyou dongtuna ahuinan mulu`);
register(9, [[2,303],[316,616],[631,931],[944,1243]], `
  wutugu jinhuansanjie mateng pangde
  hansui machao huangzu gongsunzan
  gongsunxu tiankai yangang yuanshu
  zhangxun leibo chenlan zhanglu`);
register(10, [[2,308],[317,622],[631,935],[944,1249]], `
  yanpu zhangwei kongrong zongbao
  wuanguo shixie shihui hanxuan*
  yangling jinxuan liudu xingdaorong
  xushu jiangwei taishici madai`);
register(11, [[2,308],[318,622],[630,934],[944,1248]], `
  zuoci caiwenji lianshi wangyi
  chengyi liangxing yanxing yangqiu
  niujin lvchang mifang fushiren
  louzibo dingfei yangfu jiangji`);
register(12, [[3,613],[631,1241]], 'caozhi chenghe huatuo jianggan*');
paintings.set('xuhuang', { no: 'xuhuang', gazeLeft: false, rect: [0, 0, 768, 768] });

const sheets = new Map();
export function loadPainting(file) {
  if (!sheets.has(file)) {
    const img = new Image();
    img.src = new URL('../assets/art/dialogue/' + file + '.webp', import.meta.url).href;
    sheets.set(file, img.decode().then(() => img).catch(() => {
      sheets.delete(file);
      return null;
    }));
  }
  return sheets.get(file);
}

// The first six sheets include story expressions. * denotes a leftward gaze.
export const cast = new Map();
function sheet(no, xs, ys, ids) {
  const width = xs.length - 1;
  ids.trim().split(/\s+/).forEach((name, i) => {
    const x = i % width, y = Math.floor(i / width);
    cast.set(name.replace('*',''), {
      no, gazeLeft: name.endsWith('*'),
      rect: [xs[x]+2, ys[y]+2, xs[x+1]-xs[x]-4, ys[y+1]-ys[y]-4]
    });
  });
}
sheet(1,[0,416,831,1254],[0,404,812,1241],`
  huaxiong sunjian caocao*
  xiahoudun* yuanshao guanyu
  liubei zhangfei lubu*`);
sheet(2,[0,314,628,941,1254],[0,306,620,934,1247],`
  dianwei* xuchu dun_patch zhangliao
  guojia* jiaxu xunyou xunyu
  chengong chengyu caoang zhangxiu*
  xurong caoren dongzhuo xiahouyuan`);
sheet(3,[0,314,626,941,1254],[0,309,622,935,1248],`
  yuejin* diaochan lulingqi* zhaoyun
  zhugeliang* zhouyu sunquan huanggai*
  chengpu ganning* zhoutai lusu
  pangtong yanliang wenchou* jianggan*`);
sheet(4,[0,235,463,688,915,1140,1374],[0,225,442,659,878,1131],`
  handang liru zhangji* fanchou niufu lijue
  guosi* huzhen zhaocen duanwei yangding lidian
  caohong yujin* zangba houcheng weixu songxian*
  taoqian chendeng* mizhu heyi gongdu hucheer
  zhangxian leixu liubiao kuaiyue caimao wenpin*`);
sheet(5,[0,231,460,687,918,1146,1374],[0,225,445,668,892,1129],`
  dengji xuhuang caoxing haomeng chenglian wudun
  sunguan jiling manchong liuye jushou guotu*
  fengji xuyou* zhanghe gaolan gaogan yuanshang
  hanmeng jiangqi chunyuqiong yuantan shenpei* tianfeng*
  caochun* xiahouen lumeng zhangmiao messenger farmer`);
sheet(6,[0,625,1254],[0,618,1245],`
  gaoshun huaxiong_taunt
  caocao_wry* sunjian_loss`);

// People of the Wu and Shu paths who had no picture: painted from the sheets above (mirrored, re-dyed, re-proportioned,
// re-haired; docs/ASSETS.md). The first cell of each is a child: Sun Quan at nine, and Zhuge Liang's boy at the gate.
sheet(13,[0,300,600,900,1200,1500],[0,300,600,900,1200,1500],`
  sunquan_boy zumao* zhuzhi* huanjie* zhangzhao
  jiangqin* lugong* liuyao* yanbaihu* wanglang*
  lingcao* lingtong* xusheng* dingfeng* zhugejin*
  panzhang zhuran* wuguotai* yuji* qiaoguolao*
  dongxi* sunhuan* zhanghong sufei* xuke*`);
sheet(14,[0,300,600,900,1200,1500],[0,300,600,900,1200,1500,1800],`
  tongzi mifuren* ganfuren* sunqian* jianyong*
  yiji* liuqi* liuzhang* zhangren* yanyan*
  mengda* liufeng* wangping* masu maliang*
  guanxing* zhangbao2 shamoke* caozhen* haozhao*
  guohuai* liushan* luzhi* wangyun* xiandi
  boshe* dongcheng* fanqiang*`);

// Sun Ce when he is not laughing (`mood: 'grief'`, `'angry'`, or `'grave'`), and the smaller parts of both paths.
sheet(15,[0,300,600,900,1200,1500],[0,300,600,900,1200],`
  sunce_grave kuailiang* sunben* wujing* chenwu*
  lvfan* xugong* zhangying* liuyan* zoujing*
  chengyuanzhi* dengmao* duyou* zhangshiping* simahui*
  huangchengyan* puqing* huban* kongxiu* hanfu2*`);
sheet(16,[0,300,600,900,1200,1500],[0,300,600,900,1200],`
  mengtan* bianxi* wangzhi* qinqi* caiyang*
  yangyi* feiyi* jiangwan* wuyi* wuban*
  zhangni* xiangchong* xiahouba* simashi* simazhao*
  wangshuang* fengxi* zhangnan* chengji* dongyun*`);
// Everybody else in the three paths who has a line, a card, or a place in the line of battle.
sheet(17,[0,300,600,900,1200,1500],[0,300,600,900,1200,1500],`
  yufan* zhangshuo* huangquan* mazhong* wangfu
  chezhou* yangxiu* zhangsong* feishi* ladyxu*
  dengzhi* liyan* zhaofan xumu* zhouxin
  menke* menke2* lishu* chenjiu guilan
  zhaolei* kanze* zhaozi xingzhen zuofeng`);
sheet(18,[0,300,600,900,1200,1500],[0,300,600,900,1200,1500],`
  zhoushan* lihui zhangyi2* zhangda* caobao*
  liudai* liucong zhugejun mengjie* jiangmu*
  zerong* yanyu* hongming* panjun xiahoushang
  futong* wangzhong caifuren lvkuang* cuizhouping*
  hande* yangren doumao* chensheng zhanghu*`);
sheet(19,[0,300,600,900,1200,1500,1800],[0,300,600,900,1200,1500],`
  fanneng* xueli zulang* xuzhao* menke3 penghu*
  huangshe liupan denglong* jiaochu zhuguang xieqi
  zhuling* fanyou zhanyan* chenying liugui lengbao*
  dengxian leitong hanhao* xiahoucun liyi xiejing*
  lvxiang hanying miheng*`);

for (const [id, part] of paintings) cast.set(id, part);
