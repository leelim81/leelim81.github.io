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
