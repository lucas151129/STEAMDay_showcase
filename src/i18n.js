export const STR = {
  title: 'STEAM DAY 虛擬展覽',
  subtitle: '樂善堂梁銶琚學校 · 2027年1月21–22日',
  start: '開始參觀',
  facing: '面向',
  enter: '進入展館',
  back: '返回廣場',
  play: '播放影片',
  close: '關閉',
  soon: '影片待上載',
  genderBoy: '角色：男生',
  genderGirl: '角色：女生',
  outfitUniform: '服裝：校服',
  outfitSports: '服裝：運動服',
  fullscreen: '全螢幕',
  hint: '用 ◀ ▶ 轉身，▲ ▼ 前進後退，走近展館按「進入」',
  closed: '未開放',
  open: '開放中',
  camFront: '轉到正面',
  camBack: '轉回背面',
  lookMaxUp: '已到最高',
  lookMaxDown: '已到最低',
  loadFail: '載入失敗，請用本機伺服器開啟（不要直接雙擊 index.html）',
  noWebGL: '這個瀏覽器不支援 WebGL',
  menu: '選單',
  clickPhoto: '點一下相片可以放大看',
  photoPending: '活動花絮待上載',
};

/** content.json 內的文字欄位：純字串 */
export function pick(value) {
  return value == null ? '' : String(value);
}

export function t(key) {
  return STR[key] || key;
}
