class Fe {
  elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  set(e, t, i, r, a, n, o, l, u, h, c, d, m, g, p, f) {
    const y = this.elements;
    return y[0] = e, y[4] = t, y[8] = i, y[12] = r, y[1] = a, y[5] = n, y[9] = o, y[13] = l, y[2] = u, y[6] = h, y[10] = c, y[14] = d, y[3] = m, y[7] = g, y[11] = p, y[15] = f, this;
  }
  identity() {
    return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
  }
  copy(e) {
    const t = e.elements, i = this.elements;
    for (let r = 0; r < 16; r += 1)
      i[r] = Number(t[r]) || 0;
    return this;
  }
  multiply(e) {
    return this.multiplyMatrices(this, e);
  }
  multiplyMatrices(e, t) {
    const i = e.elements, r = t.elements, a = Number(i[0]), n = Number(i[4]), o = Number(i[8]), l = Number(i[12]), u = Number(i[1]), h = Number(i[5]), c = Number(i[9]), d = Number(i[13]), m = Number(i[2]), g = Number(i[6]), p = Number(i[10]), f = Number(i[14]), y = Number(i[3]), S = Number(i[7]), x = Number(i[11]), b = Number(i[15]), M = Number(r[0]), v = Number(r[4]), R = Number(r[8]), L = Number(r[12]), D = Number(r[1]), z = Number(r[5]), V = Number(r[9]), B = Number(r[13]), _ = Number(r[2]), C = Number(r[6]), E = Number(r[10]), A = Number(r[14]), O = Number(r[3]), Y = Number(r[7]), k = Number(r[11]), pe = Number(r[15]);
    return this.set(
      a * M + n * D + o * _ + l * O,
      a * v + n * z + o * C + l * Y,
      a * R + n * V + o * E + l * k,
      a * L + n * B + o * A + l * pe,
      u * M + h * D + c * _ + d * O,
      u * v + h * z + c * C + d * Y,
      u * R + h * V + c * E + d * k,
      u * L + h * B + c * A + d * pe,
      m * M + g * D + p * _ + f * O,
      m * v + g * z + p * C + f * Y,
      m * R + g * V + p * E + f * k,
      m * L + g * B + p * A + f * pe,
      y * M + S * D + x * _ + b * O,
      y * v + S * z + x * C + b * Y,
      y * R + S * V + x * E + b * k,
      y * L + S * B + x * A + b * pe
    );
  }
}
const P = Object.freeze({
  // パーツID
  HitAreaPrefix: "HitArea",
  HitAreaHead: "Head",
  HitAreaBody: "Body",
  PartsIdCore: "Parts01Core",
  PartsArmPrefix: "Parts01Arm_",
  PartsArmLPrefix: "Parts01ArmL_",
  PartsArmRPrefix: "Parts01ArmR_",
  // パラメータID
  ParamAngleX: "ParamAngleX",
  ParamAngleY: "ParamAngleY",
  ParamAngleZ: "ParamAngleZ",
  ParamEyeLOpen: "ParamEyeLOpen",
  ParamEyeLSmile: "ParamEyeLSmile",
  ParamEyeROpen: "ParamEyeROpen",
  ParamEyeRSmile: "ParamEyeRSmile",
  ParamEyeBallX: "ParamEyeBallX",
  ParamEyeBallY: "ParamEyeBallY",
  ParamEyeBallForm: "ParamEyeBallForm",
  ParamBrowLY: "ParamBrowLY",
  ParamBrowRY: "ParamBrowRY",
  ParamBrowLX: "ParamBrowLX",
  ParamBrowRX: "ParamBrowRX",
  ParamBrowLAngle: "ParamBrowLAngle",
  ParamBrowRAngle: "ParamBrowRAngle",
  ParamBrowLForm: "ParamBrowLForm",
  ParamBrowRForm: "ParamBrowRForm",
  ParamMouthForm: "ParamMouthForm",
  ParamMouthOpenY: "ParamMouthOpenY",
  ParamCheek: "ParamCheek",
  ParamBodyAngleX: "ParamBodyAngleX",
  ParamBodyAngleY: "ParamBodyAngleY",
  ParamBodyAngleZ: "ParamBodyAngleZ",
  ParamBreath: "ParamBreath",
  ParamArmLA: "ParamArmLA",
  ParamArmRA: "ParamArmRA",
  ParamArmLB: "ParamArmLB",
  ParamArmRB: "ParamArmRB",
  ParamHandL: "ParamHandL",
  ParamHandR: "ParamHandR",
  ParamHairFront: "ParamHairFront",
  ParamHairSide: "ParamHairSide",
  ParamHairBack: "ParamHairBack",
  ParamHairFluffy: "ParamHairFluffy",
  ParamShoulderY: "ParamShoulderY",
  ParamBustX: "ParamBustX",
  ParamBustY: "ParamBustY",
  ParamBaseX: "ParamBaseX",
  ParamBaseY: "ParamBaseY",
  ParamNONE: "NONE:"
});
var rs;
((s) => {
  s.HitAreaBody = P.HitAreaBody, s.HitAreaHead = P.HitAreaHead, s.HitAreaPrefix = P.HitAreaPrefix, s.ParamAngleX = P.ParamAngleX, s.ParamAngleY = P.ParamAngleY, s.ParamAngleZ = P.ParamAngleZ, s.ParamArmLA = P.ParamArmLA, s.ParamArmLB = P.ParamArmLB, s.ParamArmRA = P.ParamArmRA, s.ParamArmRB = P.ParamArmRB, s.ParamBaseX = P.ParamBaseX, s.ParamBaseY = P.ParamBaseY, s.ParamBodyAngleX = P.ParamBodyAngleX, s.ParamBodyAngleY = P.ParamBodyAngleY, s.ParamBodyAngleZ = P.ParamBodyAngleZ, s.ParamBreath = P.ParamBreath, s.ParamBrowLAngle = P.ParamBrowLAngle, s.ParamBrowLForm = P.ParamBrowLForm, s.ParamBrowLX = P.ParamBrowLX, s.ParamBrowLY = P.ParamBrowLY, s.ParamBrowRAngle = P.ParamBrowRAngle, s.ParamBrowRForm = P.ParamBrowRForm, s.ParamBrowRX = P.ParamBrowRX, s.ParamBrowRY = P.ParamBrowRY, s.ParamBustX = P.ParamBustX, s.ParamBustY = P.ParamBustY, s.ParamCheek = P.ParamCheek, s.ParamEyeBallForm = P.ParamEyeBallForm, s.ParamEyeBallX = P.ParamEyeBallX, s.ParamEyeBallY = P.ParamEyeBallY, s.ParamEyeLOpen = P.ParamEyeLOpen, s.ParamEyeLSmile = P.ParamEyeLSmile, s.ParamEyeROpen = P.ParamEyeROpen, s.ParamEyeRSmile = P.ParamEyeRSmile, s.ParamHairBack = P.ParamHairBack, s.ParamHairFluffy = P.ParamHairFluffy, s.ParamHairFront = P.ParamHairFront, s.ParamHairSide = P.ParamHairSide, s.ParamHandL = P.ParamHandL, s.ParamHandR = P.ParamHandR, s.ParamMouthForm = P.ParamMouthForm, s.ParamMouthOpenY = P.ParamMouthOpenY, s.ParamNONE = P.ParamNONE, s.ParamShoulderY = P.ParamShoulderY, s.PartsArmLPrefix = P.PartsArmLPrefix, s.PartsArmPrefix = P.PartsArmPrefix, s.PartsArmRPrefix = P.PartsArmRPrefix, s.PartsIdCore = P.PartsIdCore;
})(rs || (rs = {}));
class ae {
  /**
   * 文字列を後方に追加する
   *
   * @param c 追加する文字列
   * @return 更新された文字列
   */
  append(e, t) {
    return this.s += t !== void 0 ? e.substr(0, t) : e, this;
  }
  /**
   * 文字サイズを拡張して文字を埋める
   * @param length    拡張する文字数
   * @param v         埋める文字
   * @return 更新された文字列
   */
  expansion(e, t) {
    for (let i = 0; i < e; i++)
      this.append(t);
    return this;
  }
  /**
   * 文字列の長さをバイト数で取得する
   */
  getBytes() {
    return encodeURIComponent(this.s).replace(/%../g, "x").length;
  }
  /**
   * 文字列の長さを返す
   */
  getLength() {
    return this.s.length;
  }
  /**
   * 文字列比較 <
   * @param s 比較する文字列
   * @return true:    比較する文字列より小さい
   * @return false:   比較する文字列より大きい
   */
  isLess(e) {
    return this.s < e.s;
  }
  /**
   * 文字列比較 >
   * @param s 比較する文字列
   * @return true:    比較する文字列より大きい
   * @return false:   比較する文字列より小さい
   */
  isGreat(e) {
    return this.s > e.s;
  }
  /**
   * 文字列比較 ==
   * @param s 比較する文字列
   * @return true:    比較する文字列と等しい
   * @return false:   比較する文字列と異なる
   */
  isEqual(e) {
    return this.s == e;
  }
  /**
   * 文字列が空かどうか
   * @return true: 空の文字列
   * @return false: 値が設定されている
   */
  isEmpty() {
    return this.s.length == 0;
  }
  /**
   * 引数付きコンストラクタ
   */
  constructor(e) {
    this.s = e;
  }
  s;
}
var as;
((s) => {
  s.csmString = ae;
})(as || (as = {}));
class w {
  /**
   * 引数付きコンストラクタ
   * @param iniitalCapacity 初期化後のキャパシティ。データサイズは_capacity * sizeof(T)
   * @param zeroClear trueなら初期化時に確保した領域を0で埋める
   */
  constructor(e = 0) {
    e < 1 ? (this._ptr = [], this._capacity = 0, this._size = 0) : (this._ptr = new Array(e), this._capacity = e, this._size = 0);
  }
  /**
   * インデックスで指定した要素を返す
   */
  at(e) {
    return this._ptr[e];
  }
  /**
   * 要素をセット
   * @param index 要素をセットするインデックス
   * @param value セットする要素
   */
  set(e, t) {
    this._ptr[e] = t;
  }
  /**
   * コンテナを取得する
   */
  get(e = 0) {
    const t = new Array();
    for (let i = e; i < this._size; i++)
      t.push(this._ptr[i]);
    return t;
  }
  /**
   * pushBack処理、コンテナに新たな要素を追加する
   * @param value PushBack処理で追加する値
   */
  pushBack(e) {
    this._size >= this._capacity && this.prepareCapacity(
      this._capacity == 0 ? w.DefaultSize : this._capacity * 2
    ), this._ptr[this._size++] = e;
  }
  /**
   * コンテナの全要素を解放する
   */
  clear() {
    this._ptr.length = 0, this._size = 0;
  }
  /**
   * コンテナの要素数を返す
   * @return コンテナの要素数
   */
  getSize() {
    return this._size;
  }
  /**
   * コンテナの全要素に対して代入処理を行う
   * @param newSize 代入処理後のサイズ
   * @param value 要素に代入する値
   */
  assign(e, t) {
    this._size < e && this.prepareCapacity(e);
    for (let r = 0; r < e; r++)
      this._ptr[r] = t;
    this._size = e;
  }
  /**
   * サイズ変更
   */
  resize(e, t = null) {
    this.updateSize(e, t, !0);
  }
  /**
   * サイズ変更
   */
  updateSize(e, t = null, i = !0) {
    if (this._size < e)
      if (this.prepareCapacity(e), i)
        for (let a = this._size; a < e; a++)
          typeof t == "function" ? this._ptr[a] = JSON.parse(JSON.stringify(new t())) : this._ptr[a] = t;
      else
        for (let a = this._size; a < e; a++)
          this._ptr[a] = t;
    else {
      const a = this._size - e;
      this._ptr.splice(this._size - a, a);
    }
    this._size = e;
  }
  /**
   * コンテナにコンテナ要素を挿入する
   * @param position 挿入する位置
   * @param begin 挿入するコンテナの開始位置
   * @param end 挿入するコンテナの終端位置
   */
  insert(e, t, i) {
    let r = e._index;
    const a = t._index, n = i._index, o = n - a;
    this.prepareCapacity(this._size + o);
    const l = this._size - r;
    if (l > 0)
      for (let u = 0; u < l; u++)
        this._ptr.splice(r + u, 0, null);
    for (let u = a; u < n; u++, r++)
      this._ptr[r] = t._vector._ptr[u];
    this._size = this._size + o;
  }
  /**
   * コンテナからインデックスで指定した要素を削除する
   * @param index インデックス値
   * @return true 削除実行
   * @return false 削除範囲外
   */
  remove(e) {
    return e < 0 || this._size <= e ? !1 : (this._ptr.splice(e, 1), --this._size, !0);
  }
  /**
   * コンテナから要素を削除して他の要素をシフトする
   * @param ite 削除する要素
   */
  erase(e) {
    const t = e._index;
    return t < 0 || this._size <= t ? e : (this._ptr.splice(t, 1), --this._size, new At(this, t));
  }
  /**
   * コンテナのキャパシティを確保する
   * @param newSize 新たなキャパシティ。引数の値が現在のサイズ未満の場合は何もしない.
   */
  prepareCapacity(e) {
    e > this._capacity && (this._capacity == 0 ? (this._ptr = new Array(e), this._capacity = e) : (this._ptr.length = e, this._capacity = e));
  }
  /**
   * コンテナの先頭要素を返す
   */
  begin() {
    return this._size == 0 ? this.end() : new At(this, 0);
  }
  /**
   * コンテナの終端要素を返す
   */
  end() {
    return new At(this, this._size);
  }
  getOffset(e) {
    const t = new w();
    return t._ptr = this.get(e), t._size = this.get(e).length, t._capacity = this.get(e).length, t;
  }
  _ptr;
  // コンテナの先頭アドレス
  _size;
  // コンテナの要素数
  _capacity;
  // コンテナのキャパシティ
  static DefaultSize = 10;
  // コンテナ初期化のデフォルトサイズ
}
let At = class vi {
  /**
   * コンストラクタ
   */
  constructor(e, t) {
    this._vector = e ?? null, this._index = t ?? 0;
  }
  /**
   * 代入
   */
  set(e) {
    return this._index = e._index, this._vector = e._vector, this;
  }
  /**
   * 前置き++演算
   */
  preIncrement() {
    return ++this._index, this;
  }
  /**
   * 前置き--演算
   */
  preDecrement() {
    return --this._index, this;
  }
  /**
   * 後置き++演算子
   */
  increment() {
    return new vi(this._vector, this._index++);
  }
  /**
   * 後置き--演算子
   */
  decrement() {
    return new vi(this._vector, this._index--);
  }
  /**
   * ptr
   */
  ptr() {
    return this._vector._ptr[this._index];
  }
  /**
   * =演算子のオーバーロード
   */
  substitution(e) {
    return this._index = e._index, this._vector = e._vector, this;
  }
  /**
   * !=演算子のオーバーロード
   */
  notEqual(e) {
    return this._index != e._index || this._vector != e._vector;
  }
  _index;
  // コンテナのインデックス値
  _vector;
  // コンテナ
};
var ns;
((s) => {
  s.csmVector = w, s.iterator = At;
})(ns || (ns = {}));
class ze {
  /**
   * 内部で使用するCubismIdクラス生成メソッド
   *
   * @param id ID文字列
   * @returns CubismId
   * @note 指定したID文字列からCubismIdを取得する際は
   *       CubismIdManager().getId(id)を使用してください
   */
  static createIdInternal(e) {
    return new ze(e);
  }
  /**
   * ID名を取得する
   */
  getString() {
    return this._id;
  }
  /**
   * idを比較
   * @param c 比較するid
   * @return 同じならばtrue,異なっていればfalseを返す
   */
  isEqual(e) {
    return typeof e == "string" ? this._id.isEqual(e) : e instanceof ae ? this._id.isEqual(e.s) : e instanceof ze ? this._id.isEqual(e._id.s) : !1;
  }
  /**
   * idを比較
   * @param c 比較するid
   * @return 同じならばtrue,異なっていればfalseを返す
   */
  isNotEqual(e) {
    return typeof e == "string" ? !this._id.isEqual(e) : e instanceof ae ? !this._id.isEqual(e.s) : e instanceof ze ? !this._id.isEqual(e._id.s) : !1;
  }
  /**
   * プライベートコンストラクタ
   *
   * @note ユーザーによる生成は許可しません
   */
  constructor(e) {
    if (typeof e == "string") {
      this._id = new ae(e);
      return;
    }
    this._id = e;
  }
  _id;
  // ID名
}
var os;
((s) => {
  s.CubismId = ze;
})(os || (os = {}));
class Zr {
  /**
   * コンストラクタ
   */
  constructor() {
    this._ids = new w();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    for (let e = 0; e < this._ids.getSize(); ++e)
      this._ids.set(e, void 0);
    this._ids = null;
  }
  /**
   * ID名をリストから登録
   *
   * @param ids ID名リスト
   * @param count IDの個数
   */
  registerIds(e) {
    for (let t = 0; t < e.length; t++)
      this.registerId(e[t]);
  }
  /**
   * ID名を登録
   *
   * @param id ID名
   */
  registerId(e) {
    let t = null;
    if (typeof e == "string") {
      if ((t = this.findId(e)) != null)
        return t;
      t = ze.createIdInternal(e), this._ids.pushBack(t);
    } else
      return this.registerId(e.s);
    return t;
  }
  /**
   * ID名からIDを取得する
   *
   * @param id ID名
   */
  getId(e) {
    return this.registerId(e);
  }
  /**
   * ID名からIDの確認
   *
   * @return true 存在する
   * @return false 存在しない
   */
  isExist(e) {
    return typeof e == "string" ? this.findId(e) != null : this.isExist(e.s);
  }
  /**
   * ID名からIDを検索する。
   *
   * @param id ID名
   * @return 登録されているID。なければNULL。
   */
  findId(e) {
    for (let t = 0; t < this._ids.getSize(); ++t)
      if (this._ids.at(t).getString().isEqual(e))
        return this._ids.at(t);
    return null;
  }
  _ids;
  // 登録されているIDのリスト
}
var ls;
((s) => {
  s.CubismIdManager = Zr;
})(ls || (ls = {}));
const oi = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), us = new Float32Array(16), dn = new Float32Array(16);
class ee {
  /**
   * コンストラクタ
   */
  constructor() {
    this._tr = new Float32Array(16), this.loadIdentity();
  }
  /**
   * 受け取った２つの行列の乗算を行う。
   *
   * @param a 行列a
   * @param b 行列b
   * @return 乗算結果の行列
   */
  static multiply(e, t, i) {
    const r = dn;
    for (let a = 0; a < 4; a++) {
      const n = a * 4, o = e[n], l = e[n + 1], u = e[n + 2], h = e[n + 3];
      for (let c = 0; c < 4; c++) {
        let d = Math.fround(0 + o * t[c]);
        d = Math.fround(d + l * t[c + 4]), d = Math.fround(d + u * t[c + 8]), r[n + c] = d + h * t[c + 12];
      }
    }
    i.set(r);
  }
  /**
   * 単位行列に初期化する
   */
  loadIdentity() {
    this._tr.set(oi);
  }
  /**
   * 行列を設定
   *
   * @param tr 16個の浮動小数点数で表される4x4の行列
   */
  setMatrix(e) {
    this._tr.set(e);
  }
  /**
   * 行列を浮動小数点数の配列で取得
   *
   * @return 16個の浮動小数点数で表される4x4の行列
   */
  getArray() {
    return this._tr;
  }
  /**
   * X軸の拡大率を取得
   * @return X軸の拡大率
   */
  getScaleX() {
    return this._tr[0];
  }
  /**
   * Y軸の拡大率を取得する
   *
   * @return Y軸の拡大率
   */
  getScaleY() {
    return this._tr[5];
  }
  /**
   * X軸の移動量を取得
   * @return X軸の移動量
   */
  getTranslateX() {
    return this._tr[12];
  }
  /**
   * Y軸の移動量を取得
   * @return Y軸の移動量
   */
  getTranslateY() {
    return this._tr[13];
  }
  /**
   * X軸の値を現在の行列で計算
   *
   * @param src X軸の値
   * @return 現在の行列で計算されたX軸の値
   */
  transformX(e) {
    return this._tr[0] * e + this._tr[12];
  }
  /**
   * Y軸の値を現在の行列で計算
   *
   * @param src Y軸の値
   * @return 現在の行列で計算されたY軸の値
   */
  transformY(e) {
    return this._tr[5] * e + this._tr[13];
  }
  /**
   * X軸の値を現在の行列で逆計算
   */
  invertTransformX(e) {
    return (e - this._tr[12]) / this._tr[0];
  }
  /**
   * Y軸の値を現在の行列で逆計算
   */
  invertTransformY(e) {
    return (e - this._tr[13]) / this._tr[5];
  }
  /**
   * 現在の行列の位置を起点にして移動
   *
   * 現在の行列の位置を起点にして相対的に移動する。
   *
   * @param x X軸の移動量
   * @param y Y軸の移動量
   */
  translateRelative(e, t) {
    const i = us;
    i.set(oi), i[12] = e, i[13] = t, ee.multiply(i, this._tr, this._tr);
  }
  /**
   * 現在の行列の位置を移動
   *
   * 現在の行列の位置を指定した位置へ移動する
   *
   * @param x X軸の移動量
   * @param y y軸の移動量
   */
  translate(e, t) {
    this._tr[12] = e, this._tr[13] = t;
  }
  /**
   * 現在の行列のX軸の位置を指定した位置へ移動する
   *
   * @param x X軸の移動量
   */
  translateX(e) {
    this._tr[12] = e;
  }
  /**
   * 現在の行列のY軸の位置を指定した位置へ移動する
   *
   * @param y Y軸の移動量
   */
  translateY(e) {
    this._tr[13] = e;
  }
  /**
   * 現在の行列の拡大率を相対的に設定する
   *
   * @param x X軸の拡大率
   * @param y Y軸の拡大率
   */
  scaleRelative(e, t) {
    const i = us;
    i.set(oi), i[0] = e, i[5] = t, ee.multiply(i, this._tr, this._tr);
  }
  /**
   * 現在の行列の拡大率を指定した倍率に設定する
   *
   * @param x X軸の拡大率
   * @param y Y軸の拡大率
   */
  scale(e, t) {
    this._tr[0] = e, this._tr[5] = t;
  }
  /**
   * 引数で与えられた行列にこの行列を乗算する。
   * (引数で与えられた行列) * (この行列)
   *
   * @note 関数名と実際の計算内容に乖離があるため、今後計算順が修正される可能性があります。
   * @param m 行列
   */
  multiplyByMatrix(e) {
    ee.multiply(e.getArray(), this._tr, this._tr);
  }
  /**
   * オブジェクトのコピーを生成する
   */
  clone() {
    const e = new ee();
    for (let t = 0; t < this._tr.length; t++)
      e._tr[t] = this._tr[t];
    return e;
  }
  _tr;
  // 4x4行列データ
}
var hs;
((s) => {
  s.CubismMatrix44 = ee;
})(hs || (hs = {}));
const mn = /* @__PURE__ */ Symbol.for("vega.cubism.core-heap-models"), gn = globalThis, it = gn[mn] ??= /* @__PURE__ */ new Set();
function pn(s, e) {
  const t = { model: s, refreshAliases: e };
  it.add(t);
  try {
    st();
  } catch (i) {
    throw it.delete(t), i;
  }
  return () => it.delete(t);
}
function st() {
  const s = it.values().next().value;
  if (!s) return;
  const e = globalThis.Live2DCubismCore, t = new e.Parameters(s.model._ptr), i = t.values.buffer;
  for (const r of it) {
    const a = r.model;
    a.parameters.values.buffer !== i && (a.parameters = r === s ? t : new e.Parameters(a._ptr), a.parts = new e.Parts(a._ptr), a.drawables = new e.Drawables(a._ptr), r.refreshAliases());
  }
}
class fn {
  constructor(e) {
    this.model = e, this.bounds = Array.from({ length: e.getDrawableCount() }, () => ({
      minX: Number.MAX_VALUE,
      minY: Number.MAX_VALUE,
      maxX: -Number.MAX_VALUE,
      maxY: -Number.MAX_VALUE,
      revision: -1
    }));
  }
  model;
  bounds;
  get(e) {
    const t = this.bounds[e], i = this.model.getDrawableGeometryRevision(e);
    if (t.revision === i) return t;
    const r = this.model.getDrawableVertices(e);
    let a = Number.MAX_VALUE, n = Number.MAX_VALUE, o = -Number.MAX_VALUE, l = -Number.MAX_VALUE;
    for (let u = 0; u < r.length; u += 2) {
      const h = r[u], c = r[u + 1];
      h < a && (a = h), h > o && (o = h), c < n && (n = c), c > l && (l = c);
    }
    return t.minX = a, t.minY = n, t.maxX = o, t.maxY = l, t.revision = i, t;
  }
}
class _n {
  visible;
  planes = new Float64Array(24);
  matrix = new Float32Array(16).fill(NaN);
  revision = -1;
  width = 0;
  height = 0;
  constructor(e) {
    this.visible = new Uint8Array(e);
  }
  update(e, t, i, r) {
    const a = e.getGeometryRevision();
    let n = a === this.revision && i === this.width && r === this.height;
    for (let h = 0; n && h < 16; h++) n = t[h] === this.matrix[h];
    if (n) return;
    this.revision = a, this.width = i, this.height = r, this.matrix.set(t);
    const o = this.planes, l = 1 + 4 / Math.max(1, i), u = 1 + 4 / Math.max(1, r);
    for (let h = 0; h < 4; h++) {
      const c = h < 2 ? 0 : 1, d = h % 2 === 0 ? 1 : -1, m = h < 2 ? l : u, g = h * 6;
      o[g] = d * t[c] + m * t[3], o[g + 1] = d * t[c + 4] + m * t[7], o[g + 2] = d * t[c + 12] + m * t[15];
      for (let p = 0; p < 3; p++) {
        const f = p === 2 ? 12 : p * 4;
        o[g + 3 + p] = 1e-6 * (Math.abs(t[c + f]) + m * Math.abs(t[3 + f]));
      }
    }
    for (let h = 0; h < this.visible.length; h++) {
      if (this.visible[h] = 0, !e.getDrawableDynamicFlagIsVisible(h)) continue;
      const c = e.getDrawableBounds(h), d = Math.max(Math.abs(c.minX), Math.abs(c.maxX)), m = Math.max(Math.abs(c.minY), Math.abs(c.maxY));
      let g = !0;
      for (let p = 0; p < 24; p += 6) {
        const f = o[p], y = o[p + 1], S = o[p + 3] * d + o[p + 4] * m + o[p + 5];
        if (f * (f >= 0 ? c.maxX : c.minX) + y * (y >= 0 ? c.maxY : c.minY) + o[p + 2] < -S) {
          g = !1;
          break;
        }
      }
      this.visible[h] = Number(g);
    }
  }
  has(e) {
    return this.visible[e] !== 0;
  }
}
class cs {
  constructor(e = !1, t = new q()) {
    this.isOverwritten = e, this.color = t;
  }
  isOverwritten;
  color;
}
class ds {
  constructor(e = !1, t = new q()) {
    this.isOverwritten = e, this.color = t;
  }
  isOverwritten;
  color;
}
class yn {
  /**
   * コンストラクタ
   *
   * @param isOverwritten
   * @param isCulling
   */
  constructor(e = !1, t = !1) {
    this.isOverwritten = e, this.isCulling = t;
  }
  isOverwritten;
  isCulling;
}
class Qr {
  _releaseCoreViews = null;
  _geometryRevision = 0;
  _parameterIndexById = /* @__PURE__ */ new Map();
  _partIndexById = /* @__PURE__ */ new Map();
  _evaluatedParameters = null;
  _evaluatedParts = null;
  _parameterBits = null;
  _partBits = null;
  _evaluatedInputs = !1;
  _drawableGeometryRevisions;
  _drawableBounds = null;
  getDrawableBounds(e) {
    return this._drawableBounds ??= new fn(this), this._drawableBounds.get(e);
  }
  getGeometryRevision() {
    return this._geometryRevision;
  }
  getDrawableGeometryRevision(e) {
    return this._drawableGeometryRevisions[e];
  }
  /**
   * モデルのパラメータの更新
   */
  update() {
    (!this._parameterBits || this._parameterBits.buffer !== this._parameterValues.buffer) && (this._parameterBits = new Uint32Array(this._parameterValues.buffer, this._parameterValues.byteOffset, this._parameterValues.length), this._partBits = new Uint32Array(this._partOpacities.buffer, this._partOpacities.byteOffset, this._partOpacities.length)), this._evaluatedParameters ??= new Uint32Array(this._parameterBits.length), this._evaluatedParts ??= new Uint32Array(this._partBits.length);
    let e = !this._evaluatedInputs;
    for (let t = 0; !e && t < this._parameterBits.length; t++)
      e = this._parameterBits[t] !== this._evaluatedParameters[t];
    for (let t = 0; !e && t < this._partBits.length; t++)
      e = this._partBits[t] !== this._evaluatedParts[t];
    if (e) {
      this._model.update(), this._evaluatedParameters.set(this._parameterBits), this._evaluatedParts.set(this._partBits), this._evaluatedInputs = !0, this._geometryRevision += 1;
      for (let t = 0; t < this._drawableGeometryRevisions.length; t++)
        this.getDrawableDynamicFlagVertexPositionsDidChange(t) && (this._drawableGeometryRevisions[t] = this._geometryRevision);
      this._model.drawables.resetDynamicFlags();
    }
  }
  /**
   * PixelsPerUnitを取得する
   * @returns PixelsPerUnit
   */
  getPixelsPerUnit() {
    return this._model == null ? 0 : this._model.canvasinfo.PixelsPerUnit;
  }
  /**
   * キャンバスの幅を取得する
   */
  getCanvasWidth() {
    return this._model == null ? 0 : this._model.canvasinfo.CanvasWidth / this._model.canvasinfo.PixelsPerUnit;
  }
  /**
   * キャンバスの高さを取得する
   */
  getCanvasHeight() {
    return this._model == null ? 0 : this._model.canvasinfo.CanvasHeight / this._model.canvasinfo.PixelsPerUnit;
  }
  /**
   * パラメータを保存する
   */
  saveParameters() {
    this._savedParameters ??= new Float32Array(this._parameterValues.length), this._savedParameters.set(this._parameterValues);
  }
  /**
   * 乗算色を取得する
   * @param index Drawablesのインデックス
   * @returns 指定したdrawableの乗算色(RGBA)
   */
  getMultiplyColor(e) {
    return this.getMultiplyColorInto(e, new q());
  }
  /**
   * 乗算色を指定されたカラーへコピーする。
   * @param index Drawablesのインデックス
   * @param target コピー先
   * @returns コピー先
   */
  getMultiplyColorInto(e, t) {
    if (this.getOverwriteFlagForModelMultiplyColors() || this.getOverwriteFlagForDrawableMultiplyColors(e)) {
      const a = this._userMultiplyColors.at(e).color;
      return t.r = a.r, t.g = a.g, t.b = a.b, t.a = a.a, t;
    }
    const i = this._model.drawables.multiplyColors, r = e * 4;
    return t.r = i[r], t.g = i[r + 1], t.b = i[r + 2], t.a = i[r + 3], t;
  }
  /**
   * スクリーン色を取得する
   * @param index Drawablesのインデックス
   * @returns 指定したdrawableのスクリーン色(RGBA)
   */
  getScreenColor(e) {
    return this.getScreenColorInto(e, new q());
  }
  /**
   * スクリーン色を指定されたカラーへコピーする。
   * @param index Drawablesのインデックス
   * @param target コピー先
   * @returns コピー先
   */
  getScreenColorInto(e, t) {
    if (this.getOverwriteFlagForModelScreenColors() || this.getOverwriteFlagForDrawableScreenColors(e)) {
      const a = this._userScreenColors.at(e).color;
      return t.r = a.r, t.g = a.g, t.b = a.b, t.a = a.a, t;
    }
    const i = this._model.drawables.screenColors, r = e * 4;
    return t.r = i[r], t.g = i[r + 1], t.b = i[r + 2], t.a = i[r + 3], t;
  }
  /**
   * 乗算色をセットする
   * @param index Drawablesのインデックス
   * @param color 設定する乗算色(CubismTextureColor)
   */
  setMultiplyColorByTextureColor(e, t) {
    this.setMultiplyColorByRGBA(e, t.r, t.g, t.b, t.a);
  }
  /**
   * 乗算色をセットする
   * @param index Drawablesのインデックス
   * @param r 設定する乗算色のR値
   * @param g 設定する乗算色のG値
   * @param b 設定する乗算色のB値
   * @param a 設定する乗算色のA値
   */
  setMultiplyColorByRGBA(e, t, i, r, a = 1) {
    this._userMultiplyColors.at(e).color.r = t, this._userMultiplyColors.at(e).color.g = i, this._userMultiplyColors.at(e).color.b = r, this._userMultiplyColors.at(e).color.a = a;
  }
  /**
   * スクリーン色をセットする
   * @param index Drawablesのインデックス
   * @param color 設定するスクリーン色(CubismTextureColor)
   */
  setScreenColorByTextureColor(e, t) {
    this.setScreenColorByRGBA(e, t.r, t.g, t.b, t.a);
  }
  /**
   * スクリーン色をセットする
   * @param index Drawablesのインデックス
   * @param r 設定するスクリーン色のR値
   * @param g 設定するスクリーン色のG値
   * @param b 設定するスクリーン色のB値
   * @param a 設定するスクリーン色のA値
   */
  setScreenColorByRGBA(e, t, i, r, a = 1) {
    this._userScreenColors.at(e).color.r = t, this._userScreenColors.at(e).color.g = i, this._userScreenColors.at(e).color.b = r, this._userScreenColors.at(e).color.a = a;
  }
  /**
   * partの乗算色を取得する
   * @param partIndex partのインデックス
   * @returns 指定したpartの乗算色
   */
  getPartMultiplyColor(e) {
    return this._userPartMultiplyColors.at(e).color;
  }
  /**
   * partのスクリーン色を取得する
   * @param partIndex partのインデックス
   * @returns 指定したpartのスクリーン色
   */
  getPartScreenColor(e) {
    return this._userPartScreenColors.at(e).color;
  }
  /**
   * partのOverwriteColor setter関数
   * @param partIndex partのインデックス
   * @param r 設定する色のR値
   * @param g 設定する色のG値
   * @param b 設定する色のB値
   * @param a 設定する色のA値
   * @param partColors 設定するpartのカラーデータ配列
   * @param drawableColors partに関連するDrawableのカラーデータ配列
   */
  setPartColor(e, t, i, r, a, n, o) {
    if (n.at(e).color.r = t, n.at(e).color.g = i, n.at(e).color.b = r, n.at(e).color.a = a, n.at(e).isOverwritten)
      for (let l = 0; l < this._partChildDrawables.at(e).getSize(); ++l) {
        const u = this._partChildDrawables.at(e).at(l);
        o.at(u).color.r = t, o.at(u).color.g = i, o.at(u).color.b = r, o.at(u).color.a = a;
      }
  }
  /**
   * 乗算色をセットする
   * @param partIndex partのインデックス
   * @param color 設定する乗算色(CubismTextureColor)
   */
  setPartMultiplyColorByTextureColor(e, t) {
    this.setPartMultiplyColorByRGBA(
      e,
      t.r,
      t.g,
      t.b,
      t.a
    );
  }
  /**
   * 乗算色をセットする
   * @param partIndex partのインデックス
   * @param r 設定する乗算色のR値
   * @param g 設定する乗算色のG値
   * @param b 設定する乗算色のB値
   * @param a 設定する乗算色のA値
   */
  setPartMultiplyColorByRGBA(e, t, i, r, a) {
    this.setPartColor(
      e,
      t,
      i,
      r,
      a,
      this._userPartMultiplyColors,
      this._userMultiplyColors
    );
  }
  /**
   * スクリーン色をセットする
   * @param partIndex partのインデックス
   * @param color 設定するスクリーン色(CubismTextureColor)
   */
  setPartScreenColorByTextureColor(e, t) {
    this.setPartScreenColorByRGBA(
      e,
      t.r,
      t.g,
      t.b,
      t.a
    );
  }
  /**
   * スクリーン色をセットする
   * @param partIndex partのインデックス
   * @param r 設定するスクリーン色のR値
   * @param g 設定するスクリーン色のG値
   * @param b 設定するスクリーン色のB値
   * @param a 設定するスクリーン色のA値
   */
  setPartScreenColorByRGBA(e, t, i, r, a) {
    this.setPartColor(
      e,
      t,
      i,
      r,
      a,
      this._userPartScreenColors,
      this._userScreenColors
    );
  }
  /**
   * SDKから指定したモデルの乗算色を上書きするか
   * @returns true -> SDKからの情報を優先する
   *          false -> モデルに設定されている色情報を使用
   */
  getOverwriteFlagForModelMultiplyColors() {
    return this._isOverwrittenModelMultiplyColors;
  }
  /**
   * SDKから指定したモデルのスクリーン色を上書きするか
   * @returns true -> SDKからの情報を優先する
   *          false -> モデルに設定されている色情報を使用
   */
  getOverwriteFlagForModelScreenColors() {
    return this._isOverwrittenModelScreenColors;
  }
  /**
   * SDKから指定したモデルの乗算色を上書きするかセットする
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverwriteFlagForModelMultiplyColors(e) {
    this._isOverwrittenModelMultiplyColors = e;
  }
  /**
   * SDKから指定したモデルのスクリーン色を上書きするかセットする
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverwriteFlagForModelScreenColors(e) {
    this._isOverwrittenModelScreenColors = e;
  }
  /**
   * SDKから指定したDrawableIndexの乗算色を上書きするか
   * @returns true -> SDKからの情報を優先する
   *          false -> モデルに設定されている色情報を使用
   */
  getOverwriteFlagForDrawableMultiplyColors(e) {
    return this._userMultiplyColors.at(e).isOverwritten;
  }
  /**
   * SDKから指定したDrawableIndexのスクリーン色を上書きするか
   * @returns true -> SDKからの情報を優先する
   *          false -> モデルに設定されている色情報を使用
   */
  getOverwriteFlagForDrawableScreenColors(e) {
    return this._userScreenColors.at(e).isOverwritten;
  }
  /**
   * SDKから指定したDrawableIndexの乗算色を上書きするかセットする
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverwriteFlagForDrawableMultiplyColors(e, t) {
    this._userMultiplyColors.at(e).isOverwritten = t;
  }
  /**
   * SDKから指定したDrawableIndexのスクリーン色を上書きするかセットする
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverwriteFlagForDrawableScreenColors(e, t) {
    this._userScreenColors.at(e).isOverwritten = t;
  }
  /**
   * SDKからpartの乗算色を上書きするか
   * @param partIndex partのインデックス
   * @returns true    ->  SDKからの情報を優先する
   *          false   ->  モデルに設定されている色情報を使用
   */
  getOverwriteColorForPartMultiplyColors(e) {
    return this._userPartMultiplyColors.at(e).isOverwritten;
  }
  /**
   * SDKからpartのスクリーン色を上書きするか
   * @param partIndex partのインデックス
   * @returns true    ->  SDKからの情報を優先する
   *          false   ->  モデルに設定されている色情報を使用
   */
  getOverwriteColorForPartScreenColors(e) {
    return this._userPartScreenColors.at(e).isOverwritten;
  }
  /**
   * partのOverwriteFlag setter関数
   * @param partIndex partのインデックス
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   * @param partColors 設定するpartのカラーデータ配列
   * @param drawableColors partに関連するDrawableのカラーデータ配列
   */
  setOverwriteColorForPartColors(e, t, i, r) {
    i.at(e).isOverwritten = t;
    for (let a = 0; a < this._partChildDrawables.at(e).getSize(); ++a) {
      const n = this._partChildDrawables.at(e).at(a);
      r.at(n).isOverwritten = t, t && (r.at(n).color.r = i.at(e).color.r, r.at(n).color.g = i.at(e).color.g, r.at(n).color.b = i.at(e).color.b, r.at(n).color.a = i.at(e).color.a);
    }
  }
  /**
   * SDKからpartのスクリーン色を上書きするかをセットする
   * @param partIndex partのインデックス
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverwriteColorForPartMultiplyColors(e, t) {
    this._userPartMultiplyColors.at(e).isOverwritten = t, this.setOverwriteColorForPartColors(
      e,
      t,
      this._userPartMultiplyColors,
      this._userMultiplyColors
    );
  }
  /**
   * SDKからpartのスクリーン色を上書きするかをセットする
   * @param partIndex partのインデックス
   * @param value true -> SDKからの情報を優先する
   *              false -> モデルに設定されている色情報を使用
   */
  setOverwriteColorForPartScreenColors(e, t) {
    this._userPartScreenColors.at(e).isOverwritten = t, this.setOverwriteColorForPartColors(
      e,
      t,
      this._userPartScreenColors,
      this._userScreenColors
    );
  }
  /**
   * Drawableのカリング情報を取得する。
   *
   * @param   drawableIndex   Drawableのインデックス
   * @return  Drawableのカリング情報
   */
  getDrawableCulling(e) {
    if (this.getOverwriteFlagForModelCullings() || this.getOverwriteFlagForDrawableCullings(e))
      return this._userCullings.at(e).isCulling;
    const t = this._model.drawables.constantFlags;
    return !Live2DCubismCore.Utils.hasIsDoubleSidedBit(
      t[e]
    );
  }
  /**
   * Drawableのカリング情報を設定する。
   *
   * @param drawableIndex Drawableのインデックス
   * @param isCulling カリング情報
   */
  setDrawableCulling(e, t) {
    this._userCullings.at(e).isCulling = t;
  }
  /**
   * SDKからモデル全体のカリング設定を上書きするか。
   *
   * @retval  true    ->  SDK上のカリング設定を使用
   * @retval  false   ->  モデルのカリング設定を使用
   */
  getOverwriteFlagForModelCullings() {
    return this._isOverwrittenCullings;
  }
  /**
   * SDKからモデル全体のカリング設定を上書きするかを設定する。
   *
   * @param isOverwrittenCullings SDK上のカリング設定を使うならtrue、モデルのカリング設定を使うならfalse
   */
  setOverwriteFlagForModelCullings(e) {
    this._isOverwrittenCullings = e;
  }
  /**
   *
   * @param drawableIndex Drawableのインデックス
   * @retval  true    ->  SDK上のカリング設定を使用
   * @retval  false   ->  モデルのカリング設定を使用
   */
  getOverwriteFlagForDrawableCullings(e) {
    return this._userCullings.at(e).isOverwritten;
  }
  /**
   *
   * @param drawableIndex Drawableのインデックス
   * @param isOverwrittenCullings SDK上のカリング設定を使うならtrue、モデルのカリング設定を使うならfalse
   */
  setOverwriteFlagForDrawableCullings(e, t) {
    this._userCullings.at(e).isOverwritten = t;
  }
  /**
   * モデルの不透明度を取得する
   *
   * @returns 不透明度の値
   */
  getModelOapcity() {
    return this._modelOpacity;
  }
  /**
   * モデルの不透明度を設定する
   *
   * @param value 不透明度の値
   */
  setModelOapcity(e) {
    this._modelOpacity = e;
  }
  /**
   * モデルを取得
   */
  getModel() {
    return this._model;
  }
  /**
   * パーツのインデックスを取得
   * @param partId パーツのID
   * @return パーツのインデックス
   */
  getPartIndex(e) {
    const t = this._partIndexById.get(e.getString().s);
    if (t !== void 0) return t;
    if (this._notExistPartId.isExist(e))
      return this._notExistPartId.getValue(e);
    const i = this._model.parts.count + this._notExistPartId.getSize();
    return this._notExistPartId.setValue(e, i), this._notExistPartOpacities.appendKey(i), i;
  }
  /**
   * パーツのIDを取得する。
   *
   * @param partIndex 取得するパーツのインデックス
   * @return パーツのID
   */
  getPartId(e) {
    const t = this._model.parts.ids[e];
    return F.getIdManager().getId(t);
  }
  /**
   * パーツの個数の取得
   * @return パーツの個数
   */
  getPartCount() {
    return this._model.parts.count;
  }
  /**
   * パーツの不透明度の設定(Index)
   * @param partIndex パーツのインデックス
   * @param opacity 不透明度
   */
  setPartOpacityByIndex(e, t) {
    if (this._notExistPartOpacities.isExist(e)) {
      this._notExistPartOpacities.setValue(e, t);
      return;
    }
    ce(0 <= e && e < this.getPartCount()), this._partOpacities[e] = t;
  }
  /**
   * パーツの不透明度の設定(Id)
   * @param partId パーツのID
   * @param opacity パーツの不透明度
   */
  setPartOpacityById(e, t) {
    const i = this.getPartIndex(e);
    i < 0 || this.setPartOpacityByIndex(i, t);
  }
  /**
   * パーツの不透明度の取得(index)
   * @param partIndex パーツのインデックス
   * @return パーツの不透明度
   */
  getPartOpacityByIndex(e) {
    return this._notExistPartOpacities.isExist(e) ? this._notExistPartOpacities.getValue(e) : (ce(0 <= e && e < this.getPartCount()), this._partOpacities[e]);
  }
  /**
   * パーツの不透明度の取得(id)
   * @param partId パーツのＩｄ
   * @return パーツの不透明度
   */
  getPartOpacityById(e) {
    const t = this.getPartIndex(e);
    return t < 0 ? 0 : this.getPartOpacityByIndex(t);
  }
  /**
   * パラメータのインデックスの取得
   * @param パラメータID
   * @return パラメータのインデックス
   */
  getParameterIndex(e) {
    const t = this._parameterIndexById.get(e.getString().s);
    if (t !== void 0) return t;
    if (this._notExistParameterId.isExist(e))
      return this._notExistParameterId.getValue(e);
    const i = this._model.parameters.count + this._notExistParameterId.getSize();
    return this._notExistParameterId.setValue(e, i), this._notExistParameterValues.appendKey(i), i;
  }
  /**
   * パラメータの個数の取得
   * @return パラメータの個数
   */
  getParameterCount() {
    return this._model.parameters.count;
  }
  /**
   * パラメータの種類の取得
   * @param parameterIndex パラメータのインデックス
   * @return csmParameterType_Normal -> 通常のパラメータ
   *          csmParameterType_BlendShape -> ブレンドシェイプパラメータ
   */
  getParameterType(e) {
    return this._model.parameters.types[e];
  }
  /**
   * パラメータの最大値の取得
   * @param parameterIndex パラメータのインデックス
   * @return パラメータの最大値
   */
  getParameterMaximumValue(e) {
    return this._model.parameters.maximumValues[e];
  }
  /**
   * パラメータの最小値の取得
   * @param parameterIndex パラメータのインデックス
   * @return パラメータの最小値
   */
  getParameterMinimumValue(e) {
    return this._model.parameters.minimumValues[e];
  }
  /**
   * パラメータのデフォルト値の取得
   * @param parameterIndex パラメータのインデックス
   * @return パラメータのデフォルト値
   */
  getParameterDefaultValue(e) {
    return this._model.parameters.defaultValues[e];
  }
  /**
   * 指定したパラメータindexのIDを取得
   *
   * @param parameterIndex パラメータのインデックス
   * @returns パラメータID
   */
  getParameterId(e) {
    return F.getIdManager().getId(
      this._model.parameters.ids[e]
    );
  }
  /**
   * パラメータの値の取得
   * @param parameterIndex    パラメータのインデックス
   * @return パラメータの値
   */
  getParameterValueByIndex(e) {
    return this._notExistParameterValues.isExist(e) ? this._notExistParameterValues.getValue(e) : (ce(
      0 <= e && e < this.getParameterCount()
    ), this._parameterValues[e]);
  }
  /**
   * パラメータの値の取得
   * @param parameterId    パラメータのID
   * @return パラメータの値
   */
  getParameterValueById(e) {
    const t = this.getParameterIndex(e);
    return this.getParameterValueByIndex(t);
  }
  /**
   * パラメータの値の設定
   * @param parameterIndex パラメータのインデックス
   * @param value パラメータの値
   * @param weight 重み
   */
  setParameterValueByIndex(e, t, i = 1) {
    if (this._notExistParameterValues.isExist(e)) {
      this._notExistParameterValues.setValue(
        e,
        i == 1 ? t : this._notExistParameterValues.getValue(e) * (1 - i) + t * i
      );
      return;
    }
    ce(
      0 <= e && e < this.getParameterCount()
    ), this._model.parameters.maximumValues[e] < t && (t = this._model.parameters.maximumValues[e]), this._model.parameters.minimumValues[e] > t && (t = this._model.parameters.minimumValues[e]), this._parameterValues[e] = i == 1 ? t : this._parameterValues[e] = this._parameterValues[e] * (1 - i) + t * i;
  }
  /**
   * パラメータの値の設定
   * @param parameterId パラメータのID
   * @param value パラメータの値
   * @param weight 重み
   */
  setParameterValueById(e, t, i = 1) {
    const r = this.getParameterIndex(e);
    this.setParameterValueByIndex(r, t, i);
  }
  /**
   * パラメータの値の加算(index)
   * @param parameterIndex パラメータインデックス
   * @param value 加算する値
   * @param weight 重み
   */
  addParameterValueByIndex(e, t, i = 1) {
    this.setParameterValueByIndex(
      e,
      this.getParameterValueByIndex(e) + t * i
    );
  }
  /**
   * パラメータの値の加算(id)
   * @param parameterId パラメータＩＤ
   * @param value 加算する値
   * @param weight 重み
   */
  addParameterValueById(e, t, i = 1) {
    const r = this.getParameterIndex(e);
    this.addParameterValueByIndex(r, t, i);
  }
  /**
   * パラメータの値の乗算
   * @param parameterId パラメータのID
   * @param value 乗算する値
   * @param weight 重み
   */
  multiplyParameterValueById(e, t, i = 1) {
    const r = this.getParameterIndex(e);
    this.multiplyParameterValueByIndex(r, t, i);
  }
  /**
   * パラメータの値の乗算
   * @param parameterIndex パラメータのインデックス
   * @param value 乗算する値
   * @param weight 重み
   */
  multiplyParameterValueByIndex(e, t, i = 1) {
    this.setParameterValueByIndex(
      e,
      this.getParameterValueByIndex(e) * (1 + (t - 1) * i)
    );
  }
  /**
   * Drawableのインデックスの取得
   * @param drawableId DrawableのID
   * @return Drawableのインデックス
   */
  getDrawableIndex(e) {
    const t = this._model.drawables.count;
    for (let i = 0; i < t; ++i)
      if (this._drawableIds.at(i) == e)
        return i;
    return -1;
  }
  /**
   * Drawableの個数の取得
   * @return drawableの個数
   */
  getDrawableCount() {
    return this._model.drawables.count;
  }
  /**
   * DrawableのIDを取得する
   * @param drawableIndex Drawableのインデックス
   * @return drawableのID
   */
  getDrawableId(e) {
    const t = this._model.drawables.ids;
    return F.getIdManager().getId(t[e]);
  }
  /**
   * Drawableの描画順リストの取得
   * @return Drawableの描画順リスト
   */
  getDrawableRenderOrders() {
    return this._model.drawables.renderOrders;
  }
  /**
   * @deprecated
   * 関数名が誤っていたため、代替となる getDrawableTextureIndex を追加し、この関数は非推奨となりました。
   *
   * Drawableのテクスチャインデックスリストの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableのテクスチャインデックスリスト
   */
  getDrawableTextureIndices(e) {
    return this.getDrawableTextureIndex(e);
  }
  /**
   * Drawableのテクスチャインデックスの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableのテクスチャインデックス
   */
  getDrawableTextureIndex(e) {
    return this._model.drawables.textureIndices[e];
  }
  /**
   * DrawableのVertexPositionsの変化情報の取得
   *
   * 直近のCubismModel.update関数でDrawableの頂点情報が変化したかを取得する。
   *
   * @param   drawableIndex   Drawableのインデックス
   * @retval  true    Drawableの頂点情報が直近のCubismModel.update関数で変化した
   * @retval  false   Drawableの頂点情報が直近のCubismModel.update関数で変化していない
   */
  getDrawableDynamicFlagVertexPositionsDidChange(e) {
    const t = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasVertexPositionsDidChangeBit(
      t[e]
    );
  }
  /**
   * Drawableの頂点インデックスの個数の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点インデックスの個数
   */
  getDrawableVertexIndexCount(e) {
    return this._model.drawables.indexCounts[e];
  }
  /**
   * Drawableの頂点の個数の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点の個数
   */
  getDrawableVertexCount(e) {
    return this._model.drawables.vertexCounts[e];
  }
  /**
   * Drawableの頂点リストの取得
   * @param drawableIndex drawableのインデックス
   * @return drawableの頂点リスト
   */
  getDrawableVertices(e) {
    return this.getDrawableVertexPositions(e);
  }
  /**
   * Drawableの頂点インデックスリストの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点インデックスリスト
   */
  getDrawableVertexIndices(e) {
    return this._model.drawables.indices[e];
  }
  /**
   * Drawableの頂点リストの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点リスト
   */
  getDrawableVertexPositions(e) {
    return this._model.drawables.vertexPositions[e];
  }
  /**
   * Drawableの頂点のUVリストの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点UVリスト
   */
  getDrawableVertexUvs(e) {
    return this._model.drawables.vertexUvs[e];
  }
  /**
   * Drawableの不透明度の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの不透明度
   */
  getDrawableOpacity(e) {
    return this._model.drawables.opacities[e];
  }
  /**
   * Drawableの乗算色の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの乗算色(RGBA)
   * スクリーン色はRGBAで取得されるが、Aは必ず0
   */
  getDrawableMultiplyColor(e) {
    const t = this._model.drawables.multiplyColors, i = e * 4, r = new q();
    return r.r = t[i], r.g = t[i + 1], r.b = t[i + 2], r.a = t[i + 3], r;
  }
  /**
   * Drawableのスクリーン色の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableのスクリーン色(RGBA)
   * スクリーン色はRGBAで取得されるが、Aは必ず0
   */
  getDrawableScreenColor(e) {
    const t = this._model.drawables.screenColors, i = e * 4, r = new q();
    return r.r = t[i], r.g = t[i + 1], r.b = t[i + 2], r.a = t[i + 3], r;
  }
  /**
   * Drawableの親パーツのインデックスの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの親パーツのインデックス
   */
  getDrawableParentPartIndex(e) {
    return this._model.drawables.parentPartIndices[e];
  }
  /**
   * Drawableのブレンドモードを取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableのブレンドモード
   */
  getDrawableBlendMode(e) {
    const t = this._model.drawables.constantFlags;
    return Live2DCubismCore.Utils.hasBlendAdditiveBit(
      t[e]
    ) ? ye.CubismBlendMode_Additive : Live2DCubismCore.Utils.hasBlendMultiplicativeBit(
      t[e]
    ) ? ye.CubismBlendMode_Multiplicative : ye.CubismBlendMode_Normal;
  }
  /**
   * Drawableのマスクの反転使用の取得
   *
   * Drawableのマスク使用時の反転設定を取得する。
   * マスクを使用しない場合は無視される。
   *
   * @param drawableIndex Drawableのインデックス
   * @return Drawableの反転設定
   */
  getDrawableInvertedMaskBit(e) {
    const t = this._model.drawables.constantFlags;
    return Live2DCubismCore.Utils.hasIsInvertedMaskBit(
      t[e]
    );
  }
  /**
   * Drawableのクリッピングマスクリストの取得
   * @return Drawableのクリッピングマスクリスト
   */
  getDrawableMasks() {
    return this._model.drawables.masks;
  }
  /**
   * Drawableのクリッピングマスクの個数リストの取得
   * @return Drawableのクリッピングマスクの個数リスト
   */
  getDrawableMaskCounts() {
    return this._model.drawables.maskCounts;
  }
  /**
   * クリッピングマスクの使用状態
   *
   * @return true クリッピングマスクを使用している
   * @return false クリッピングマスクを使用していない
   */
  isUsingMasking() {
    for (let e = 0; e < this._model.drawables.count; ++e)
      if (!(this._model.drawables.maskCounts[e] <= 0))
        return !0;
    return !1;
  }
  /**
   * Drawableの表示情報を取得する
   *
   * @param drawableIndex Drawableのインデックス
   * @return true Drawableが表示
   * @return false Drawableが非表示
   */
  getDrawableDynamicFlagIsVisible(e) {
    const t = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasIsVisibleBit(t[e]);
  }
  /**
   * DrawableのDrawOrderの変化情報の取得
   *
   * 直近のCubismModel.update関数でdrawableのdrawOrderが変化したかを取得する。
   * drawOrderはartMesh上で指定する0から1000の情報
   * @param drawableIndex drawableのインデックス
   * @return true drawableの不透明度が直近のCubismModel.update関数で変化した
   * @return false drawableの不透明度が直近のCubismModel.update関数で変化している
   */
  getDrawableDynamicFlagVisibilityDidChange(e) {
    const t = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasVisibilityDidChangeBit(
      t[e]
    );
  }
  /**
   * Drawableの不透明度の変化情報の取得
   *
   * 直近のCubismModel.update関数でdrawableの不透明度が変化したかを取得する。
   *
   * @param drawableIndex drawableのインデックス
   * @return true Drawableの不透明度が直近のCubismModel.update関数で変化した
   * @return false Drawableの不透明度が直近のCubismModel.update関数で変化してない
   */
  getDrawableDynamicFlagOpacityDidChange(e) {
    const t = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasOpacityDidChangeBit(
      t[e]
    );
  }
  /**
   * Drawableの描画順序の変化情報の取得
   *
   * 直近のCubismModel.update関数でDrawableの描画の順序が変化したかを取得する。
   *
   * @param drawableIndex Drawableのインデックス
   * @return true Drawableの描画の順序が直近のCubismModel.update関数で変化した
   * @return false Drawableの描画の順序が直近のCubismModel.update関数で変化してない
   */
  getDrawableDynamicFlagRenderOrderDidChange(e) {
    const t = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasRenderOrderDidChangeBit(
      t[e]
    );
  }
  /**
   * Drawableの乗算色・スクリーン色の変化情報の取得
   *
   * 直近のCubismModel.update関数でDrawableの乗算色・スクリーン色が変化したかを取得する。
   *
   * @param drawableIndex Drawableのインデックス
   * @return true Drawableの乗算色・スクリーン色が直近のCubismModel.update関数で変化した
   * @return false Drawableの乗算色・スクリーン色が直近のCubismModel.update関数で変化してない
   */
  getDrawableDynamicFlagBlendColorDidChange(e) {
    const t = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasBlendColorDidChangeBit(
      t[e]
    );
  }
  /**
   * 保存されたパラメータの読み込み
   */
  loadParameters() {
    this._savedParameters && this._parameterValues.set(this._savedParameters);
  }
  /**
   * 初期化する
   */
  initialize() {
    ce(this._model);
    const e = () => {
      this._parameterValues = this._model.parameters.values, this._partOpacities = this._model.parts.opacities, this._parameterMaximumValues = this._model.parameters.maximumValues, this._parameterMinimumValues = this._model.parameters.minimumValues;
    };
    e(), this._releaseCoreViews = pn(this._model, e);
    {
      const i = this._model.parameters.ids, r = this._model.parameters.count;
      this._parameterIds.prepareCapacity(r);
      for (let a = 0; a < r; ++a)
        this._parameterIds.pushBack(F.getIdManager().getId(i[a])), this._parameterIndexById.set(i[a], a);
    }
    const t = this._model.parts.count;
    {
      const i = this._model.parts.ids;
      this._partIds.prepareCapacity(t);
      for (let r = 0; r < t; ++r)
        this._partIds.pushBack(F.getIdManager().getId(i[r])), this._partIndexById.set(i[r], r);
      this._userPartMultiplyColors.prepareCapacity(t), this._userPartScreenColors.prepareCapacity(t), this._partChildDrawables.prepareCapacity(t);
    }
    {
      const i = this._model.drawables.ids, r = this._model.drawables.count;
      this._userMultiplyColors.prepareCapacity(r), this._userScreenColors.prepareCapacity(r), this._userCullings.prepareCapacity(r);
      const a = new yn(
        !1,
        !1
      );
      for (let n = 0; n < t; ++n) {
        const o = new q(
          1,
          1,
          1,
          1
        ), l = new q(
          0,
          0,
          0,
          1
        ), u = new ds(
          !1,
          o
        ), h = new ds(
          !1,
          l
        );
        this._userPartMultiplyColors.pushBack(u), this._userPartScreenColors.pushBack(h), this._partChildDrawables.pushBack(new w()), this._partChildDrawables.at(n).prepareCapacity(r);
      }
      for (let n = 0; n < r; ++n) {
        const o = new q(
          1,
          1,
          1,
          1
        ), l = new q(
          0,
          0,
          0,
          1
        ), u = new cs(
          !1,
          o
        ), h = new cs(
          !1,
          l
        );
        this._drawableIds.pushBack(
          F.getIdManager().getId(i[n])
        ), this._userMultiplyColors.pushBack(u), this._userScreenColors.pushBack(h), this._userCullings.pushBack(a);
        const c = this.getDrawableParentPartIndex(n);
        c >= 0 && this._partChildDrawables.at(c).pushBack(n);
      }
    }
  }
  /**
   * コンストラクタ
   * @param model モデル
   */
  constructor(e) {
    this._model = e, this._drawableGeometryRevisions = new Float64Array(e.drawables.count), this._parameterValues = null, this._parameterMaximumValues = null, this._parameterMinimumValues = null, this._partOpacities = null, this._savedParameters = null, this._parameterIds = new w(), this._drawableIds = new w(), this._partIds = new w(), this._isOverwrittenModelMultiplyColors = !1, this._isOverwrittenModelScreenColors = !1, this._isOverwrittenCullings = !1, this._modelOpacity = 1, this._userMultiplyColors = new w(), this._userScreenColors = new w(), this._userCullings = new w(), this._userPartMultiplyColors = new w(), this._userPartScreenColors = new w(), this._partChildDrawables = new w(), this._notExistPartId = new de(), this._notExistParameterId = new de(), this._notExistParameterValues = new de(), this._notExistPartOpacities = new de();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._drawableBounds = null, this._releaseCoreViews?.(), this._releaseCoreViews = null, this._model.release(), this._model = null;
  }
  _notExistPartOpacities;
  // 存在していないパーツの不透明度のリスト
  _notExistPartId;
  // 存在していないパーツIDのリスト
  _notExistParameterValues;
  // 存在していないパラメータの値のリスト
  _notExistParameterId;
  // 存在していないパラメータIDのリスト
  _savedParameters;
  // 保存されたパラメータ
  _isOverwrittenModelMultiplyColors;
  // SDK上でモデル全体の乗算色を上書きするか判定するフラグ
  _isOverwrittenModelScreenColors;
  // SDK上でモデル全体のスクリーン色を上書きするか判定するフラグ
  _userMultiplyColors;
  // Drawableごとに設定する乗算色と上書きフラグを管理するリスト
  _userScreenColors;
  // Drawableごとに設定するスクリーン色と上書きフラグを管理するリスト
  _userPartScreenColors;
  // Part 乗算色の配列
  _userPartMultiplyColors;
  // Part スクリーン色の配列
  _partChildDrawables;
  // Partの子DrawableIndexの配列
  _model;
  // モデル
  _parameterValues;
  // パラメータの値のリスト
  _parameterMaximumValues;
  // パラメータの最大値のリスト
  _parameterMinimumValues;
  // パラメータの最小値のリスト
  _partOpacities;
  // パーツの不透明度のリスト
  _modelOpacity;
  // モデルの不透明度
  _parameterIds;
  _partIds;
  _drawableIds;
  _isOverwrittenCullings;
  // モデルのカリング設定をすべて上書きするか？
  _userCullings;
  // カリング設定の配列
}
var ms;
((s) => {
  s.CubismModel = Qr;
})(ms || (ms = {}));
class Ot {
  /**
   * コンストラクタ
   * @param x 左端X座標
   * @param y 上端Y座標
   * @param w 幅
   * @param h 高さ
   */
  constructor(e, t, i, r) {
    this.x = e, this.y = t, this.width = i, this.height = r;
  }
  /**
   * 矩形中央のX座標を取得する
   */
  getCenterX() {
    return this.x + 0.5 * this.width;
  }
  /**
   * 矩形中央のY座標を取得する
   */
  getCenterY() {
    return this.y + 0.5 * this.height;
  }
  /**
   * 右側のX座標を取得する
   */
  getRight() {
    return this.x + this.width;
  }
  /**
   * 下端のY座標を取得する
   */
  getBottom() {
    return this.y + this.height;
  }
  /**
   * 矩形に値をセットする
   * @param r 矩形のインスタンス
   */
  setRect(e) {
    this.x = e.x, this.y = e.y, this.width = e.width, this.height = e.height;
  }
  /**
   * 矩形中央を軸にして縦横を拡縮する
   * @param w 幅方向に拡縮する量
   * @param h 高さ方向に拡縮する量
   */
  expand(e, t) {
    this.x -= e, this.y -= t, this.width += e * 2, this.height += t * 2;
  }
  x;
  // 左端X座標
  y;
  // 上端Y座標
  width;
  // 幅
  height;
  // 高さ
}
var gs;
((s) => {
  s.csmRect = Ot;
})(gs || (gs = {}));
class Zt {
  /**
   * レンダラのインスタンスを生成して取得する
   *
   * @return レンダラのインスタンス
   */
  static create() {
    return null;
  }
  /**
   * レンダラのインスタンスを解放する
   */
  static delete(e) {
  }
  /**
   * レンダラの初期化処理を実行する
   * 引数に渡したモデルからレンダラの初期化処理に必要な情報を取り出すことができる
   * @param model モデルのインスタンス
   */
  initialize(e) {
    this._model = e;
  }
  /**
   * モデルを描画する
   */
  drawModel() {
    this.getModel() != null && (this.saveProfile(), this.doDrawModel(), this.restoreProfile());
  }
  /**
   * 描画元がGL状態境界を明示的に管理する場合の高速描画。
   * 通常のSDK利用者はdrawModel()を使用すること。
   */
  drawModelWithoutStatePreservation() {
    this.getModel() != null && this.doDrawModel();
  }
  /**
   * Model-View-Projection 行列をセットする
   * 配列は複製されるので、元の配列は外で破棄して良い
   * @param matrix44 Model-View-Projection 行列
   */
  setMvpMatrix(e) {
    this._mvpMatrix4x4.setMatrix(e.getArray());
  }
  /**
   * Model-View-Projection 行列を取得する
   * @return Model-View-Projection 行列
   */
  getMvpMatrix() {
    return this._mvpMatrix4x4;
  }
  /**
   * モデルの色をセットする
   * 各色0.0~1.0の間で指定する（1.0が標準の状態）
   * @param red 赤チャンネルの値
   * @param green 緑チャンネルの値
   * @param blue 青チャンネルの値
   * @param alpha αチャンネルの値
   */
  setModelColor(e, t, i, r) {
    e < 0 ? e = 0 : e > 1 && (e = 1), t < 0 ? t = 0 : t > 1 && (t = 1), i < 0 ? i = 0 : i > 1 && (i = 1), r < 0 ? r = 0 : r > 1 && (r = 1), this._modelColor.r = e, this._modelColor.g = t, this._modelColor.b = i, this._modelColor.a = r;
  }
  /**
   * モデルの色を取得する
   * 各色0.0~1.0の間で指定する(1.0が標準の状態)
   *
   * @return RGBAのカラー情報
   */
  getModelColor() {
    return this.getModelColorInto(new q());
  }
  /**
   * モデルの色を指定されたカラーへコピーする。
   * 描画ループ内で一時オブジェクトを再利用するために使用する。
   *
   * @param target コピー先
   * @return コピー先
   */
  getModelColorInto(e) {
    return e.r = this._modelColor.r, e.g = this._modelColor.g, e.b = this._modelColor.b, e.a = this._modelColor.a, e;
  }
  /**
   * 透明度を考慮したモデルの色を計算する。
   *
   * @param opacity 透明度
   *
   * @return RGBAのカラー情報
   */
  getModelColorWithOpacity(e) {
    const t = this.getModelColor();
    return t.a *= e, this.isPremultipliedAlpha() && (t.r *= t.a, t.g *= t.a, t.b *= t.a), t;
  }
  /**
   * 乗算済みαの有効・無効をセットする
   * 有効にするならtrue、無効にするならfalseをセットする
   */
  setIsPremultipliedAlpha(e) {
    this._isPremultipliedAlpha = e;
  }
  /**
   * 乗算済みαの有効・無効を取得する
   * @return true 乗算済みのα有効
   * @return false 乗算済みのα無効
   */
  isPremultipliedAlpha() {
    return this._isPremultipliedAlpha;
  }
  /**
   * カリング（片面描画）の有効・無効をセットする。
   * 有効にするならtrue、無効にするならfalseをセットする
   */
  setIsCulling(e) {
    this._isCulling = e;
  }
  /**
   * カリング（片面描画）の有効・無効を取得する。
   * @return true カリング有効
   * @return false カリング無効
   */
  isCulling() {
    return this._isCulling;
  }
  /**
   * テクスチャの異方性フィルタリングのパラメータをセットする
   * パラメータ値の影響度はレンダラの実装に依存する
   * @param n パラメータの値
   */
  setAnisotropy(e) {
    this._anisotropy = e;
  }
  /**
   * テクスチャの異方性フィルタリングのパラメータをセットする
   * @return 異方性フィルタリングのパラメータ
   */
  getAnisotropy() {
    return this._anisotropy;
  }
  /**
   * レンダリングするモデルを取得する
   * @return レンダリングするモデル
   */
  getModel() {
    return this._model;
  }
  /**
   * マスク描画の方式を変更する。
   * falseの場合、マスクを1枚のテクスチャに分割してレンダリングする（デフォルト）
   * 高速だが、マスク個数の上限が36に限定され、質も荒くなる
   * trueの場合、パーツ描画の前にその都度必要なマスクを描き直す
   * レンダリング品質は高いが描画処理負荷は増す
   * @param high 高精細マスクに切り替えるか？
   */
  useHighPrecisionMask(e) {
    this._useHighPrecisionMask = e;
  }
  /**
   * マスクの描画方式を取得する
   * @return true 高精細方式
   * @return false デフォルト
   */
  isUsingHighPrecisionMask() {
    return this._useHighPrecisionMask;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._isCulling = !1, this._isPremultipliedAlpha = !1, this._anisotropy = 0, this._model = null, this._modelColor = new q(), this._useHighPrecisionMask = !1, this._mvpMatrix4x4 = new ee(), this._mvpMatrix4x4.loadIdentity();
  }
  /**
   * レンダラが保持する静的なリソースを開放する
   */
  static staticRelease;
  _mvpMatrix4x4;
  // Model-View-Projection 行列
  _modelColor;
  // モデル自体のカラー（RGBA）
  _isCulling;
  // カリングが有効ならtrue
  _isPremultipliedAlpha;
  // 乗算済みαならtrue
  _anisotropy;
  // テクスチャの異方性フィルタリングのパラメータ
  _model;
  // レンダリング対象のモデル
  _useHighPrecisionMask;
  // falseの場合、マスクを纏めて描画する trueの場合、マスクはパーツ描画ごとに書き直す
}
var ye = /* @__PURE__ */ ((s) => (s[s.CubismBlendMode_Normal = 0] = "CubismBlendMode_Normal", s[s.CubismBlendMode_Additive = 1] = "CubismBlendMode_Additive", s[s.CubismBlendMode_Multiplicative = 2] = "CubismBlendMode_Multiplicative", s))(ye || {});
class q {
  /**
   * コンストラクタ
   */
  constructor(e = 1, t = 1, i = 1, r = 1) {
    this.r = e, this.g = t, this.b = i, this.a = r;
  }
  r;
  // 赤チャンネル
  g;
  // 緑チャンネル
  b;
  // 青チャンネル
  a;
  // αチャンネル
}
class xn {
  /**
   * 引数付きコンストラクタ
   */
  constructor(e, t) {
    this._clippingIdList = e, this._clippingIdCount = t, this._allClippedDrawRect = new Ot(), this._layoutBounds = new Ot(), this._clippedDrawableIndexList = [], this._matrixForMask = new ee(), this._matrixForDraw = new ee(), this._bufferIndex = 0;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._layoutBounds != null && (this._layoutBounds = null), this._allClippedDrawRect != null && (this._allClippedDrawRect = null), this._clippedDrawableIndexList != null && (this._clippedDrawableIndexList = null);
  }
  /**
   * このマスクにクリップされる描画オブジェクトを追加する
   *
   * @param drawableIndex クリッピング対象に追加する描画オブジェクトのインデックス
   */
  addClippedDrawable(e) {
    this._clippedDrawableIndexList.push(e);
  }
  _isUsing;
  // 現在の描画状態でマスクの準備が必要ならtrue
  _clippingIdList;
  // クリッピングマスクのIDリスト
  _clippingIdCount;
  // クリッピングマスクの数
  _layoutChannelIndex;
  // RGBAのいずれのチャンネルにこのクリップを配置するか（0:R, 1:G, 2:B, 3:A）
  _layoutBounds;
  // マスク用チャンネルのどの領域にマスクを入れるか（View座標-1~1, UVは0~1に直す）
  _allClippedDrawRect;
  // このクリッピングで、クリッピングされるすべての描画オブジェクトの囲み矩形（毎回更新）
  _matrixForMask;
  // マスクの位置計算結果を保持する行列
  _matrixForDraw;
  // 描画オブジェクトの位置計算結果を保持する行列
  _clippedDrawableIndexList;
  // このマスクにクリップされる描画オブジェクトのリスト
  _bufferIndex;
  // このマスクが割り当てられるレンダーテクスチャ（フレームバッファ）やカラーバッファのインデックス
}
var ps;
((s) => {
  s.CubismBlendMode = ye, s.CubismRenderer = Zt, s.CubismTextureColor = q;
})(ps || (ps = {}));
class Ut {
  static parseJsonObject(e, t) {
    return Object.keys(e).forEach((i) => {
      if (typeof e[i] == "boolean") {
        const r = !!e[i];
        t.put(i, new he(r));
      } else if (typeof e[i] == "string") {
        const r = String(e[i]);
        t.put(i, new Ge(r));
      } else if (typeof e[i] == "number") {
        const r = Number(e[i]);
        t.put(i, new zt(r));
      } else e[i] instanceof Array ? t.put(
        i,
        Ut.parseJsonArray(e[i])
      ) : e[i] instanceof Object ? t.put(
        i,
        Ut.parseJsonObject(e[i], new qe())
      ) : e[i] == null ? t.put(i, new Xe()) : t.put(i, e[i]);
    }), t;
  }
  static parseJsonArray(e) {
    const t = new Vi();
    return Object.keys(e).forEach((i) => {
      if (typeof Number(i) == "number")
        if (typeof e[i] == "boolean") {
          const a = !!e[i];
          t.add(new he(a));
        } else if (typeof e[i] == "string") {
          const a = String(e[i]);
          t.add(new Ge(a));
        } else if (typeof e[i] == "number") {
          const a = Number(e[i]);
          t.add(new zt(a));
        } else e[i] instanceof Array ? t.add(this.parseJsonArray(e[i])) : e[i] instanceof Object ? t.add(this.parseJsonObject(e[i], new qe())) : e[i] == null ? t.add(new Xe()) : t.add(e[i]);
      else if (e[i] instanceof Array)
        t.add(this.parseJsonArray(e[i]));
      else if (e[i] instanceof Object)
        t.add(this.parseJsonObject(e[i], new qe()));
      else if (e[i] == null)
        t.add(new Xe());
      else {
        const a = Array(e[i]);
        for (let n = 0; n < a.length; n++)
          t.add(a[n]);
      }
    }), t;
  }
}
const Nt = "Error: type mismatch", bn = "Error: index out of bounds";
let $ = class ge {
  /**
   * コンストラクタ
   */
  constructor() {
  }
  /**
   * 要素を文字列型で返す(string)
   */
  getRawString(e, t) {
    return this.getString(e, t);
  }
  /**
   * 要素を数値型で返す(number)
   */
  toInt(e = 0) {
    return e;
  }
  /**
   * 要素を数値型で返す(number)
   */
  toFloat(e = 0) {
    return e;
  }
  /**
   * 要素を真偽値で返す(boolean)
   */
  toBoolean(e = !1) {
    return e;
  }
  /**
   * サイズを返す
   */
  getSize() {
    return 0;
  }
  /**
   * 要素を配列で返す(Value[])
   */
  getArray(e = null) {
    return e;
  }
  /**
   * 要素をコンテナで返す(array)
   */
  getVector(e = new w()) {
    return e;
  }
  /**
   * 要素をマップで返す(csmMap<csmString, Value>)
   */
  getMap(e) {
    return e;
  }
  /**
   * 添字演算子[index]
   */
  getValueByIndex(e) {
    return ge.errorValue.setErrorNotForClientCall(
      Nt
    );
  }
  /**
   * 添字演算子[string | csmString]
   */
  getValueByString(e) {
    return ge.nullValue.setErrorNotForClientCall(
      Nt
    );
  }
  /**
   * マップのキー一覧をコンテナで返す
   *
   * @return マップのキーの一覧
   */
  getKeys() {
    return ge.dummyKeys;
  }
  /**
   * Valueの種類がエラー値ならtrue
   */
  isError() {
    return !1;
  }
  /**
   * Valueの種類がnullならtrue
   */
  isNull() {
    return !1;
  }
  /**
   * Valueの種類が真偽値ならtrue
   */
  isBool() {
    return !1;
  }
  /**
   * Valueの種類が数値型ならtrue
   */
  isFloat() {
    return !1;
  }
  /**
   * Valueの種類が文字列ならtrue
   */
  isString() {
    return !1;
  }
  /**
   * Valueの種類が配列ならtrue
   */
  isArray() {
    return !1;
  }
  /**
   * Valueの種類がマップ型ならtrue
   */
  isMap() {
    return !1;
  }
  equals(e) {
    return !1;
  }
  /**
   * Valueの値が静的ならtrue、静的なら解放しない
   */
  isStatic() {
    return !1;
  }
  /**
   * Valueにエラー値をセットする
   */
  setErrorNotForClientCall(e) {
    return nt.errorValue;
  }
  /**
   * 初期化用メソッド
   */
  static staticInitializeNotForClientCall() {
    he.trueValue = new he(!0), he.falseValue = new he(!1), ge.errorValue = new nt("ERROR", !0), ge.nullValue = new Xe(), ge.dummyKeys = new w();
  }
  /**
   * リリース用メソッド
   */
  static staticReleaseNotForClientCall() {
    he.trueValue = null, he.falseValue = null, ge.errorValue = null, ge.nullValue = null, ge.dummyKeys = null;
  }
  _stringBuffer;
  // 文字列バッファ
  static dummyKeys;
  // ダミーキー
  static errorValue;
  // 一時的な返り値として返すエラー。 CubismFramework::Disposeするまではdeleteしない
  static nullValue;
  // 明示的に連想配列をany型で指定
};
class H {
  /**
   * コンストラクタ
   */
  constructor(e, t) {
    this._error = null, this._lineCount = 0, this._root = null, e != null && this.parseBytes(e, t, this._parseCallback);
  }
  /**
   * バイトデータから直接ロードしてパースする
   *
   * @param buffer バッファ
   * @param size バッファサイズ
   * @return CubismJsonクラスのインスタンス。失敗したらNULL
   */
  static create(e, t) {
    const i = new H();
    return i.parseBytes(
      e,
      t,
      i._parseCallback
    ) ? i : (H.delete(i), null);
  }
  /**
   * パースしたJSONオブジェクトの解放処理
   *
   * @param instance CubismJsonクラスのインスタンス
   */
  static delete(e) {
  }
  /**
   * パースしたJSONのルート要素を返す
   */
  getRoot() {
    return this._root;
  }
  /**
   *  UnicodeのバイナリをStringに変換
   *
   * @param buffer 変換するバイナリデータ
   * @return 変換後の文字列
   */
  static arrayBufferToString(e) {
    const t = new Uint8Array(e);
    let i = "";
    for (let r = 0, a = t.length; r < a; ++r)
      i += "%" + this.pad(t[r].toString(16));
    return i = decodeURIComponent(i), i;
  }
  /**
   * エンコード、パディング
   */
  static pad(e) {
    return e.length < 2 ? "0" + e : e;
  }
  /**
   * JSONのパースを実行する
   * @param buffer    パース対象のデータバイト
   * @param size      データバイトのサイズ
   * return true : 成功
   * return false: 失敗
   */
  parseBytes(e, t, i) {
    const r = new Array(1), a = H.arrayBufferToString(e);
    if (i == null ? this._root = this.parseValue(a, t, 0, r) : this._root = i(JSON.parse(a), new qe()), this._error) {
      let n = "\0";
      return n = "Json parse error : @line " + (this._lineCount + 1) + `
`, this._root = new Ge(n), re("{0}", this._root.getRawString()), !1;
    } else if (this._root == null)
      return this._root = new nt(new ae(this._error), !1), !1;
    return !0;
  }
  /**
   * パース時のエラー値を返す
   */
  getParseError() {
    return this._error;
  }
  /**
   * ルート要素の次の要素がファイルの終端だったらtrueを返す
   */
  checkEndOfFile() {
    return this._root.getArray()[1].equals("EOF");
  }
  /**
   * JSONエレメントからValue(float,String,Value*,Array,null,true,false)をパースする
   * エレメントの書式に応じて内部でParseString(), ParseObject(), ParseArray()を呼ぶ
   *
   * @param   buffer      JSONエレメントのバッファ
   * @param   length      パースする長さ
   * @param   begin       パースを開始する位置
   * @param   outEndPos   パース終了時の位置
   * @return      パースから取得したValueオブジェクト
   */
  parseValue(e, t, i, r) {
    if (this._error) return null;
    let a = null, n = i, o;
    for (; n < t; n++)
      switch (e[n]) {
        case "-":
        case ".":
        case "0":
        case "1":
        case "2":
        case "3":
        case "4":
        case "5":
        case "6":
        case "7":
        case "8":
        case "9": {
          const u = new Array(1);
          return o = Sn(e.slice(n), u), r[0] = e.indexOf(u[0]), new zt(o);
        }
        case '"':
          return new Ge(
            this.parseString(e, t, n + 1, r)
          );
        // \"の次の文字から
        case "[":
          return a = this.parseArray(e, t, n + 1, r), a;
        case "{":
          return a = this.parseObject(e, t, n + 1, r), a;
        case "n":
          return n + 3 < t ? (a = new Xe(), r[0] = n + 4) : this._error = "parse null", a;
        case "t":
          return n + 3 < t ? (a = he.trueValue, r[0] = n + 4) : this._error = "parse true", a;
        case "f":
          return n + 4 < t ? (a = he.falseValue, r[0] = n + 5) : this._error = "illegal ',' position", a;
        case ",":
          return this._error = "illegal ',' position", null;
        case "]":
          return r[0] = n, null;
        case `
`:
          this._lineCount++;
      }
    return this._error = "illegal end of value", null;
  }
  /**
   * 次の「"」までの文字列をパースする。
   *
   * @param   string  ->  パース対象の文字列
   * @param   length  ->  パースする長さ
   * @param   begin   ->  パースを開始する位置
   * @param  outEndPos   ->  パース終了時の位置
   * @return      パースした文F字列要素
   */
  parseString(e, t, i, r) {
    if (this._error)
      return null;
    if (!e)
      return this._error = "string is null", null;
    let a = i, n, o;
    const l = new ae("");
    let u = i;
    for (; a < t; a++)
      switch (n = e[a], n) {
        case '"':
          return r[0] = a + 1, l.append(e.slice(u), a - u), l.s;
        // falls through
        case "//":
          if (a++, a - 1 > u && l.append(e.slice(u), a - u), u = a + 1, a < t)
            switch (o = e[a], o) {
              case "\\":
                l.expansion(1, "\\");
                break;
              case '"':
                l.expansion(1, '"');
                break;
              case "/":
                l.expansion(1, "/");
                break;
              case "b":
                l.expansion(1, "\b");
                break;
              case "f":
                l.expansion(1, "\f");
                break;
              case "n":
                l.expansion(1, `
`);
                break;
              case "r":
                l.expansion(1, "\r");
                break;
              case "t":
                l.expansion(1, "	");
                break;
              case "u":
                this._error = "parse string/unicord escape not supported";
                break;
            }
          else
            this._error = "parse string/escape error";
      }
    return this._error = "parse string/illegal end", null;
  }
  /**
   * JSONのオブジェクトエレメントをパースしてValueオブジェクトを返す
   *
   * @param buffer    JSONエレメントのバッファ
   * @param length    パースする長さ
   * @param begin     パースを開始する位置
   * @param outEndPos パース終了時の位置
   * @return パースから取得したValueオブジェクト
   */
  parseObject(e, t, i, r) {
    if (this._error)
      return null;
    if (!e)
      return this._error = "buffer is null", null;
    const a = new qe();
    let n = "", o = i, l = "";
    const u = Array(1);
    let h = !1;
    for (; o < t; o++) {
      e: for (; o < t; o++)
        switch (l = e[o], l) {
          case '"':
            if (n = this.parseString(e, t, o + 1, u), this._error)
              return null;
            o = u[0], h = !0;
            break e;
          //-- loopから出る
          case "}":
            return r[0] = o + 1, a;
          // 空
          case ":":
            this._error = "illegal ':' position";
            break;
          case `
`:
            this._lineCount++;
        }
      if (!h)
        return this._error = "key not found", null;
      h = !1;
      e: for (; o < t; o++)
        switch (l = e[o], l) {
          case ":":
            h = !0, o++;
            break e;
          case "}":
            this._error = "illegal '}' position";
            break;
          // falls through
          case `
`:
            this._lineCount++;
        }
      if (!h)
        return this._error = "':' not found", null;
      const c = this.parseValue(e, t, o, u);
      if (this._error)
        return null;
      o = u[0], a.put(n, c);
      e: for (; o < t; o++)
        switch (l = e[o], l) {
          case ",":
            break e;
          case "}":
            return r[0] = o + 1, a;
          // 正常終了
          case `
`:
            this._lineCount++;
        }
    }
    return this._error = "illegal end of perseObject", null;
  }
  /**
   * 次の「"」までの文字列をパースする。
   * @param buffer    JSONエレメントのバッファ
   * @param length    パースする長さ
   * @param begin     パースを開始する位置
   * @param outEndPos パース終了時の位置
   * @return パースから取得したValueオブジェクト
   */
  parseArray(e, t, i, r) {
    if (this._error)
      return null;
    if (!e)
      return this._error = "buffer is null", null;
    let a = new Vi(), n = i, o;
    const l = new Array(1);
    for (; n < t; n++) {
      const u = this.parseValue(e, t, n, l);
      if (this._error)
        return null;
      n = l[0], u && a.add(u);
      e: for (; n < t; n++)
        switch (o = e[n], o) {
          case ",":
            break e;
          case "]":
            return r[0] = n + 1, a;
          // 終了
          case `
`:
            ++this._lineCount;
        }
    }
    return a = void 0, this._error = "illegal end of parseObject", null;
  }
  _parseCallback = Ut.parseJsonObject;
  // パース時に使う処理のコールバック関数
  _error;
  // パース時のエラー
  _lineCount;
  // エラー報告に用いる行数カウント
  _root;
  // パースされたルート要素
}
class zt extends $ {
  /**
   * コンストラクタ
   */
  constructor(e) {
    super(), this._value = e;
  }
  /**
   * Valueの種類が数値型ならtrue
   */
  isFloat() {
    return !0;
  }
  /**
   * 要素を文字列で返す(csmString型)
   */
  getString(e, t) {
    return this._value = parseFloat("\0"), this._stringBuffer = "\0", this._stringBuffer;
  }
  /**
   * 要素を数値型で返す(number)
   */
  toInt(e = 0) {
    return parseInt(this._value.toString());
  }
  /**
   * 要素を数値型で返す(number)
   */
  toFloat(e = 0) {
    return this._value;
  }
  equals(e) {
    return typeof e == "number" ? Math.round(e) ? !1 : e == this._value : !1;
  }
  _value;
  // JSON要素の値
}
class he extends $ {
  /**
   * Valueの種類が真偽値ならtrue
   */
  isBool() {
    return !0;
  }
  /**
   * 要素を真偽値で返す(boolean)
   */
  toBoolean(e = !1) {
    return this._boolValue;
  }
  /**
   * 要素を文字列で返す(csmString型)
   */
  getString(e, t) {
    return this._stringBuffer = this._boolValue ? "true" : "false", this._stringBuffer;
  }
  equals(e) {
    return typeof e == "boolean" ? e == this._boolValue : !1;
  }
  /**
   * Valueの値が静的ならtrue, 静的なら解放しない
   */
  isStatic() {
    return !0;
  }
  /**
   * 引数付きコンストラクタ
   */
  constructor(e) {
    super(), this._boolValue = e;
  }
  static trueValue;
  // true
  static falseValue;
  // false
  _boolValue;
  // JSON要素の値
}
class Ge extends $ {
  constructor(e) {
    super(), typeof e == "string" && (this._stringBuffer = e), e instanceof ae && (this._stringBuffer = e.s);
  }
  /**
   * Valueの種類が文字列ならtrue
   */
  isString() {
    return !0;
  }
  /**
   * 要素を文字列で返す(csmString型)
   */
  getString(e, t) {
    return this._stringBuffer;
  }
  equals(e) {
    return typeof e == "string" ? this._stringBuffer == e : e instanceof ae ? this._stringBuffer == e.s : !1;
  }
}
class nt extends Ge {
  /**
   * Valueの値が静的ならtrue、静的なら解放しない
   */
  isStatic() {
    return this._isStatic;
  }
  /**
   * エラー情報をセットする
   */
  setErrorNotForClientCall(e) {
    return this._stringBuffer = e, this;
  }
  /**
   * 引数付きコンストラクタ
   */
  constructor(e, t) {
    typeof e == "string" ? super(e) : super(e), this._isStatic = t;
  }
  /**
   * Valueの種類がエラー値ならtrue
   */
  isError() {
    return !0;
  }
  _isStatic;
  // 静的なValueかどうか
}
class Xe extends $ {
  /**
   * Valueの種類がNULL値ならtrue
   */
  isNull() {
    return !0;
  }
  /**
   * 要素を文字列で返す(csmString型)
   */
  getString(e, t) {
    return this._stringBuffer;
  }
  /**
   * Valueの値が静的ならtrue, 静的なら解放しない
   */
  isStatic() {
    return !0;
  }
  /**
   * Valueにエラー値をセットする
   */
  setErrorNotForClientCall(e) {
    return this._stringBuffer = e, nt.nullValue;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    super(), this._stringBuffer = "NullValue";
  }
}
class Vi extends $ {
  /**
   * コンストラクタ
   */
  constructor() {
    super(), this._array = new w();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    for (let e = this._array.begin(); e.notEqual(this._array.end()); e.preIncrement()) {
      let t = e.ptr();
      t && !t.isStatic() && (t = void 0, t = null);
    }
  }
  /**
   * Valueの種類が配列ならtrue
   */
  isArray() {
    return !0;
  }
  /**
   * 添字演算子[index]
   */
  getValueByIndex(e) {
    if (e < 0 || this._array.getSize() <= e)
      return $.errorValue.setErrorNotForClientCall(
        bn
      );
    const t = this._array.at(e);
    return t ?? $.nullValue;
  }
  /**
   * 添字演算子[string | csmString]
   */
  getValueByString(e) {
    return $.errorValue.setErrorNotForClientCall(
      Nt
    );
  }
  /**
   * 要素を文字列で返す(csmString型)
   */
  getString(e, t) {
    const i = t + `[
`;
    for (let r = this._array.begin(); r.notEqual(this._array.end()); r.increment()) {
      const a = r.ptr();
      this._stringBuffer += t + "" + a.getString(t + " ") + `
`;
    }
    return this._stringBuffer = i + t + `]
`, this._stringBuffer;
  }
  /**
   * 配列要素を追加する
   * @param v 追加する要素
   */
  add(e) {
    this._array.pushBack(e);
  }
  /**
   * 要素をコンテナで返す(csmVector<Value>)
   */
  getVector(e = null) {
    return this._array;
  }
  /**
   * 要素の数を返す
   */
  getSize() {
    return this._array.getSize();
  }
  _array;
  // JSON要素の値
}
class qe extends $ {
  /**
   * コンストラクタ
   */
  constructor() {
    super(), this._map = new de();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    const e = this._map.begin();
    for (; e.notEqual(this._map.end()); ) {
      let t = e.ptr().second;
      t && !t.isStatic() && (t = void 0, t = null), e.preIncrement();
    }
  }
  /**
   * Valueの値がMap型ならtrue
   */
  isMap() {
    return !0;
  }
  /**
   * 添字演算子[string | csmString]
   */
  getValueByString(e) {
    if (e instanceof ae) {
      const t = this._map.getValue(e.s);
      return t ?? $.nullValue;
    }
    for (let t = this._map.begin(); t.notEqual(this._map.end()); t.preIncrement())
      if (t.ptr().first == e)
        return t.ptr().second == null ? $.nullValue : t.ptr().second;
    return $.nullValue;
  }
  /**
   * 添字演算子[index]
   */
  getValueByIndex(e) {
    return $.errorValue.setErrorNotForClientCall(
      Nt
    );
  }
  /**
   * 要素を文字列で返す(csmString型)
   */
  getString(e, t) {
    this._stringBuffer = t + `{
`;
    const i = this._map.begin();
    for (; i.notEqual(this._map.end()); ) {
      const r = i.ptr().first, a = i.ptr().second;
      this._stringBuffer += t + " " + r + " : " + a.getString(t + "   ") + ` 
`, i.preIncrement();
    }
    return this._stringBuffer += t + `}
`, this._stringBuffer;
  }
  /**
   * 要素をMap型で返す
   */
  getMap(e) {
    return this._map;
  }
  /**
   * Mapに要素を追加する
   */
  put(e, t) {
    this._map.setValue(e, t);
  }
  /**
   * Mapからキーのリストを取得する
   */
  getKeys() {
    if (!this._keys) {
      this._keys = new w();
      const e = this._map.begin();
      for (; e.notEqual(this._map.end()); ) {
        const t = e.ptr().first;
        this._keys.pushBack(t), e.preIncrement();
      }
    }
    return this._keys;
  }
  /**
   * Mapの要素数を取得する
   */
  getSize() {
    return this._keys.getSize();
  }
  _map;
  // JSON要素の値
  _keys;
  // JSON要素の値
}
var fs;
((s) => {
  s.CubismJson = H, s.JsonArray = Vi, s.JsonBoolean = he, s.JsonError = nt, s.JsonFloat = zt, s.JsonMap = qe, s.JsonNullvalue = Xe, s.JsonString = Ge, s.Value = $;
})(fs || (fs = {}));
function Sn(s, e) {
  let t = 0;
  for (let r = 1; ; r++) {
    const a = s.slice(r - 1, r);
    if (a == "e" || a == "-" || a == "E")
      continue;
    const n = s.substring(0, r), o = Number(n);
    if (isNaN(o))
      break;
    t = r;
  }
  let i = parseFloat(s);
  return isNaN(i) && (i = NaN), e[0] = s.slice(t), i;
}
let ne = !1, De = !1, ke = null, He = null;
const et = Object.freeze({
  vertexOffset: 0,
  // メッシュ頂点のオフセット値
  vertexStep: 2
  // メッシュ頂点のステップ値
});
function tt(s) {
  s && (s = void 0);
}
class F {
  /**
   * Cubism FrameworkのAPIを使用可能にする。
   *  APIを実行する前に必ずこの関数を実行すること。
   *  一度準備が完了して以降は、再び実行しても内部処理がスキップされます。
   *
   * @param    option      Optionクラスのインスタンス
   *
   * @return   準備処理が完了したらtrueが返ります。
   */
  static startUp(e = null) {
    if (ne)
      return re("CubismFramework.startUp() is already done."), ne;
    if (ke = e, ke != null && Live2DCubismCore.Logging.csmSetLogFunction(ke.logFunction), ne = !0, ne) {
      const t = Live2DCubismCore.Version.csmGetVersion(), i = (t & 4278190080) >> 24, r = (t & 16711680) >> 16, a = t & 65535, n = t;
      re(
        "Live2D Cubism Core version: {0}.{1}.{2} ({3})",
        ("00" + i).slice(-2),
        ("00" + r).slice(-2),
        ("0000" + a).slice(-4),
        n
      );
    }
    return re("CubismFramework.startUp() is complete."), ne;
  }
  /**
   * StartUp()で初期化したCubismFrameworkの各パラメータをクリアします。
   * Dispose()したCubismFrameworkを再利用する際に利用してください。
   */
  static cleanUp() {
    ne = !1, De = !1, ke = null, He = null;
  }
  /**
   * Cubism Framework内のリソースを初期化してモデルを表示可能な状態にします。<br>
   *     再度Initialize()するには先にDispose()を実行する必要があります。
   *
   * @param memorySize 初期化時メモリ量 [byte(s)]
   *    複数モデル表示時などにモデルが更新されない際に使用してください。
   *    指定する際は必ず1024*1024*16 byte(16MB)以上の値を指定してください。
   *    それ以外はすべて1024*1024*16 byteに丸めます。
   */
  static initialize(e = 0) {
    if (ce(ne), !ne) {
      K("CubismFramework is not started.");
      return;
    }
    if (De) {
      K(
        "CubismFramework.initialize() skipped, already initialized."
      );
      return;
    }
    $.staticInitializeNotForClientCall(), He = new Zr(), Live2DCubismCore.Memory.initializeAmountOfMemory(e), De = !0, re("CubismFramework.initialize() is complete.");
  }
  /**
   * Cubism Framework内の全てのリソースを解放します。
   *      ただし、外部で確保されたリソースについては解放しません。
   *      外部で適切に破棄する必要があります。
   */
  static dispose() {
    if (ce(ne), !ne) {
      K("CubismFramework is not started.");
      return;
    }
    if (!De) {
      K("CubismFramework.dispose() skipped, not initialized.");
      return;
    }
    $.staticReleaseNotForClientCall(), He.release(), He = null, Zt.staticRelease(), De = !1, re("CubismFramework.dispose() is complete.");
  }
  /**
   * Cubism FrameworkのAPIを使用する準備が完了したかどうか
   * @return APIを使用する準備が完了していればtrueが返ります。
   */
  static isStarted() {
    return ne;
  }
  /**
   * Cubism Frameworkのリソース初期化がすでに行われているかどうか
   * @return リソース確保が完了していればtrueが返ります
   */
  static isInitialized() {
    return De;
  }
  /**
   * Core APIにバインドしたログ関数を実行する
   *
   * @praram message ログメッセージ
   */
  static coreLogFunction(e) {
    Live2DCubismCore.Logging.csmGetLogFunction() && Live2DCubismCore.Logging.csmGetLogFunction()(e);
  }
  /**
   * 現在のログ出力レベル設定の値を返す。
   *
   * @return  現在のログ出力レベル設定の値
   */
  static getLoggingLevel() {
    return ke != null ? ke.loggingLevel : 5;
  }
  /**
   * IDマネージャのインスタンスを取得する
   * @return CubismManagerクラスのインスタンス
   */
  static getIdManager() {
    return He;
  }
  /**
   * 静的クラスとして使用する
   * インスタンス化させない
   */
  constructor() {
  }
}
class Cn {
  logFunction;
  // ログ出力の関数オブジェクト
  loggingLevel;
  // ログ出力レベルの設定
}
var Le = /* @__PURE__ */ ((s) => (s[s.LogLevel_Verbose = 0] = "LogLevel_Verbose", s[s.LogLevel_Debug = 1] = "LogLevel_Debug", s[s.LogLevel_Info = 2] = "LogLevel_Info", s[s.LogLevel_Warning = 3] = "LogLevel_Warning", s[s.LogLevel_Error = 4] = "LogLevel_Error", s[s.LogLevel_Off = 5] = "LogLevel_Off", s))(Le || {}), _s;
((s) => {
  s.Constant = et, s.csmDelete = tt, s.CubismFramework = F;
})(_s || (_s = {}));
const Mn = (s, e, t) => {
  Di.print(s, "[CSM]" + e, t);
}, bt = (s, e, t) => {
  Mn(s, e + `
`, t);
}, ce = (s) => {
  console.assert(s);
};
let ot, re, K, X;
ot = (s, ...e) => {
  bt(Le.LogLevel_Debug, "[D]" + s, e);
}, re = (s, ...e) => {
  bt(Le.LogLevel_Info, "[I]" + s, e);
}, K = (s, ...e) => {
  bt(Le.LogLevel_Warning, "[W]" + s, e);
}, X = (s, ...e) => {
  bt(Le.LogLevel_Error, "[E]" + s, e);
};
class Di {
  /**
   * ログを出力する。第一引数にログレベルを設定する。
   * CubismFramework.initialize()時にオプションで設定されたログ出力レベルを下回る場合はログに出さない。
   *
   * @param logLevel ログレベルの設定
   * @param format 書式付き文字列
   * @param args 可変長引数
   */
  static print(e, t, i) {
    if (e < F.getLoggingLevel())
      return;
    const r = F.coreLogFunction;
    if (!r) return;
    const a = t.replace(/\{(\d+)\}/g, (n, o) => i[o]);
    r(a);
  }
  /**
   * データから指定した長さだけダンプ出力する。
   * CubismFramework.initialize()時にオプションで設定されたログ出力レベルを下回る場合はログに出さない。
   *
   * @param logLevel ログレベルの設定
   * @param data ダンプするデータ
   * @param length ダンプする長さ
   */
  static dumpBytes(e, t, i) {
    for (let r = 0; r < i; r++)
      r % 16 == 0 && r > 0 ? this.print(e, `
`) : r % 8 == 0 && r > 0 && this.print(e, "  "), this.print(e, "{0} ", [t[r] & 255]);
    this.print(e, `
`);
  }
  /**
   * private コンストラクタ
   */
  constructor() {
  }
}
var ys;
((s) => {
  s.CubismDebug = Di;
})(ys || (ys = {}));
class ea {
  /**
   * コンストラクタ
   * @param key Keyとしてセットする値
   * @param value Valueとしてセットする値
   */
  constructor(e, t) {
    this.first = e ?? null, this.second = t ?? null;
  }
  first;
  // keyとして用いる変数
  second;
  // valueとして用いる変数
}
class de {
  /**
   * 引数付きコンストラクタ
   * @param size 初期化時点で確保するサイズ
   */
  constructor(e) {
    e != null ? e < 1 ? (this._keyValues = [], this._dummyValue = null, this._size = 0) : (this._keyValues = new Array(e), this._size = e) : (this._keyValues = [], this._dummyValue = null, this._size = 0);
  }
  /**
   * デストラクタ
   */
  release() {
    this.clear();
  }
  /**
   * キーを追加する
   * @param key 新たに追加するキー
   */
  appendKey(e) {
    let t = -1;
    for (let i = 0; i < this._size; i++)
      if (this._keyValues[i].first == e) {
        t = i;
        break;
      }
    if (t != -1) {
      K("The key `{0}` is already append.", e);
      return;
    }
    this.prepareCapacity(this._size + 1, !1), this._keyValues[this._size] = new ea(e), this._size += 1;
  }
  /**
   * 添字演算子[key]のオーバーロード(get)
   * @param key 添字から特定されるValue値
   */
  getValue(e) {
    let t = -1;
    for (let i = 0; i < this._size; i++)
      if (this._keyValues[i].first == e) {
        t = i;
        break;
      }
    return t >= 0 ? this._keyValues[t].second : (this.appendKey(e), this._keyValues[this._size - 1].second);
  }
  /**
   * 添字演算子[key]のオーバーロード(set)
   * @param key 添字から特定されるValue値
   * @param value 代入するValue値
   */
  setValue(e, t) {
    let i = -1;
    for (let r = 0; r < this._size; r++)
      if (this._keyValues[r].first == e) {
        i = r;
        break;
      }
    i >= 0 ? this._keyValues[i].second = t : (this.appendKey(e), this._keyValues[this._size - 1].second = t);
  }
  /**
   * 引数で渡したKeyを持つ要素が存在するか
   * @param key 存在を確認するkey
   * @return true 引数で渡したkeyを持つ要素が存在する
   * @return false 引数で渡したkeyを持つ要素が存在しない
   */
  isExist(e) {
    for (let t = 0; t < this._size; t++)
      if (this._keyValues[t].first == e)
        return !0;
    return !1;
  }
  /**
   * keyValueのポインタを全て解放する
   */
  clear() {
    this._keyValues = void 0, this._keyValues = null, this._keyValues = [], this._size = 0;
  }
  /**
   * コンテナのサイズを取得する
   *
   * @return コンテナのサイズ
   */
  getSize() {
    return this._size;
  }
  /**
   * コンテナのキャパシティを確保する
   * @param newSize 新たなキャパシティ。引数の値が現在のサイズ未満の場合は何もしない。
   * @param fitToSize trueなら指定したサイズに合わせる。falseならサイズを2倍確保しておく。
   */
  prepareCapacity(e, t) {
    e > this._keyValues.length && (this._keyValues.length == 0 ? (!t && e < de.DefaultSize && (e = de.DefaultSize), this._keyValues.length = e) : (!t && e < this._keyValues.length * 2 && (e = this._keyValues.length * 2), this._keyValues.length = e));
  }
  /**
   * コンテナの先頭要素を返す
   */
  begin() {
    return new Ae(this, 0);
  }
  /**
   * コンテナの終端要素を返す
   */
  end() {
    return new Ae(
      this,
      this._size
    );
  }
  /**
   * コンテナから要素を削除する
   *
   * @param ite 削除する要素
   */
  erase(e) {
    const t = e._index;
    return t < 0 || this._size <= t ? e : (this._keyValues.splice(t, 1), --this._size, new Ae(
      this,
      t
    ));
  }
  /**
   * コンテナの値を32ビット符号付き整数型でダンプする
   */
  dumpAsInt() {
    for (let e = 0; e < this._size; e++)
      ot("{0} ,", this._keyValues[e]), ot(`
`);
  }
  static DefaultSize = 10;
  // コンテナの初期化のデフォルトサイズ
  _keyValues;
  // key-valueペアの配列
  _dummyValue;
  // 空の値を返す為のダミー
  _size;
  // コンテナの要素数
}
class Ae {
  /**
   * コンストラクタ
   */
  constructor(e, t) {
    this._map = e ?? new de(), this._index = t ?? 0;
  }
  /**
   * =演算子のオーバーロード
   */
  set(e) {
    return this._index = e._index, this._map = e._map, this;
  }
  /**
   * 前置き++演算子のオーバーロード
   */
  preIncrement() {
    return ++this._index, this;
  }
  /**
   * 前置き--演算子のオーバーロード
   */
  preDecrement() {
    return --this._index, this;
  }
  /**
   * 後置き++演算子のオーバーロード
   */
  increment() {
    return new Ae(this._map, this._index++);
  }
  /**
   * 後置き--演算子のオーバーロード
   */
  decrement() {
    const e = new Ae(this._map, this._index);
    return this._map = e._map, this._index = e._index, this;
  }
  /**
   * *演算子のオーバーロード
   */
  ptr() {
    return this._map._keyValues[this._index];
  }
  /**
   * !=演算
   */
  notEqual(e) {
    return this._index != e._index || this._map != e._map;
  }
  _index;
  // コンテナのインデックス値
  _map;
  // コンテナ
}
var xs;
((s) => {
  s.csmMap = de, s.csmPair = ea, s.iterator = Ae;
})(xs || (xs = {}));
class ta {
}
var bs;
((s) => {
  s.ICubismModelSetting = ta;
})(bs || (bs = {}));
var ia = /* @__PURE__ */ ((s) => (s[s.FrequestNode_Groups = 0] = "FrequestNode_Groups", s[s.FrequestNode_Moc = 1] = "FrequestNode_Moc", s[s.FrequestNode_Motions = 2] = "FrequestNode_Motions", s[s.FrequestNode_Expressions = 3] = "FrequestNode_Expressions", s[s.FrequestNode_Textures = 4] = "FrequestNode_Textures", s[s.FrequestNode_Physics = 5] = "FrequestNode_Physics", s[s.FrequestNode_Pose = 6] = "FrequestNode_Pose", s[s.FrequestNode_HitAreas = 7] = "FrequestNode_HitAreas", s))(ia || {});
class sa extends ta {
  /**
   * 引数付きコンストラクタ
   *
   * @param buffer    Model3Jsonをバイト配列として読み込んだデータバッファ
   * @param size      Model3Jsonのデータサイズ
   */
  constructor(e, t) {
    super(), this._json = H.create(e, t), this.getJson() && (this._jsonValue = new w(), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.groups)
    ), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.moc)
    ), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.motions)
    ), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.expressions)
    ), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.textures)
    ), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.physics)
    ), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.pose)
    ), this._jsonValue.pushBack(
      this.getJson().getRoot().getValueByString(this.hitAreas)
    ));
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    H.delete(this._json), this._jsonValue = null;
  }
  /**
   * CubismJsonオブジェクトを取得する
   *
   * @return CubismJson
   */
  getJson() {
    return this._json;
  }
  /**
   * Mocファイルの名前を取得する
   * @return Mocファイルの名前
   */
  getModelFileName() {
    return this.isExistModelFile() ? this._jsonValue.at(
      1
      /* FrequestNode_Moc */
    ).getRawString() : "";
  }
  /**
   * モデルが使用するテクスチャの数を取得する
   * テクスチャの数
   */
  getTextureCount() {
    return this.isExistTextureFiles() ? this._jsonValue.at(
      4
      /* FrequestNode_Textures */
    ).getSize() : 0;
  }
  /**
   * テクスチャが配置されたディレクトリの名前を取得する
   * @return テクスチャが配置されたディレクトリの名前
   */
  getTextureDirectory() {
    const t = this._jsonValue.at(
      4
      /* FrequestNode_Textures */
    ).getValueByIndex(0).getRawString().split("/"), i = t.length - 1;
    let r = "";
    for (let a = 0; a < i; a++)
      r += t[a], a < i - 1 && (r += "/");
    return r;
  }
  /**
   * モデルが使用するテクスチャの名前を取得する
   * @param index 配列のインデックス値
   * @return テクスチャの名前
   */
  getTextureFileName(e) {
    return this._jsonValue.at(
      4
      /* FrequestNode_Textures */
    ).getValueByIndex(e).getRawString();
  }
  /**
   * モデルに設定された当たり判定の数を取得する
   * @return モデルに設定された当たり判定の数
   */
  getHitAreasCount() {
    return this.isExistHitAreas() ? this._jsonValue.at(
      7
      /* FrequestNode_HitAreas */
    ).getSize() : 0;
  }
  /**
   * 当たり判定に設定されたIDを取得する
   *
   * @param index 配列のindex
   * @return 当たり判定に設定されたID
   */
  getHitAreaId(e) {
    return F.getIdManager().getId(
      this._jsonValue.at(
        7
        /* FrequestNode_HitAreas */
      ).getValueByIndex(e).getValueByString(this.id).getRawString()
    );
  }
  /**
   * 当たり判定に設定された名前を取得する
   * @param index 配列のインデックス値
   * @return 当たり判定に設定された名前
   */
  getHitAreaName(e) {
    return this._jsonValue.at(
      7
      /* FrequestNode_HitAreas */
    ).getValueByIndex(e).getValueByString(this.name).getRawString();
  }
  /**
   * 物理演算設定ファイルの名前を取得する
   * @return 物理演算設定ファイルの名前
   */
  getPhysicsFileName() {
    return this.isExistPhysicsFile() ? this._jsonValue.at(
      5
      /* FrequestNode_Physics */
    ).getRawString() : "";
  }
  /**
   * パーツ切り替え設定ファイルの名前を取得する
   * @return パーツ切り替え設定ファイルの名前
   */
  getPoseFileName() {
    return this.isExistPoseFile() ? this._jsonValue.at(
      6
      /* FrequestNode_Pose */
    ).getRawString() : "";
  }
  /**
   * 表情設定ファイルの数を取得する
   * @return 表情設定ファイルの数
   */
  getExpressionCount() {
    return this.isExistExpressionFile() ? this._jsonValue.at(
      3
      /* FrequestNode_Expressions */
    ).getSize() : 0;
  }
  /**
   * 表情設定ファイルを識別する名前（別名）を取得する
   * @param index 配列のインデックス値
   * @return 表情の名前
   */
  getExpressionName(e) {
    return this._jsonValue.at(
      3
      /* FrequestNode_Expressions */
    ).getValueByIndex(e).getValueByString(this.name).getRawString();
  }
  /**
   * 表情設定ファイルの名前を取得する
   * @param index 配列のインデックス値
   * @return 表情設定ファイルの名前
   */
  getExpressionFileName(e) {
    return this._jsonValue.at(
      3
      /* FrequestNode_Expressions */
    ).getValueByIndex(e).getValueByString(this.filePath).getRawString();
  }
  /**
   * モーショングループの数を取得する
   * @return モーショングループの数
   */
  getMotionGroupCount() {
    return this.isExistMotionGroups() ? this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getKeys().getSize() : 0;
  }
  /**
   * モーショングループの名前を取得する
   * @param index 配列のインデックス値
   * @return モーショングループの名前
   */
  getMotionGroupName(e) {
    return this.isExistMotionGroups() ? this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getKeys().at(e) : null;
  }
  /**
   * モーショングループに含まれるモーションの数を取得する
   * @param groupName モーショングループの名前
   * @return モーショングループの数
   */
  getMotionCount(e) {
    return this.isExistMotionGroupName(e) ? this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(e).getSize() : 0;
  }
  /**
   * グループ名とインデックス値からモーションファイル名を取得する
   * @param groupName モーショングループの名前
   * @param index     配列のインデックス値
   * @return モーションファイルの名前
   */
  getMotionFileName(e, t) {
    return this.isExistMotionGroupName(e) ? this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(e).getValueByIndex(t).getValueByString(this.filePath).getRawString() : "";
  }
  /**
   * モーションに対応するサウンドファイルの名前を取得する
   * @param groupName モーショングループの名前
   * @param index 配列のインデックス値
   * @return サウンドファイルの名前
   */
  getMotionSoundFileName(e, t) {
    return this.isExistMotionSoundFile(e, t) ? this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(e).getValueByIndex(t).getValueByString(this.soundPath).getRawString() : "";
  }
  /**
   * モーション開始時のフェードイン処理時間を取得する
   * @param groupName モーショングループの名前
   * @param index 配列のインデックス値
   * @return フェードイン処理時間[秒]
   */
  getMotionFadeInTimeValue(e, t) {
    return this.isExistMotionFadeIn(e, t) ? this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(e).getValueByIndex(t).getValueByString(this.fadeInTime).toFloat() : -1;
  }
  /**
   * モーション終了時のフェードアウト処理時間を取得する
   * @param groupName モーショングループの名前
   * @param index 配列のインデックス値
   * @return フェードアウト処理時間[秒]
   */
  getMotionFadeOutTimeValue(e, t) {
    return this.isExistMotionFadeOut(e, t) ? this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(e).getValueByIndex(t).getValueByString(this.fadeOutTime).toFloat() : -1;
  }
  /**
   * ユーザーデータのファイル名を取得する
   * @return ユーザーデータのファイル名
   */
  getUserDataFile() {
    return this.isExistUserDataFile() ? this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.userData).getRawString() : "";
  }
  /**
   * レイアウト情報を取得する
   * @param outLayoutMap csmMapクラスのインスタンス
   * @return true レイアウト情報が存在する
   * @return false レイアウト情報が存在しない
   */
  getLayoutMap(e) {
    const t = this.getJson().getRoot().getValueByString(this.layout).getMap();
    if (t == null)
      return !1;
    let i = !1;
    for (const r = t.begin(); r.notEqual(t.end()); r.preIncrement())
      e.setValue(r.ptr().first, r.ptr().second.toFloat()), i = !0;
    return i;
  }
  /**
   * 目パチに関連付けられたパラメータの数を取得する
   * @return 目パチに関連付けられたパラメータの数
   */
  getEyeBlinkParameterCount() {
    if (!this.isExistEyeBlinkParameters())
      return 0;
    let e = 0;
    for (let t = 0; t < this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).getSize(); t++) {
      const i = this._jsonValue.at(
        0
        /* FrequestNode_Groups */
      ).getValueByIndex(t);
      if (!(i.isNull() || i.isError()) && i.getValueByString(this.name).getRawString() == this.eyeBlink) {
        e = i.getValueByString(this.ids).getVector().getSize();
        break;
      }
    }
    return e;
  }
  /**
   * 目パチに関連付けられたパラメータのIDを取得する
   * @param index 配列のインデックス値
   * @return パラメータID
   */
  getEyeBlinkParameterId(e) {
    if (!this.isExistEyeBlinkParameters())
      return null;
    for (let t = 0; t < this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).getSize(); t++) {
      const i = this._jsonValue.at(
        0
        /* FrequestNode_Groups */
      ).getValueByIndex(t);
      if (!(i.isNull() || i.isError()) && i.getValueByString(this.name).getRawString() == this.eyeBlink)
        return F.getIdManager().getId(
          i.getValueByString(this.ids).getValueByIndex(e).getRawString()
        );
    }
    return null;
  }
  /**
   * リップシンクに関連付けられたパラメータの数を取得する
   * @return リップシンクに関連付けられたパラメータの数
   */
  getLipSyncParameterCount() {
    if (!this.isExistLipSyncParameters())
      return 0;
    let e = 0;
    for (let t = 0; t < this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).getSize(); t++) {
      const i = this._jsonValue.at(
        0
        /* FrequestNode_Groups */
      ).getValueByIndex(t);
      if (!(i.isNull() || i.isError()) && i.getValueByString(this.name).getRawString() == this.lipSync) {
        e = i.getValueByString(this.ids).getVector().getSize();
        break;
      }
    }
    return e;
  }
  /**
   * リップシンクに関連付けられたパラメータの数を取得する
   * @param index 配列のインデックス値
   * @return パラメータID
   */
  getLipSyncParameterId(e) {
    if (!this.isExistLipSyncParameters())
      return null;
    for (let t = 0; t < this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).getSize(); t++) {
      const i = this._jsonValue.at(
        0
        /* FrequestNode_Groups */
      ).getValueByIndex(t);
      if (!(i.isNull() || i.isError()) && i.getValueByString(this.name).getRawString() == this.lipSync)
        return F.getIdManager().getId(
          i.getValueByString(this.ids).getValueByIndex(e).getRawString()
        );
    }
    return null;
  }
  /**
   * モデルファイルのキーが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistModelFile() {
    const e = this._jsonValue.at(
      1
      /* FrequestNode_Moc */
    );
    return !e.isNull() && !e.isError();
  }
  /**
   * テクスチャファイルのキーが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistTextureFiles() {
    const e = this._jsonValue.at(
      4
      /* FrequestNode_Textures */
    );
    return !e.isNull() && !e.isError();
  }
  /**
   * 当たり判定のキーが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistHitAreas() {
    const e = this._jsonValue.at(
      7
      /* FrequestNode_HitAreas */
    );
    return !e.isNull() && !e.isError();
  }
  /**
   * 物理演算ファイルのキーが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistPhysicsFile() {
    const e = this._jsonValue.at(
      5
      /* FrequestNode_Physics */
    );
    return !e.isNull() && !e.isError();
  }
  /**
   * ポーズ設定ファイルのキーが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistPoseFile() {
    const e = this._jsonValue.at(
      6
      /* FrequestNode_Pose */
    );
    return !e.isNull() && !e.isError();
  }
  /**
   * 表情設定ファイルのキーが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistExpressionFile() {
    const e = this._jsonValue.at(
      3
      /* FrequestNode_Expressions */
    );
    return !e.isNull() && !e.isError();
  }
  /**
   * モーショングループのキーが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistMotionGroups() {
    const e = this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    );
    return !e.isNull() && !e.isError();
  }
  /**
   * 引数で指定したモーショングループのキーが存在するかどうかを確認する
   * @param groupName  グループ名
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistMotionGroupName(e) {
    const t = this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(e);
    return !t.isNull() && !t.isError();
  }
  /**
   * 引数で指定したモーションに対応するサウンドファイルのキーが存在するかどうかを確認する
   * @param groupName  グループ名
   * @param index 配列のインデックス値
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistMotionSoundFile(e, t) {
    const i = this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(e).getValueByIndex(t).getValueByString(this.soundPath);
    return !i.isNull() && !i.isError();
  }
  /**
   * 引数で指定したモーションに対応するフェードイン時間のキーが存在するかどうかを確認する
   * @param groupName  グループ名
   * @param index 配列のインデックス値
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistMotionFadeIn(e, t) {
    const i = this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(e).getValueByIndex(t).getValueByString(this.fadeInTime);
    return !i.isNull() && !i.isError();
  }
  /**
   * 引数で指定したモーションに対応するフェードアウト時間のキーが存在するかどうかを確認する
   * @param groupName  グループ名
   * @param index 配列のインデックス値
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistMotionFadeOut(e, t) {
    const i = this._jsonValue.at(
      2
      /* FrequestNode_Motions */
    ).getValueByString(e).getValueByIndex(t).getValueByString(this.fadeOutTime);
    return !i.isNull() && !i.isError();
  }
  /**
   * UserDataのファイル名が存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistUserDataFile() {
    const e = this.getJson().getRoot().getValueByString(this.fileReferences).getValueByString(this.userData);
    return !e.isNull() && !e.isError();
  }
  /**
   * 目ぱちに対応付けられたパラメータが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistEyeBlinkParameters() {
    if (this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).isNull() || this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).isError())
      return !1;
    for (let e = 0; e < this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).getSize(); ++e)
      if (this._jsonValue.at(
        0
        /* FrequestNode_Groups */
      ).getValueByIndex(e).getValueByString(this.name).getRawString() == this.eyeBlink)
        return !0;
    return !1;
  }
  /**
   * リップシンクに対応付けられたパラメータが存在するかどうかを確認する
   * @return true キーが存在する
   * @return false キーが存在しない
   */
  isExistLipSyncParameters() {
    if (this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).isNull() || this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).isError())
      return !1;
    for (let e = 0; e < this._jsonValue.at(
      0
      /* FrequestNode_Groups */
    ).getSize(); ++e)
      if (this._jsonValue.at(
        0
        /* FrequestNode_Groups */
      ).getValueByIndex(e).getValueByString(this.name).getRawString() == this.lipSync)
        return !0;
    return !1;
  }
  _json;
  _jsonValue;
  /**
   * Model3Jsonのキー文字列
   */
  version = "Version";
  fileReferences = "FileReferences";
  groups = "Groups";
  layout = "Layout";
  hitAreas = "HitAreas";
  moc = "Moc";
  textures = "Textures";
  physics = "Physics";
  pose = "Pose";
  expressions = "Expressions";
  motions = "Motions";
  userData = "UserData";
  name = "Name";
  filePath = "File";
  id = "Id";
  ids = "Ids";
  target = "Target";
  // Motions
  idle = "Idle";
  tapBody = "TapBody";
  pinchIn = "PinchIn";
  pinchOut = "PinchOut";
  shake = "Shake";
  flickHead = "FlickHead";
  parameter = "Parameter";
  soundPath = "Sound";
  fadeInTime = "FadeInTime";
  fadeOutTime = "FadeOutTime";
  // Layout
  centerX = "CenterX";
  centerY = "CenterY";
  x = "X";
  y = "Y";
  width = "Width";
  height = "Height";
  lipSync = "LipSync";
  eyeBlink = "EyeBlink";
  initParameter = "init_param";
  initPartsVisible = "init_parts_visible";
  val = "val";
}
var Ss;
((s) => {
  s.CubismModelSettingJson = sa, s.FrequestNode = ia;
})(Ss || (Ss = {}));
class pt {
  /**
   * インスタンスの作成
   */
  static create() {
    return new pt();
  }
  /**
   * インスタンスの破棄
   * @param instance 対象のCubismBreath
   */
  static delete(e) {
  }
  /**
   * 呼吸のパラメータの紐づけ
   * @param breathParameters 呼吸を紐づけたいパラメータのリスト
   */
  setParameters(e) {
    this._breathParameters = e;
  }
  /**
   * 呼吸に紐づいているパラメータの取得
   * @return 呼吸に紐づいているパラメータのリスト
   */
  getParameters() {
    return this._breathParameters;
  }
  /**
   * モデルのパラメータの更新
   * @param model 対象のモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   */
  updateParameters(e, t) {
    this._currentTime += t;
    const i = this._currentTime * 2 * Math.PI;
    for (let r = 0; r < this._breathParameters.getSize(); ++r) {
      const a = this._breathParameters.at(r);
      e.addParameterValueById(
        a.parameterId,
        a.offset + a.peak * Math.sin(i / a.cycle),
        a.weight
      );
    }
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._currentTime = 0;
  }
  _breathParameters;
  // 呼吸にひもづいているパラメータのリスト
  _currentTime;
  // 積算時間[秒]
}
class Rt {
  /**
   * コンストラクタ
   * @param parameterId   呼吸をひもづけるパラメータID
   * @param offset        呼吸を正弦波としたときの、波のオフセット
   * @param peak          呼吸を正弦波としたときの、波の高さ
   * @param cycle         呼吸を正弦波としたときの、波の周期
   * @param weight        パラメータへの重み
   */
  constructor(e, t, i, r, a) {
    this.parameterId = e ?? null, this.offset = t ?? 0, this.peak = i ?? 0, this.cycle = r ?? 0, this.weight = a ?? 0;
  }
  parameterId;
  // 呼吸をひもづけるパラメータID\
  offset;
  // 呼吸を正弦波としたときの、波のオフセット
  peak;
  // 呼吸を正弦波としたときの、波の高さ
  cycle;
  // 呼吸を正弦波としたときの、波の周期
  weight;
  // パラメータへの重み
}
var Cs;
((s) => {
  s.BreathParameterData = Rt, s.CubismBreath = pt;
})(Cs || (Cs = {}));
class Ye {
  /**
   * インスタンスを作成する
   * @param modelSetting モデルの設定情報
   * @return 作成されたインスタンス
   * @note 引数がNULLの場合、パラメータIDが設定されていない空のインスタンスを作成する。
   */
  static create(e = null) {
    return new Ye(e);
  }
  /**
   * インスタンスの破棄
   * @param eyeBlink 対象のCubismEyeBlink
   */
  static delete(e) {
  }
  /**
   * まばたきの間隔の設定
   * @param blinkingInterval まばたきの間隔の時間[秒]
   */
  setBlinkingInterval(e) {
    this._blinkingIntervalSeconds = e, this._blinkingIntervalMinimumSeconds = null, this._blinkingIntervalMaximumSeconds = null;
  }
  /** Configure a uniform interval range, matching Cubism for Unity inputs. */
  setBlinkingIntervalRange(e, t) {
    this._blinkingIntervalMinimumSeconds = Math.max(0, e), this._blinkingIntervalMaximumSeconds = Math.max(this._blinkingIntervalMinimumSeconds, t);
  }
  /**
   * まばたきのモーションの詳細設定
   * @param closing   まぶたを閉じる動作の所要時間[秒]
   * @param closed    まぶたを閉じている動作の所要時間[秒]
   * @param opening   まぶたを開く動作の所要時間[秒]
   */
  setBlinkingSetting(e, t, i) {
    this._closingSeconds = e, this._closedSeconds = t, this._openingSeconds = i;
  }
  /**
   * まばたきさせるパラメータIDのリストの設定
   * @param parameterIds パラメータのIDのリスト
   */
  setParameterIds(e) {
    this._parameterIds = e;
  }
  /**
   * まばたきさせるパラメータIDのリストの取得
   * @return パラメータIDのリスト
   */
  getParameterIds() {
    return this._parameterIds;
  }
  /**
   * モデルのパラメータの更新
   * @param model 対象のモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   */
  updateParameters(e, t, i = 1) {
    const r = this._blinkingState === 2 || this._blinkingState === 3 || this._blinkingState === 4;
    this._userTimeSeconds += t * (r ? Math.max(0, i) : 1);
    let a, n = 0;
    switch (this._blinkingState) {
      case 2:
        n = (this._userTimeSeconds - this._stateStartTimeSeconds) / this._closingSeconds, n >= 1 && (n = 1, this._blinkingState = 3, this._stateStartTimeSeconds = this._userTimeSeconds), a = 1 - n;
        break;
      case 3:
        n = (this._userTimeSeconds - this._stateStartTimeSeconds) / this._closedSeconds, n >= 1 && (this._blinkingState = 4, this._stateStartTimeSeconds = this._userTimeSeconds), a = 0;
        break;
      case 4:
        n = (this._userTimeSeconds - this._stateStartTimeSeconds) / this._openingSeconds, n >= 1 && (n = 1, this._blinkingState = 1, this._nextBlinkingTime = this.determinNextBlinkingTiming()), a = n;
        break;
      case 1:
        this._nextBlinkingTime < this._userTimeSeconds && (this._blinkingState = 2, this._stateStartTimeSeconds = this._userTimeSeconds), a = 1;
        break;
      default:
        this._blinkingState = 1, this._nextBlinkingTime = this.determinNextBlinkingTiming(), a = 1;
        break;
    }
    Ye.CloseIfZero || (a = -a);
    for (let l = 0; l < this._parameterIds.getSize(); ++l)
      e.setParameterValueById(this._parameterIds.at(l), a);
  }
  /**
   * コンストラクタ
   * @param modelSetting モデルの設定情報
   */
  constructor(e) {
    if (this._blinkingState = 0, this._nextBlinkingTime = 0, this._stateStartTimeSeconds = 0, this._blinkingIntervalSeconds = 4, this._blinkingIntervalMinimumSeconds = null, this._blinkingIntervalMaximumSeconds = null, this._closingSeconds = 0.1, this._closedSeconds = 0.05, this._openingSeconds = 0.15, this._userTimeSeconds = 0, this._parameterIds = new w(), e != null)
      for (let t = 0; t < e.getEyeBlinkParameterCount(); ++t)
        this._parameterIds.pushBack(e.getEyeBlinkParameterId(t));
  }
  /**
   * 次の瞬きのタイミングの決定
   *
   * @return 次のまばたきを行う時刻[秒]
   */
  determinNextBlinkingTiming() {
    const e = Math.random();
    return this._blinkingIntervalMinimumSeconds != null && this._blinkingIntervalMaximumSeconds != null ? this._userTimeSeconds + this._blinkingIntervalMinimumSeconds + e * (this._blinkingIntervalMaximumSeconds - this._blinkingIntervalMinimumSeconds) : this._userTimeSeconds + e * (2 * this._blinkingIntervalSeconds - 1);
  }
  _blinkingState;
  // 現在の状態
  _parameterIds;
  // 操作対象のパラメータのIDのリスト
  _nextBlinkingTime;
  // 次のまばたきの時刻[秒]
  _stateStartTimeSeconds;
  // 現在の状態が開始した時刻[秒]
  _blinkingIntervalSeconds;
  // まばたきの間隔[秒]
  _blinkingIntervalMinimumSeconds;
  _blinkingIntervalMaximumSeconds;
  _closingSeconds;
  // まぶたを閉じる動作の所要時間[秒]
  _closedSeconds;
  // まぶたを閉じている動作の所要時間[秒]
  _openingSeconds;
  // まぶたを開く動作の所要時間[秒]
  _userTimeSeconds;
  // デルタ時間の積算値[秒]
  /**
   * IDで指定された目のパラメータが、0のときに閉じるなら true 、1の時に閉じるなら false 。
   */
  static CloseIfZero = !0;
}
var rt = /* @__PURE__ */ ((s) => (s[s.EyeState_First = 0] = "EyeState_First", s[s.EyeState_Interval = 1] = "EyeState_Interval", s[s.EyeState_Closing = 2] = "EyeState_Closing", s[s.EyeState_Closed = 3] = "EyeState_Closed", s[s.EyeState_Opening = 4] = "EyeState_Opening", s))(rt || {}), Ms;
((s) => {
  s.CubismEyeBlink = Ye, s.EyeState = rt;
})(Ms || (Ms = {}));
const vn = 1e-3, li = 0.5, vs = "FadeInTime", Ps = "Link", Pn = "Groups", wn = "Id";
class lt {
  /**
   * インスタンスの作成
   * @param pose3json pose3.jsonのデータ
   * @param size pose3.jsonのデータのサイズ[byte]
   * @return 作成されたインスタンス
   */
  static create(e, t) {
    const i = H.create(e, t);
    if (!i)
      return null;
    const r = new lt(), a = i.getRoot();
    a.getValueByString(vs).isNull() || (r._fadeTimeSeconds = a.getValueByString(vs).toFloat(li), r._fadeTimeSeconds < 0 && (r._fadeTimeSeconds = li));
    const n = a.getValueByString(Pn), o = n.getSize();
    for (let l = 0; l < o; ++l) {
      const u = n.getValueByIndex(l), h = u.getSize();
      let c = 0;
      for (let d = 0; d < h; ++d) {
        const m = u.getValueByIndex(d), g = new ut(), p = F.getIdManager().getId(
          m.getValueByString(wn).getRawString()
        );
        if (g.partId = p, !m.getValueByString(Ps).isNull()) {
          const f = m.getValueByString(Ps), y = f.getSize();
          for (let S = 0; S < y; ++S) {
            const x = new ut(), b = F.getIdManager().getId(
              f.getValueByIndex(S).getString()
            );
            x.partId = b, g.link.pushBack(x);
          }
        }
        r._partGroups.pushBack(g.clone()), ++c;
      }
      r._partGroupCounts.pushBack(c);
    }
    return H.delete(i), r;
  }
  /**
   * インスタンスを破棄する
   * @param pose 対象のCubismPose
   */
  static delete(e) {
  }
  /**
   * モデルのパラメータの更新
   * @param model 対象のモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   */
  updateParameters(e, t) {
    e != this._lastModel && this.reset(e), this._lastModel = e, t < 0 && (t = 0);
    let i = 0;
    for (let r = 0; r < this._partGroupCounts.getSize(); r++) {
      const a = this._partGroupCounts.at(r);
      this.doFade(e, t, i, a), i += a;
    }
    this.copyPartOpacities(e);
  }
  /**
   * 表示を初期化
   * @param model 対象のモデル
   * @note 不透明度の初期値が0でないパラメータは、不透明度を１に設定する
   */
  reset(e) {
    let t = 0;
    for (let i = 0; i < this._partGroupCounts.getSize(); ++i) {
      const r = this._partGroupCounts.at(i);
      for (let a = t; a < t + r; ++a) {
        this._partGroups.at(a).initialize(e);
        const n = this._partGroups.at(a).partIndex, o = this._partGroups.at(a).parameterIndex;
        if (!(n < 0)) {
          e.setPartOpacityByIndex(n, a == t ? 1 : 0), e.setParameterValueByIndex(o, a == t ? 1 : 0);
          for (let l = 0; l < this._partGroups.at(a).link.getSize(); ++l)
            this._partGroups.at(a).link.at(l).initialize(e);
        }
      }
      t += r;
    }
  }
  /**
   * パーツの不透明度をコピー
   *
   * @param model 対象のモデル
   */
  copyPartOpacities(e) {
    for (let t = 0; t < this._partGroups.getSize(); ++t) {
      const i = this._partGroups.at(t);
      if (i.link.getSize() == 0)
        continue;
      const r = this._partGroups.at(t).partIndex, a = e.getPartOpacityByIndex(r);
      for (let n = 0; n < i.link.getSize(); ++n) {
        const l = i.link.at(n).partIndex;
        l < 0 || e.setPartOpacityByIndex(l, a);
      }
    }
  }
  /**
   * パーツのフェード操作を行う。
   * @param model 対象のモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   * @param beginIndex フェード操作を行うパーツグループの先頭インデックス
   * @param partGroupCount フェード操作を行うパーツグループの個数
   */
  doFade(e, t, i, r) {
    let a = -1, n = 1;
    const o = 0.5, l = 0.15;
    for (let u = i; u < i + r; ++u) {
      const h = this._partGroups.at(u).partIndex, c = this._partGroups.at(u).parameterIndex;
      if (e.getParameterValueByIndex(c) > vn) {
        if (a >= 0)
          break;
        if (a = u, this._fadeTimeSeconds == 0) {
          n = 1;
          continue;
        }
        n = e.getPartOpacityByIndex(h), n += t / this._fadeTimeSeconds, n > 1 && (n = 1);
      }
    }
    a < 0 && (a = 0, n = 1);
    for (let u = i; u < i + r; ++u) {
      const h = this._partGroups.at(u).partIndex;
      if (a == u)
        e.setPartOpacityByIndex(h, n);
      else {
        let c = e.getPartOpacityByIndex(h), d;
        n < o ? d = n * (o - 1) / o + 1 : d = (1 - n) * o / (1 - o), (1 - d) * (1 - n) > l && (d = 1 - l / (1 - n)), c > d && (c = d), e.setPartOpacityByIndex(h, c);
      }
    }
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._fadeTimeSeconds = li, this._lastModel = null, this._partGroups = new w(), this._partGroupCounts = new w();
  }
  _partGroups;
  // パーツグループ
  _partGroupCounts;
  // それぞれのパーツグループの個数
  _fadeTimeSeconds;
  // フェード時間[秒]
  _lastModel;
  // 前回操作したモデル
}
class ut {
  /**
   * コンストラクタ
   */
  constructor(e) {
    if (this.parameterIndex = 0, this.partIndex = 0, this.link = new w(), e != null) {
      this.partId = e.partId;
      for (const t = e.link.begin(); t.notEqual(e.link.end()); t.preIncrement())
        this.link.pushBack(t.ptr().clone());
    }
  }
  /**
   * =演算子のオーバーロード
   */
  assignment(e) {
    this.partId = e.partId;
    for (const t = e.link.begin(); t.notEqual(e.link.end()); t.preIncrement())
      this.link.pushBack(t.ptr().clone());
    return this;
  }
  /**
   * 初期化
   * @param model 初期化に使用するモデル
   */
  initialize(e) {
    this.parameterIndex = e.getParameterIndex(this.partId), this.partIndex = e.getPartIndex(this.partId), e.setParameterValueByIndex(this.parameterIndex, 1);
  }
  /**
   * オブジェクトのコピーを生成する
   */
  clone() {
    const e = new ut();
    e.partId = this.partId, e.parameterIndex = this.parameterIndex, e.partIndex = this.partIndex, e.link = new w();
    for (let t = this.link.begin(); t.notEqual(this.link.end()); t.increment())
      e.link.pushBack(t.ptr().clone());
    return e;
  }
  partId;
  // パーツID
  parameterIndex;
  // パラメータのインデックス
  partIndex;
  // パーツのインデックス
  link;
  // 連動するパラメータ
}
var ws;
((s) => {
  s.CubismPose = lt, s.PartData = ut;
})(ws || (ws = {}));
class ra extends ee {
  /**
   * コンストラクタ
   *
   * @param w 横幅
   * @param h 縦幅
   */
  constructor(e, t) {
    super(), this._width = e !== void 0 ? e : 0, this._height = t !== void 0 ? t : 0, this.setHeight(2);
  }
  /**
   * 横幅を設定
   *
   * @param w 横幅
   */
  setWidth(e) {
    const t = e / this._width, i = t;
    this.scale(t, i);
  }
  /**
   * 縦幅を設定
   * @param h 縦幅
   */
  setHeight(e) {
    const t = e / this._height, i = t;
    this.scale(t, i);
  }
  /**
   * 位置を設定
   *
   * @param x X軸の位置
   * @param y Y軸の位置
   */
  setPosition(e, t) {
    this.translate(e, t);
  }
  /**
   * 中心位置を設定
   *
   * @param x X軸の中心位置
   * @param y Y軸の中心位置
   *
   * @note widthかheightを設定したあとでないと、拡大率が正しく取得できないためずれる。
   */
  setCenterPosition(e, t) {
    this.centerX(e), this.centerY(t);
  }
  /**
   * 上辺の位置を設定する
   *
   * @param y 上辺のY軸位置
   */
  top(e) {
    this.setY(e);
  }
  /**
   * 下辺の位置を設定する
   *
   * @param y 下辺のY軸位置
   */
  bottom(e) {
    const t = this._height * this.getScaleY();
    this.translateY(e - t);
  }
  /**
   * 左辺の位置を設定
   *
   * @param x 左辺のX軸位置
   */
  left(e) {
    this.setX(e);
  }
  /**
   * 右辺の位置を設定
   *
   * @param x 右辺のX軸位置
   */
  right(e) {
    const t = this._width * this.getScaleX();
    this.translateX(e - t);
  }
  /**
   * X軸の中心位置を設定
   *
   * @param x X軸の中心位置
   */
  centerX(e) {
    const t = this._width * this.getScaleX();
    this.translateX(e - t / 2);
  }
  /**
   * X軸の位置を設定
   *
   * @param x X軸の位置
   */
  setX(e) {
    this.translateX(e);
  }
  /**
   * Y軸の中心位置を設定
   *
   * @param y Y軸の中心位置
   */
  centerY(e) {
    const t = this._height * this.getScaleY();
    this.translateY(e - t / 2);
  }
  /**
   * Y軸の位置を設定する
   *
   * @param y Y軸の位置
   */
  setY(e) {
    this.translateY(e);
  }
  /**
   * レイアウト情報から位置を設定
   *
   * @param layout レイアウト情報
   */
  setupFromLayout(e) {
    const t = "width", i = "height", n = "center_x", o = "center_y", u = "bottom", h = "left", c = "right";
    for (const d = e.begin(); d.notEqual(e.end()); d.preIncrement()) {
      const m = d.ptr().first, g = d.ptr().second;
      m == t ? this.setWidth(g) : m == i && this.setHeight(g);
    }
    for (const d = e.begin(); d.notEqual(e.end()); d.preIncrement()) {
      const m = d.ptr().first, g = d.ptr().second;
      m == "x" ? this.setX(g) : m == "y" ? this.setY(g) : m == n ? this.centerX(g) : m == o ? this.centerY(g) : m == "top" ? this.top(g) : m == u ? this.bottom(g) : m == h ? this.left(g) : m == c && this.right(g);
    }
  }
  _width;
  // 横幅
  _height;
  // 縦幅
}
var Bs;
((s) => {
  s.CubismModelMatrix = ra;
})(Bs || (Bs = {}));
class T {
  /**
   * コンストラクタ
   */
  constructor(e, t) {
    this.x = e, this.y = t, this.x = e ?? 0, this.y = t ?? 0;
  }
  x;
  y;
  /**
   * ベクトルの加算
   *
   * @param vector2 加算するベクトル値
   * @return 加算結果 ベクトル値
   */
  add(e) {
    const t = new T(0, 0);
    return t.x = this.x + e.x, t.y = this.y + e.y, t;
  }
  /**
   * ベクトルの減算
   *
   * @param vector2 減算するベクトル値
   * @return 減算結果 ベクトル値
   */
  substract(e) {
    const t = new T(0, 0);
    return t.x = this.x - e.x, t.y = this.y - e.y, t;
  }
  /**
   * ベクトルの乗算
   *
   * @param vector2 乗算するベクトル値
   * @return 乗算結果 ベクトル値
   */
  multiply(e) {
    const t = new T(0, 0);
    return t.x = this.x * e.x, t.y = this.y * e.y, t;
  }
  /**
   * ベクトルの乗算(スカラー)
   *
   * @param scalar 乗算するスカラー値
   * @return 乗算結果 ベクトル値
   */
  multiplyByScaler(e) {
    return new T(this.x * e, this.y * e);
  }
  /**
   * ベクトルの除算
   *
   * @param vector2 除算するベクトル値
   * @return 除算結果 ベクトル値
   */
  division(e) {
    const t = new T(0, 0);
    return t.x = this.x / e.x, t.y = this.y / e.y, t;
  }
  /**
   * ベクトルの除算(スカラー)
   *
   * @param scalar 除算するスカラー値
   * @return 除算結果 ベクトル値
   */
  divisionByScalar(e) {
    return new T(this.x / e, this.y / e);
  }
  /**
   * ベクトルの長さを取得する
   *
   * @return ベクトルの長さ
   */
  getLength() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }
  /**
   * ベクトルの距離の取得
   *
   * @param a 点
   * @return ベクトルの距離
   */
  getDistanceWith(e) {
    return Math.sqrt(
      (this.x - e.x) * (this.x - e.x) + (this.y - e.y) * (this.y - e.y)
    );
  }
  /**
   * ドット積の計算
   *
   * @param a 値
   * @return 結果
   */
  dot(e) {
    return this.x * e.x + this.y * e.y;
  }
  /**
   * 正規化の適用
   */
  normalize() {
    const e = Math.pow(this.x * this.x + this.y * this.y, 0.5);
    this.x = this.x / e, this.y = this.y / e;
  }
  /**
   * 等しさの確認（等しいか？）
   *
   * 値が等しいか？
   *
   * @param rhs 確認する値
   * @return true 値は等しい
   * @return false 値は等しくない
   */
  isEqual(e) {
    return this.x == e.x && this.y == e.y;
  }
  /**
   * 等しさの確認（等しくないか？）
   *
   * 値が等しくないか？
   *
   * @param rhs 確認する値
   * @return true 値は等しくない
   * @return false 値は等しい
   */
  isNotEqual(e) {
    return !this.isEqual(e);
  }
}
var Is;
((s) => {
  s.CubismVector2 = T;
})(Is || (Is = {}));
class I {
  static Epsilon = 1e-5;
  /**
   * 第一引数の値を最小値と最大値の範囲に収めた値を返す
   *
   * @param value 収められる値
   * @param min   範囲の最小値
   * @param max   範囲の最大値
   * @return 最小値と最大値の範囲に収めた値
   */
  static range(e, t, i) {
    return e < t ? e = t : e > i && (e = i), e;
  }
  /**
   * サイン関数の値を求める
   *
   * @param x 角度値（ラジアン）
   * @return サイン関数sin(x)の値
   */
  static sin(e) {
    return Math.sin(e);
  }
  /**
   * コサイン関数の値を求める
   *
   * @param x 角度値(ラジアン)
   * @return コサイン関数cos(x)の値
   */
  static cos(e) {
    return Math.cos(e);
  }
  /**
   * 値の絶対値を求める
   *
   * @param x 絶対値を求める値
   * @return 値の絶対値
   */
  static abs(e) {
    return Math.abs(e);
  }
  /**
   * 平方根(ルート)を求める
   * @param x -> 平方根を求める値
   * @return 値の平方根
   */
  static sqrt(e) {
    return Math.sqrt(e);
  }
  /**
   * 立方根を求める
   * @param x -> 立方根を求める値
   * @return 値の立方根
   */
  static cbrt(e) {
    if (e === 0)
      return e;
    let t = e;
    const i = t < 0;
    i && (t = -t);
    let r;
    return t === 1 / 0 ? r = 1 / 0 : (r = Math.exp(Math.log(t) / 3), r = (t / (r * r) + 2 * r) / 3), i ? -r : r;
  }
  /**
   * イージング処理されたサインを求める
   * フェードイン・アウト時のイージングに利用できる
   *
   * @param value イージングを行う値
   * @return イージング処理されたサイン値
   */
  static getEasingSine(e) {
    return e < 0 ? 0 : e > 1 ? 1 : 0.5 - 0.5 * this.cos(e * Math.PI);
  }
  /**
   * 大きい方の値を返す
   *
   * @param left 左辺の値
   * @param right 右辺の値
   * @return 大きい方の値
   */
  static max(e, t) {
    return e > t ? e : t;
  }
  /**
   * 小さい方の値を返す
   *
   * @param left  左辺の値
   * @param right 右辺の値
   * @return 小さい方の値
   */
  static min(e, t) {
    return e > t ? t : e;
  }
  /**
   * 角度値をラジアン値に変換する
   *
   * @param degrees   角度値
   * @return 角度値から変換したラジアン値
   */
  static degreesToRadian(e) {
    return e / 180 * Math.PI;
  }
  /**
   * ラジアン値を角度値に変換する
   *
   * @param radian    ラジアン値
   * @return ラジアン値から変換した角度値
   */
  static radianToDegrees(e) {
    return e * 180 / Math.PI;
  }
  /**
   * ２つのベクトルからラジアン値を求める
   *
   * @param from  始点ベクトル
   * @param to    終点ベクトル
   * @return ラジアン値から求めた方向ベクトル
   */
  static directionToRadian(e, t) {
    const i = Math.atan2(t.y, t.x), r = Math.atan2(e.y, e.x);
    let a = i - r;
    for (; a < -Math.PI; )
      a += Math.PI * 2;
    for (; a > Math.PI; )
      a -= Math.PI * 2;
    return a;
  }
  /**
   * ２つのベクトルから角度値を求める
   *
   * @param from  始点ベクトル
   * @param to    終点ベクトル
   * @return 角度値から求めた方向ベクトル
   */
  static directionToDegrees(e, t) {
    const i = this.directionToRadian(e, t);
    let r = this.radianToDegrees(i);
    return t.x - e.x > 0 && (r = -r), r;
  }
  /**
   * ラジアン値を方向ベクトルに変換する。
   *
   * @param totalAngle    ラジアン値
   * @return ラジアン値から変換した方向ベクトル
   */
  static radianToDirection(e) {
    const t = new T();
    return t.x = this.sin(e), t.y = this.cos(e), t;
  }
  /**
   * 三次方程式の三次項の係数が0になったときに補欠的に二次方程式の解をもとめる。
   * a * x^2 + b * x + c = 0
   *
   * @param   a -> 二次項の係数値
   * @param   b -> 一次項の係数値
   * @param   c -> 定数項の値
   * @return  二次方程式の解
   */
  static quadraticEquation(e, t, i) {
    return this.abs(e) < I.Epsilon ? this.abs(t) < I.Epsilon ? -i : -i / t : -(t + this.sqrt(t * t - 4 * e * i)) / (2 * e);
  }
  /**
   * カルダノの公式によってベジェのt値に該当する３次方程式の解を求める。
   * 重解になったときには0.0～1.0の値になる解を返す。
   *
   * a * x^3 + b * x^2 + c * x + d = 0
   *
   * @param   a -> 三次項の係数値
   * @param   b -> 二次項の係数値
   * @param   c -> 一次項の係数値
   * @param   d -> 定数項の値
   * @return  0.0～1.0の間にある解
   */
  static cardanoAlgorithmForBezier(e, t, i, r) {
    if (this.abs(e) < I.Epsilon)
      return this.range(this.quadraticEquation(t, i, r), 0, 1);
    const a = t / e, n = i / e, o = r / e, l = (3 * n - a * a) / 3, u = l / 3, h = (2 * a * a * a - 9 * a * n + 27 * o) / 27, c = h / 2, d = c * c + u * u * u, m = 0.5, g = m + 0.01;
    if (d < 0) {
      const x = -l / 3, b = x * x * x, M = this.sqrt(b), v = -h / (2 * M), R = this.range(v, -1, 1), L = Math.acos(R), z = 2 * this.cbrt(M), V = z * this.cos(L / 3) - a / 3;
      if (this.abs(V - m) < g)
        return this.range(V, 0, 1);
      const B = z * this.cos((L + 2 * Math.PI) / 3) - a / 3;
      if (this.abs(B - m) < g)
        return this.range(B, 0, 1);
      const _ = z * this.cos((L + 4 * Math.PI) / 3) - a / 3;
      return this.range(_, 0, 1);
    }
    if (d == 0) {
      let x;
      c < 0 ? x = this.cbrt(-c) : x = -this.cbrt(c);
      const b = 2 * x - a / 3;
      if (this.abs(b - m) < g)
        return this.range(b, 0, 1);
      const M = -x - a / 3;
      return this.range(M, 0, 1);
    }
    const p = this.sqrt(d), f = this.cbrt(p - c), y = this.cbrt(p + c), S = f - y - a / 3;
    return this.range(S, 0, 1);
  }
  /**
   * 浮動小数点の余りを求める。
   *
   * @param dividend 被除数（割られる値）
   * @param divisor 除数（割る値）
   * @returns 余り
   */
  static mod(e, t) {
    if (!isFinite(e) || t === 0 || isNaN(e) || isNaN(t))
      return console.warn(
        `divided: ${e}, divisor: ${t} mod() returns 'NaN'.`
      ), NaN;
    const i = Math.abs(e), r = Math.abs(t);
    let a = i - Math.floor(i / r) * r;
    return a *= Math.sign(e), a;
  }
  /**
   * コンストラクタ
   */
  constructor() {
  }
}
var Ts;
((s) => {
  s.CubismMath = I;
})(Ts || (Ts = {}));
const ui = 30, Es = 0.01;
class aa {
  /**
   * コンストラクタ
   */
  constructor() {
    this._faceTargetX = 0, this._faceTargetY = 0, this._faceX = 0, this._faceY = 0, this._faceVX = 0, this._faceVY = 0, this._lastTimeSeconds = 0, this._userTimeSeconds = 0;
  }
  /**
   * 更新処理
   */
  update(e) {
    this._userTimeSeconds += e;
    const i = 40 / 10 * 1 / ui;
    if (this._lastTimeSeconds == 0) {
      this._lastTimeSeconds = this._userTimeSeconds;
      return;
    }
    const r = (this._userTimeSeconds - this._lastTimeSeconds) * ui;
    this._lastTimeSeconds = this._userTimeSeconds;
    const n = 0.15 * ui, o = r * i / n, l = this._faceTargetX - this._faceX, u = this._faceTargetY - this._faceY;
    if (I.abs(l) <= Es && I.abs(u) <= Es)
      return;
    const h = I.sqrt(l * l + u * u), c = i * l / h, d = i * u / h;
    let m = c - this._faceVX, g = d - this._faceVY;
    const p = I.sqrt(m * m + g * g);
    (p < -o || p > o) && (m *= o / p, g *= o / p), this._faceVX += m, this._faceVY += g;
    {
      const f = 0.5 * (I.sqrt(o * o + 16 * o * h - 8 * o * h) - o), y = I.sqrt(
        this._faceVX * this._faceVX + this._faceVY * this._faceVY
      );
      y > f && (this._faceVX *= f / y, this._faceVY *= f / y);
    }
    this._faceX += this._faceVX, this._faceY += this._faceVY;
  }
  /**
   * X軸の顔の向きの値を取得
   *
   * @return X軸の顔の向きの値（-1.0 ~ 1.0）
   */
  getX() {
    return this._faceX;
  }
  /**
   * Y軸の顔の向きの値を取得
   *
   * @return Y軸の顔の向きの値（-1.0 ~ 1.0）
   */
  getY() {
    return this._faceY;
  }
  /**
   * 顔の向きの目標値を設定
   *
   * @param x X軸の顔の向きの値（-1.0 ~ 1.0）
   * @param y Y軸の顔の向きの値（-1.0 ~ 1.0）
   */
  set(e, t) {
    this._faceTargetX = e, this._faceTargetY = t;
  }
  _faceTargetX;
  // 顔の向きのX目標値（この値に近づいていく）
  _faceTargetY;
  // 顔の向きのY目標値（この値に近づいていく）
  _faceX;
  // 顔の向きX（-1.0 ~ 1.0）
  _faceY;
  // 顔の向きY（-1.0 ~ 1.0）
  _faceVX;
  // 顔の向きの変化速度X
  _faceVY;
  // 顔の向きの変化速度Y
  _lastTimeSeconds;
  // 最後の実行時間[秒]
  _userTimeSeconds;
  // デルタ時間の積算値[秒]
}
var Ls;
((s) => {
  s.CubismTargetPoint = aa;
})(Ls || (Ls = {}));
class na {
  /**
   * コンストラクタ
   */
  constructor() {
    this._autoDelete = !1, this._motion = null, this._available = !0, this._finished = !1, this._started = !1, this._startTimeSeconds = -1, this._fadeInStartTimeSeconds = 0, this._endTimeSeconds = -1, this._stateTimeSeconds = 0, this._stateWeight = 0, this._lastEventCheckSeconds = 0, this._motionQueueEntryHandle = this, this._fadeOutSeconds = 0, this._isTriggeredFadeOut = !1;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._autoDelete && this._motion && Qt.delete(this._motion);
  }
  /**
   * フェードアウト時間と開始判定の設定
   * @param fadeOutSeconds フェードアウトにかかる時間[秒]
   */
  setFadeOut(e) {
    this._fadeOutSeconds = e, this._isTriggeredFadeOut = !0;
  }
  /**
   * フェードアウトの開始
   * @param fadeOutSeconds フェードアウトにかかる時間[秒]
   * @param userTimeSeconds デルタ時間の積算値[秒]
   */
  startFadeOut(e, t) {
    const i = t + e;
    this._isTriggeredFadeOut = !0, (this._endTimeSeconds < 0 || i < this._endTimeSeconds) && (this._endTimeSeconds = i);
  }
  /**
   * モーションの終了の確認
   *
   * @return true モーションが終了した
   * @return false 終了していない
   */
  isFinished() {
    return this._finished;
  }
  /**
   * モーションの開始の確認
   * @return true モーションが開始した
   * @return false 開始していない
   */
  isStarted() {
    return this._started;
  }
  /**
   * モーションの開始時刻の取得
   * @return モーションの開始時刻[秒]
   */
  getStartTime() {
    return this._startTimeSeconds;
  }
  /**
   * フェードインの開始時刻の取得
   * @return フェードインの開始時刻[秒]
   */
  getFadeInStartTime() {
    return this._fadeInStartTimeSeconds;
  }
  /**
   * フェードインの終了時刻の取得
   * @return フェードインの終了時刻の取得
   */
  getEndTime() {
    return this._endTimeSeconds;
  }
  /**
   * モーションの開始時刻の設定
   * @param startTime モーションの開始時刻
   */
  setStartTime(e) {
    this._startTimeSeconds = e;
  }
  /**
   * フェードインの開始時刻の設定
   * @param startTime フェードインの開始時刻[秒]
   */
  setFadeInStartTime(e) {
    this._fadeInStartTimeSeconds = e;
  }
  /**
   * フェードインの終了時刻の設定
   * @param endTime フェードインの終了時刻[秒]
   */
  setEndTime(e) {
    this._endTimeSeconds = e;
  }
  /**
   * モーションの終了の設定
   * @param f trueならモーションの終了
   */
  setIsFinished(e) {
    this._finished = e;
  }
  /**
   * モーション開始の設定
   * @param f trueならモーションの開始
   */
  setIsStarted(e) {
    this._started = e;
  }
  /**
   * モーションの有効性の確認
   * @return true モーションは有効
   * @return false モーションは無効
   */
  isAvailable() {
    return this._available;
  }
  /**
   * モーションの有効性の設定
   * @param v trueならモーションは有効
   */
  setIsAvailable(e) {
    this._available = e;
  }
  /**
   * モーションの状態の設定
   * @param timeSeconds 現在時刻[秒]
   * @param weight モーション尾重み
   */
  setState(e, t) {
    this._stateTimeSeconds = e, this._stateWeight = t;
  }
  /**
   * モーションの現在時刻の取得
   * @return モーションの現在時刻[秒]
   */
  getStateTime() {
    return this._stateTimeSeconds;
  }
  /**
   * モーションの重みの取得
   * @return モーションの重み
   */
  getStateWeight() {
    return this._stateWeight;
  }
  /**
   * 最後にイベントの発火をチェックした時間を取得
   *
   * @return 最後にイベントの発火をチェックした時間[秒]
   */
  getLastCheckEventSeconds() {
    return this._lastEventCheckSeconds;
  }
  /**
   * 最後にイベントをチェックした時間を設定
   * @param checkSeconds 最後にイベントをチェックした時間[秒]
   */
  setLastCheckEventSeconds(e) {
    this._lastEventCheckSeconds = e;
  }
  /**
   * フェードアウト開始判定の取得
   * @return フェードアウト開始するかどうか
   */
  isTriggeredFadeOut() {
    return this._isTriggeredFadeOut;
  }
  /**
   * フェードアウト時間の取得
   * @return フェードアウト時間[秒]
   */
  getFadeOutSeconds() {
    return this._fadeOutSeconds;
  }
  /**
   * モーションの取得
   *
   * @return モーション
   */
  getCubismMotion() {
    return this._motion;
  }
  _autoDelete;
  // 自動削除
  _motion;
  // モーション
  _available;
  // 有効化フラグ
  _finished;
  // 終了フラグ
  _started;
  // 開始フラグ
  _startTimeSeconds;
  // モーション再生開始時刻[秒]
  _fadeInStartTimeSeconds;
  // フェードイン開始時刻（ループの時は初回のみ）[秒]
  _endTimeSeconds;
  // 終了予定時刻[秒]
  _stateTimeSeconds;
  // 時刻の状態[秒]
  _stateWeight;
  // 重みの状態
  _lastEventCheckSeconds;
  // 最終のMotion側のチェックした時間
  _fadeOutSeconds;
  // フェードアウト時間[秒]
  _isTriggeredFadeOut;
  // フェードアウト開始フラグ
  _motionQueueEntryHandle;
  // インスタンスごとに一意の値を持つ識別番号
}
var As;
((s) => {
  s.CubismMotionQueueEntry = na;
})(As || (As = {}));
class Qt {
  /**
   * インスタンスの破棄
   */
  static delete(e) {
    e.release(), e = null;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._fadeInSeconds = -1, this._fadeOutSeconds = -1, this._weight = 1, this._offsetSeconds = 0, this._isLoop = !1, this._isLoopFadeIn = !0, this._previousLoopState = this._isLoop, this._firedEventValues = new w();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._weight = 0;
  }
  /**
   * モデルのパラメータ
   * @param model 対象のモデル
   * @param motionQueueEntry CubismMotionQueueManagerで管理されているモーション
   * @param userTimeSeconds デルタ時間の積算値[秒]
   */
  updateParameters(e, t, i) {
    if (!t.isAvailable() || t.isFinished())
      return;
    this.setupMotionQueueEntry(t, i);
    const r = this.updateFadeWeight(t, i);
    this.doUpdateParameters(
      e,
      i,
      r,
      t
    ), t.getEndTime() > 0 && t.getEndTime() < i && t.setIsFinished(!0);
  }
  /**
   * @brief モデルの再生開始処理
   *
   * モーションの再生を開始するためのセットアップを行う。
   *
   * @param[in]   motionQueueEntry    CubismMotionQueueManagerで管理されているモーション
   * @param[in]   userTimeSeconds     デルタ時間の積算値[秒]
   */
  setupMotionQueueEntry(e, t) {
    e == null || e.isStarted() || e.isAvailable() && (e.setIsStarted(!0), e.setStartTime(t - this._offsetSeconds), e.setFadeInStartTime(t), e.getEndTime() < 0 && this.adjustEndTime(e), e._motion._onBeganMotion && e._motion._onBeganMotion(e._motion));
  }
  /**
   * @brief モデルのウェイト更新
   *
   * モーションのウェイトを更新する。
   *
   * @param[in]   motionQueueEntry    CubismMotionQueueManagerで管理されているモーション
   * @param[in]   userTimeSeconds     デルタ時間の積算値[秒]
   */
  updateFadeWeight(e, t) {
    e == null && Di.print(Le.LogLevel_Error, "motionQueueEntry is null.");
    let i = this._weight;
    const r = this._fadeInSeconds == 0 ? 1 : I.getEasingSine(
      (t - e.getFadeInStartTime()) / this._fadeInSeconds
    ), a = this._fadeOutSeconds == 0 || e.getEndTime() < 0 ? 1 : I.getEasingSine(
      (e.getEndTime() - t) / this._fadeOutSeconds
    );
    return i = i * r * a, e.setState(t, i), ce(0 <= i && i <= 1), i;
  }
  /**
   * フェードインの時間を設定する
   * @param fadeInSeconds フェードインにかかる時間[秒]
   */
  setFadeInTime(e) {
    this._fadeInSeconds = e;
  }
  /**
   * フェードアウトの時間を設定する
   * @param fadeOutSeconds フェードアウトにかかる時間[秒]
   */
  setFadeOutTime(e) {
    this._fadeOutSeconds = e;
  }
  /**
   * フェードアウトにかかる時間の取得
   * @return フェードアウトにかかる時間[秒]
   */
  getFadeOutTime() {
    return this._fadeOutSeconds;
  }
  /**
   * フェードインにかかる時間の取得
   * @return フェードインにかかる時間[秒]
   */
  getFadeInTime() {
    return this._fadeInSeconds;
  }
  /**
   * モーション適用の重みの設定
   * @param weight 重み（0.0 - 1.0）
   */
  setWeight(e) {
    this._weight = e;
  }
  /**
   * モーション適用の重みの取得
   * @return 重み（0.0 - 1.0）
   */
  getWeight() {
    return this._weight;
  }
  /**
   * モーションの長さの取得
   * @return モーションの長さ[秒]
   *
   * @note ループの時は「-1」。
   *       ループでない場合は、オーバーライドする。
   *       正の値の時は取得される時間で終了する。
   *       「-1」の時は外部から停止命令がない限り終わらない処理となる。
   */
  getDuration() {
    return -1;
  }
  /**
   * モーションのループ1回分の長さの取得
   * @return モーションのループ一回分の長さ[秒]
   *
   * @note ループしない場合は、getDuration()と同じ値を返す
   *       ループ一回分の長さが定義できない場合(プログラム的に動き続けるサブクラスなど)の場合は「-1」を返す
   */
  getLoopDuration() {
    return -1;
  }
  /**
   * モーション再生の開始時刻の設定
   * @param offsetSeconds モーション再生の開始時刻[秒]
   */
  setOffsetTime(e) {
    this._offsetSeconds = e;
  }
  /**
   * ループ情報の設定
   * @param loop ループ情報
   */
  setLoop(e) {
    this._isLoop = e;
  }
  /**
   * ループ情報の取得
   * @return true ループする
   * @return false ループしない
   */
  getLoop() {
    return this._isLoop;
  }
  /**
   * ループ時のフェードイン情報の設定
   * @param loopFadeIn  ループ時のフェードイン情報
   */
  setLoopFadeIn(e) {
    this._isLoopFadeIn = e;
  }
  /**
   * ループ時のフェードイン情報の取得
   *
   * @return  true    する
   * @return  false   しない
   */
  getLoopFadeIn() {
    return this._isLoopFadeIn;
  }
  /**
   * モデルのパラメータ更新
   *
   * イベント発火のチェック。
   * 入力する時間は呼ばれるモーションタイミングを０とした秒数で行う。
   *
   * @param beforeCheckTimeSeconds 前回のイベントチェック時間[秒]
   * @param motionTimeSeconds 今回の再生時間[秒]
   */
  getFiredEvent(e, t) {
    return this._firedEventValues;
  }
  /**
   * モーション再生開始コールバックの登録
   *
   * モーション再生開始コールバックを登録する。
   * 以下の状態の際には呼び出されない:
   *   1. 再生中のモーションが「ループ」として設定されているとき
   *   2. コールバックが登録されていない時
   *
   * @param onBeganMotionHandler モーション再生開始コールバック関数
   */
  setBeganMotionHandler = (e) => this._onBeganMotion = e;
  /**
   * モーション再生開始コールバックの取得
   *
   * モーション再生開始コールバックを取得する。
   *
   * @return 登録されているモーション再生開始コールバック関数
   */
  getBeganMotionHandler = () => this._onBeganMotion;
  /**
   * モーション再生終了コールバックの登録
   *
   * モーション再生終了コールバックを登録する。
   * isFinishedフラグを設定するタイミングで呼び出される。
   * 以下の状態の際には呼び出されない:
   *   1. 再生中のモーションが「ループ」として設定されているとき
   *   2. コールバックが登録されていない時
   *
   * @param onFinishedMotionHandler モーション再生終了コールバック関数
   */
  setFinishedMotionHandler = (e) => this._onFinishedMotion = e;
  /**
   * モーション再生終了コールバックの取得
   *
   * モーション再生終了コールバックを取得する。
   *
   * @return 登録されているモーション再生終了コールバック関数
   */
  getFinishedMotionHandler = () => this._onFinishedMotion;
  /**
   * 透明度のカーブが存在するかどうかを確認する
   *
   * @returns true  -> キーが存在する
   *          false -> キーが存在しない
   */
  isExistModelOpacity() {
    return !1;
  }
  /**
   * 透明度のカーブのインデックスを返す
   *
   * @returns success:透明度のカーブのインデックス
   */
  getModelOpacityIndex() {
    return -1;
  }
  /**
   * 透明度のIdを返す
   *
   * @param index モーションカーブのインデックス
   * @returns success:透明度のId
   */
  getModelOpacityId(e) {
    return null;
  }
  /**
   * 指定時間の透明度の値を返す
   *
   * @returns success:モーションの現在時間におけるOpacityの値
   *
   * @note  更新後の値を取るにはUpdateParameters() の後に呼び出す。
   */
  getModelOpacityValue() {
    return 1;
  }
  /**
   * 終了時刻の調整
   * @param motionQueueEntry CubismMotionQueueManagerで管理されているモーション
   */
  adjustEndTime(e) {
    const t = this.getDuration(), i = t <= 0 ? -1 : e.getStartTime() + t;
    e.setEndTime(i);
  }
  _fadeInSeconds;
  // フェードインにかかる時間[秒]
  _fadeOutSeconds;
  // フェードアウトにかかる時間[秒]
  _weight;
  // モーションの重み
  _offsetSeconds;
  // モーション再生の開始時間[秒]
  _isLoop;
  // ループが有効かのフラグ
  _isLoopFadeIn;
  // ループ時にフェードインが有効かどうかのフラグ
  _previousLoopState;
  // 前回の `_isLoop` の状態
  _firedEventValues;
  // モーション再生開始コールバック関数
  _onBeganMotion;
  // モーション再生終了コールバック関数
  _onFinishedMotion;
}
var Rs;
((s) => {
  s.ACubismMotion = Qt;
})(Rs || (Rs = {}));
class ki {
  /**
   * コンストラクタ
   */
  constructor() {
    this._userTimeSeconds = 0, this._eventCallBack = null, this._eventCustomData = null, this._motions = new w();
  }
  /**
   * デストラクタ
   */
  release() {
    for (let e = 0; e < this._motions.getSize(); ++e)
      this._motions.at(e) && (this._motions.at(e).release(), this._motions.set(e, null));
    this._motions = null;
  }
  /**
   * 指定したモーションの開始
   *
   * 指定したモーションを開始する。同じタイプのモーションが既にある場合は、既存のモーションに終了フラグを立て、フェードアウトを開始させる。
   *
   * @param   motion          開始するモーション
   * @param   autoDelete      再生が終了したモーションのインスタンスを削除するなら true
   * @param   userTimeSeconds Deprecated: デルタ時間の積算値[秒] 関数内で参照していないため使用は非推奨。
   * @return                      開始したモーションの識別番号を返す。個別のモーションが終了したか否かを判定するIsFinished()の引数で使用する。開始できない時は「-1」
   */
  startMotion(e, t, i) {
    if (e == null)
      return oa;
    let r = null;
    for (let a = 0; a < this._motions.getSize(); ++a)
      r = this._motions.at(a), r?.setFadeOut(r._motion.getFadeOutTime());
    return r = new na(), r._autoDelete = t, r._motion = e, this._motions.pushBack(r), r._motionQueueEntryHandle;
  }
  /**
   * 全てのモーションの終了の確認
   * @return true 全て終了している
   * @return false 終了していない
   */
  isFinished() {
    for (let e = this._motions.begin(); e.notEqual(this._motions.end()); ) {
      let t = e.ptr();
      if (t == null) {
        e = this._motions.erase(e);
        continue;
      }
      if (t._motion == null) {
        t.release(), t = null, e = this._motions.erase(e);
        continue;
      }
      if (t.isFinished())
        e.preIncrement();
      else
        return !1;
    }
    return !0;
  }
  /**
   * 指定したモーションの終了の確認
   * @param motionQueueEntryNumber モーションの識別番号
   * @return true 全て終了している
   * @return false 終了していない
   */
  isFinishedByHandle(e) {
    for (let t = this._motions.begin(); t.notEqual(this._motions.end()); t.increment()) {
      const i = t.ptr();
      if (i != null && i._motionQueueEntryHandle == e && !i.isFinished())
        return !1;
    }
    return !0;
  }
  /**
   * 全てのモーションを停止する
   */
  stopAllMotions() {
    for (let e = this._motions.begin(); e.notEqual(this._motions.end()); ) {
      let t = e.ptr();
      if (t == null) {
        e = this._motions.erase(e);
        continue;
      }
      t.release(), t = null, e = this._motions.erase(e);
    }
  }
  /**
   * @brief CubismMotionQueueEntryの配列の取得
   *
   * CubismMotionQueueEntryの配列を取得する。
   *
   * @return  CubismMotionQueueEntryの配列へのポインタ
   * @retval  NULL   見つからなかった
   */
  getCubismMotionQueueEntries() {
    return this._motions;
  }
  /**
     * 指定したCubismMotionQueueEntryの取得
  
     * @param   motionQueueEntryNumber  モーションの識別番号
     * @return  指定したCubismMotionQueueEntry
     * @return  null   見つからなかった
     */
  getCubismMotionQueueEntry(e) {
    for (let t = this._motions.begin(); t.notEqual(this._motions.end()); t.preIncrement()) {
      const i = t.ptr();
      if (i != null && i._motionQueueEntryHandle == e)
        return i;
    }
    return null;
  }
  /**
   * イベントを受け取るCallbackの登録
   *
   * @param callback コールバック関数
   * @param customData コールバックに返されるデータ
   */
  setEventCallback(e, t = null) {
    this._eventCallBack = e, this._eventCustomData = t;
  }
  /**
   * モーションを更新して、モデルにパラメータ値を反映する。
   *
   * @param   model   対象のモデル
   * @param   userTimeSeconds   デルタ時間の積算値[秒]
   * @return  true    モデルへパラメータ値の反映あり
   * @return  false   モデルへパラメータ値の反映なし(モーションの変化なし)
   */
  doUpdateMotion(e, t) {
    let i = !1;
    for (let r = this._motions.begin(); r.notEqual(this._motions.end()); ) {
      let a = r.ptr();
      if (a == null) {
        r = this._motions.erase(r);
        continue;
      }
      const n = a._motion;
      if (n == null) {
        a.release(), a = null, r = this._motions.erase(r);
        continue;
      }
      n.updateParameters(e, a, t), i = !0;
      const o = n.getFiredEvent(
        a.getLastCheckEventSeconds() - a.getStartTime(),
        t - a.getStartTime()
      );
      for (let l = 0; l < o.getSize(); ++l)
        this._eventCallBack(this, o.at(l), this._eventCustomData);
      a.setLastCheckEventSeconds(t), a.isFinished() ? (a.release(), a = null, r = this._motions.erase(r)) : (a.isTriggeredFadeOut() && a.startFadeOut(
        a.getFadeOutSeconds(),
        t
      ), r.preIncrement());
    }
    return i;
  }
  _userTimeSeconds;
  // デルタ時間の積算値[秒]
  _motions;
  // モーション
  _eventCallBack;
  // コールバック関数
  _eventCustomData;
  // コールバックに戻されるデータ
}
const oa = -1;
var Fs;
((s) => {
  s.CubismMotionQueueManager = ki, s.InvalidMotionQueueEntryHandleValue = oa;
})(Fs || (Fs = {}));
class Bn {
  parameterId;
  // パラメーターID
  additiveValue;
  // 加算値
  multiplyValue;
  // 乗算値
  overwriteValue;
  // 上書き値
}
class la extends ki {
  /**
   * コンストラクタ
   */
  constructor() {
    super(), this._currentPriority = 0, this._reservePriority = 0, this._expressionParameterValues = new w(), this._fadeWeights = new w();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._expressionParameterValues && (tt(this._expressionParameterValues), this._expressionParameterValues = null), this._fadeWeights && (tt(this._fadeWeights), this._fadeWeights = null);
  }
  /**
   * @deprecated
   * ExpressionではPriorityを使用していないため、この関数は非推奨となりました。
   *
   * @brief 再生中のモーションの優先度の取得
   *
   * 再生中のモーションの優先度を取得する。
   *
   * @returns モーションの優先度
   */
  getCurrentPriority() {
    return re(
      "CubismExpressionMotionManager.getCurrentPriority() is deprecated because a priority value is not actually used during expression motion playback."
    ), this._currentPriority;
  }
  /**
   * @deprecated
   * ExpressionではPriorityを使用していないため、この関数は非推奨となりました。
   *
   * @brief 予約中のモーションの優先度の取得
   *
   * 予約中のモーションの優先度を取得する。
   *
   * @return  モーションの優先度
   */
  getReservePriority() {
    return re(
      "CubismExpressionMotionManager.getReservePriority() is deprecated because a priority value is not actually used during expression motion playback."
    ), this._reservePriority;
  }
  /**
   * @brief 再生中のモーションのウェイトを取得する。
   *
   * @param[in]    index    表情のインデックス
   * @returns               表情モーションのウェイト
   */
  getFadeWeight(e) {
    return e < 0 || this._fadeWeights.getSize() < 1 || e >= this._fadeWeights.getSize() ? (console.warn(
      "Failed to get the fade weight value. The element at that index does not exist."
    ), -1) : this._fadeWeights.at(e);
  }
  /**
   * @brief モーションのウェイトの設定。
   *
   * @param[in]    index    表情のインデックス
   * @param[in]    index    表情モーションのウェイト
   */
  setFadeWeight(e, t) {
    if (e < 0 || this._fadeWeights.getSize() < 1 || this._fadeWeights.getSize() <= e) {
      console.warn(
        "Failed to set the fade weight value. The element at that index does not exist."
      );
      return;
    }
    this._fadeWeights.set(e, t);
  }
  /**
   * @deprecated
   * ExpressionではPriorityを使用していないため、この関数は非推奨となりました。
   *
   * @brief 予約中のモーションの優先度の設定
   *
   * 予約中のモーションの優先度を設定する。
   *
   * @param[in]   priority     優先度
   */
  setReservePriority(e) {
    re(
      "CubismExpressionMotionManager.setReservePriority() is deprecated because a priority value is not actually used during expression motion playback."
    ), this._reservePriority = e;
  }
  /**
   * @deprecated
   * ExpressionではPriorityを使用していないため、この関数は非推奨となりました。
   * CubismExpressionMotionManager.startMotion() を使用してください。
   *
   * @brief 優先度を設定してモーションの開始
   *
   * 優先度を設定してモーションを開始する。
   *
   * @param[in]   motion          モーション
   * @param[in]   autoDelete      再生が終了したモーションのインスタンスを削除するならtrue
   * @param[in]   priority        優先度
   * @return                      開始したモーションの識別番号を返す。個別のモーションが終了したか否かを判定するIsFinished()の引数で使用する。開始できない時は「-1」
   */
  startMotionPriority(e, t, i) {
    return re(
      "CubismExpressionMotionManager.startMotionPriority() is deprecated because a priority value is not actually used during expression motion playback."
    ), i == this.getReservePriority() && this.setReservePriority(0), this._currentPriority = i, this.startMotion(e, t);
  }
  /**
   * @brief モーションの更新
   *
   * モーションを更新して、モデルにパラメータ値を反映する。
   *
   * @param[in]   model   対象のモデル
   * @param[in]   deltaTimeSeconds    デルタ時間[秒]
   * @retval  true    更新されている
   * @retval  false   更新されていない
   */
  updateMotion(e, t) {
    this._userTimeSeconds += t;
    let i = !1;
    const r = this.getCubismMotionQueueEntries();
    let a = 0, n = 0;
    if (this._fadeWeights.getSize() !== r.getSize()) {
      const o = r.getSize() - this._fadeWeights.getSize();
      for (let l = 0; l < o; l++)
        this._fadeWeights.pushBack(0);
    }
    for (let o = this._motions.begin(); o.notEqual(this._motions.end()); ) {
      const l = o.ptr();
      if (l == null) {
        o = r.erase(o);
        continue;
      }
      const u = l.getCubismMotion();
      if (u == null) {
        tt(l), o = r.erase(o);
        continue;
      }
      const h = u.getExpressionParameters();
      if (l.isAvailable())
        for (let c = 0; c < h.getSize(); ++c) {
          if (h.at(c).parameterId == null)
            continue;
          let d = -1;
          for (let g = 0; g < this._expressionParameterValues.getSize(); ++g)
            if (this._expressionParameterValues.at(g).parameterId == h.at(c).parameterId) {
              d = g;
              break;
            }
          if (d >= 0)
            continue;
          const m = new Bn();
          m.parameterId = h.at(c).parameterId, m.additiveValue = j.DefaultAdditiveValue, m.multiplyValue = j.DefaultMultiplyValue, m.overwriteValue = e.getParameterValueById(m.parameterId), this._expressionParameterValues.pushBack(m);
        }
      u.setupMotionQueueEntry(
        l,
        this._userTimeSeconds
      ), this.setFadeWeight(
        n,
        u.updateFadeWeight(
          l,
          this._userTimeSeconds
        )
      ), u.calculateExpressionParameters(
        e,
        this._userTimeSeconds,
        l,
        this._expressionParameterValues,
        n,
        this.getFadeWeight(n)
      ), a += u.getFadeInTime() == 0 ? 1 : I.getEasingSine(
        (this._userTimeSeconds - l.getFadeInStartTime()) / u.getFadeInTime()
      ), i = !0, l.isTriggeredFadeOut() && l.startFadeOut(
        l.getFadeOutSeconds(),
        this._userTimeSeconds
      ), o.preIncrement(), ++n;
    }
    if (r.getSize() > 1 && this.getFadeWeight(
      this._fadeWeights.getSize() - 1
    ) >= 1)
      for (let l = r.getSize() - 2; l >= 0; --l) {
        const u = r.at(l);
        tt(u), r.remove(l), this._fadeWeights.remove(l);
      }
    a > 1 && (a = 1);
    for (let o = 0; o < this._expressionParameterValues.getSize(); ++o) {
      const l = this._expressionParameterValues.at(o);
      e.setParameterValueById(
        l.parameterId,
        (l.overwriteValue + l.additiveValue) * l.multiplyValue,
        a
      ), l.additiveValue = j.DefaultAdditiveValue, l.multiplyValue = j.DefaultMultiplyValue;
    }
    return i;
  }
  _expressionParameterValues;
  ///< モデルに適用する各パラメータの値
  _fadeWeights;
  ///< 再生中の表情のウェイト
  _currentPriority;
  ///< @deprecated 現在再生中のモーションの優先度。Expressionでは使用しないため非推奨。
  _reservePriority;
  ///< @deprecated 再生予定のモーションの優先度。再生中は0になる。モーションファイルを別スレッドで読み込むときの機能。Expressionでは使用しないため非推奨。
  _startExpressionTime;
  ///< 表情の再生開始時刻
}
var Vs;
((s) => {
  s.CubismExpressionMotionManager = la;
})(Vs || (Vs = {}));
const In = "FadeInTime", Tn = "FadeOutTime", Ds = "Parameters", En = "Id", Ln = "Value", St = "Blend", An = "Add", Rn = "Multiply", Fn = "Overwrite", ks = 1;
class j extends Qt {
  static DefaultAdditiveValue = 0;
  // 加算適用の初期値
  static DefaultMultiplyValue = 1;
  // 乗算適用の初期値
  /**
   * インスタンスを作成する。
   * @param buffer expファイルが読み込まれているバッファ
   * @param size バッファのサイズ
   * @return 作成されたインスタンス
   */
  static create(e, t) {
    const i = new j();
    return i.parse(e, t), i;
  }
  /**
   * モデルのパラメータの更新の実行
   * @param model 対象のモデル
   * @param userTimeSeconds デルタ時間の積算値[秒]
   * @param weight モーションの重み
   * @param motionQueueEntry CubismMotionQueueManagerで管理されているモーション
   */
  doUpdateParameters(e, t, i, r) {
    for (let a = 0; a < this._parameters.getSize(); ++a) {
      const n = this._parameters.at(a);
      switch (n.blendType) {
        case 0: {
          e.addParameterValueById(
            n.parameterId,
            n.value,
            i
          );
          break;
        }
        case 1: {
          e.multiplyParameterValueById(
            n.parameterId,
            n.value,
            i
          );
          break;
        }
        case 2: {
          e.setParameterValueById(
            n.parameterId,
            n.value,
            i
          );
          break;
        }
      }
    }
  }
  /**
   * @brief 表情によるモデルのパラメータの計算
   *
   * モデルの表情に関するパラメータを計算する。
   *
   * @param[in]   model                        対象のモデル
   * @param[in]   userTimeSeconds              デルタ時間の積算値[秒]
   * @param[in]   motionQueueEntry             CubismMotionQueueManagerで管理されているモーション
   * @param[in]   expressionParameterValues    モデルに適用する各パラメータの値
   * @param[in]   expressionIndex              表情のインデックス
   * @param[in]   fadeWeight                   表情のウェイト
   */
  calculateExpressionParameters(e, t, i, r, a, n) {
    if (!(i == null || r == null) && i.isAvailable()) {
      this._fadeWeight = this.updateFadeWeight(i, t);
      for (let o = 0; o < r.getSize(); ++o) {
        const l = r.at(o);
        if (l.parameterId == null)
          continue;
        const u = l.overwriteValue = e.getParameterValueById(l.parameterId), h = this.getExpressionParameters();
        let c = -1;
        for (let f = 0; f < h.getSize(); ++f)
          if (l.parameterId == h.at(f).parameterId) {
            c = f;
            break;
          }
        if (c < 0) {
          a == 0 ? (l.additiveValue = j.DefaultAdditiveValue, l.multiplyValue = j.DefaultMultiplyValue, l.overwriteValue = u) : (l.additiveValue = this.calculateValue(
            l.additiveValue,
            j.DefaultAdditiveValue,
            n
          ), l.multiplyValue = this.calculateValue(
            l.multiplyValue,
            j.DefaultMultiplyValue,
            n
          ), l.overwriteValue = this.calculateValue(
            l.overwriteValue,
            u,
            n
          ));
          continue;
        }
        const d = h.at(c).value;
        let m, g, p;
        switch (h.at(c).blendType) {
          case 0:
            m = d, g = j.DefaultMultiplyValue, p = u;
            break;
          case 1:
            m = j.DefaultAdditiveValue, g = d, p = u;
            break;
          case 2:
            m = j.DefaultAdditiveValue, g = j.DefaultMultiplyValue, p = d;
            break;
          default:
            return;
        }
        a == 0 ? (l.additiveValue = m, l.multiplyValue = g, l.overwriteValue = p) : (l.additiveValue = l.additiveValue * (1 - n) + m * n, l.multiplyValue = l.multiplyValue * (1 - n) + g * n, l.overwriteValue = l.overwriteValue * (1 - n) + p * n);
      }
    }
  }
  /**
   * @brief 表情が参照しているパラメータを取得
   *
   * 表情が参照しているパラメータを取得する
   *
   * @return 表情パラメータ
   */
  getExpressionParameters() {
    return this._parameters;
  }
  /**
   * @brief 表情のフェードの値を取得
   *
   * 現在の表情のフェードのウェイト値を取得する
   *
   * @returns 表情のフェードのウェイト値
   *
   * @deprecated CubismExpressionMotion.fadeWeightが削除予定のため非推奨。
   * CubismExpressionMotionManager.getFadeWeight(index: number): number を使用してください。
   * @see CubismExpressionMotionManager#getFadeWeight(index: number)
   */
  getFadeWeight() {
    return this._fadeWeight;
  }
  parse(e, t) {
    const i = H.create(e, t);
    if (!i)
      return;
    const r = i.getRoot();
    this.setFadeInTime(
      r.getValueByString(In).toFloat(ks)
    ), this.setFadeOutTime(
      r.getValueByString(Tn).toFloat(ks)
    );
    const a = r.getValueByString(Ds).getSize();
    this._parameters.prepareCapacity(a);
    for (let n = 0; n < a; ++n) {
      const o = r.getValueByString(Ds).getValueByIndex(n), l = F.getIdManager().getId(
        o.getValueByString(En).getRawString()
      ), u = o.getValueByString(Ln).toFloat();
      let h;
      o.getValueByString(St).isNull() || o.getValueByString(St).getString() == An ? h = 0 : o.getValueByString(St).getString() == Rn ? h = 1 : o.getValueByString(St).getString() == Fn ? h = 2 : h = 0;
      const c = new ha();
      c.parameterId = l, c.blendType = h, c.value = u, this._parameters.pushBack(c);
    }
    H.delete(i);
  }
  /**
   * @brief ブレンド計算
   *
   * 入力された値でブレンド計算をする。
   *
   * @param source 現在の値
   * @param destination 適用する値
   * @param weight ウェイト
   * @returns 計算結果
   */
  calculateValue(e, t, i) {
    return e * (1 - i) + t * i;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    super(), this._parameters = new w(), this._fadeWeight = 0;
  }
  _parameters;
  // 表情のパラメータ情報リスト
  /**
   * 表情の現在のウェイト
   *
   * @deprecated 不具合を引き起こす要因となるため非推奨。
   */
  _fadeWeight;
}
var ua = /* @__PURE__ */ ((s) => (s[s.Additive = 0] = "Additive", s[s.Multiply = 1] = "Multiply", s[s.Overwrite = 2] = "Overwrite", s))(ua || {});
class ha {
  parameterId;
  // パラメータID
  blendType;
  // パラメータの演算種類
  value;
  // 値
}
var Os;
((s) => {
  s.CubismExpressionMotion = j, s.ExpressionBlendType = ua, s.ExpressionParameter = ha;
})(Os || (Os = {}));
var ie = /* @__PURE__ */ ((s) => (s[s.CubismMotionCurveTarget_Model = 0] = "CubismMotionCurveTarget_Model", s[s.CubismMotionCurveTarget_Parameter = 1] = "CubismMotionCurveTarget_Parameter", s[s.CubismMotionCurveTarget_PartOpacity = 2] = "CubismMotionCurveTarget_PartOpacity", s))(ie || {}), G = /* @__PURE__ */ ((s) => (s[s.CubismMotionSegmentType_Linear = 0] = "CubismMotionSegmentType_Linear", s[s.CubismMotionSegmentType_Bezier = 1] = "CubismMotionSegmentType_Bezier", s[s.CubismMotionSegmentType_Stepped = 2] = "CubismMotionSegmentType_Stepped", s[s.CubismMotionSegmentType_InverseStepped = 3] = "CubismMotionSegmentType_InverseStepped", s))(G || {});
class ca {
  time = 0;
  // 時間[秒]
  value = 0;
  // 値
}
class da {
  /**
   * @brief コンストラクタ
   *
   * コンストラクタ。
   */
  constructor() {
    this.evaluate = null, this.basePointIndex = 0, this.segmentType = 0;
  }
  evaluate;
  // 使用する評価関数
  basePointIndex;
  // 最初のセグメントへのインデックス
  segmentType;
  // セグメントの種類
}
class ma {
  constructor() {
    this.type = 0, this.segmentCount = 0, this.baseSegmentIndex = 0, this.fadeInTime = 0, this.fadeOutTime = 0;
  }
  type;
  // カーブの種類
  id;
  // カーブのID
  segmentCount;
  // セグメントの個数
  baseSegmentIndex;
  // 最初のセグメントのインデックス
  fadeInTime;
  // フェードインにかかる時間[秒]
  fadeOutTime;
  // フェードアウトにかかる時間[秒]
}
class ga {
  fireTime = 0;
  value;
}
class pa {
  constructor() {
    this.duration = 0, this.loop = !1, this.curveCount = 0, this.eventCount = 0, this.fps = 0, this.curves = new w(), this.segments = new w(), this.points = new w(), this.events = new w();
  }
  duration;
  // モーションの長さ[秒]
  loop;
  // ループするかどうか
  curveCount;
  // カーブの個数
  eventCount;
  // UserDataの個数
  fps;
  // フレームレート
  curves;
  // カーブのリスト
  segments;
  // セグメントのリスト
  points;
  // ポイントのリスト
  events;
  // イベントのリスト
}
var Us;
((s) => {
  s.CubismMotionCurve = ma, s.CubismMotionCurveTarget = ie, s.CubismMotionData = pa, s.CubismMotionEvent = ga, s.CubismMotionPoint = ca, s.CubismMotionSegment = da, s.CubismMotionSegmentType = G;
})(Us || (Us = {}));
const te = "Meta", Vn = "Duration", Dn = "Loop", kn = "AreBeziersRestricted", On = "CurveCount", Un = "Fps", Nn = "TotalSegmentCount", zn = "TotalPointCount", fe = "Curves", Xn = "Target", qn = "Id", Ct = "FadeInTime", Mt = "FadeOutTime", Ns = "Segments", zs = "UserData", Gn = "UserDataCount", Yn = "TotalUserDataSize", Wn = "Time", Hn = "Value";
class fa {
  /**
   * コンストラクタ
   * @param buffer motion3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   */
  constructor(e, t) {
    this._json = H.create(e, t);
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    H.delete(this._json);
  }
  /**
   * モーションの長さを取得する
   * @return モーションの長さ[秒]
   */
  getMotionDuration() {
    return this._json.getRoot().getValueByString(te).getValueByString(Vn).toFloat();
  }
  /**
   * モーションのループ情報の取得
   * @return true ループする
   * @return false ループしない
   */
  isMotionLoop() {
    return this._json.getRoot().getValueByString(te).getValueByString(Dn).toBoolean();
  }
  /**
   *  motion3.jsonファイルの整合性チェック
   *
   * @return 正常なファイルの場合はtrueを返す。
   */
  hasConsistency() {
    let e = !0;
    if (!this._json || !this._json.getRoot())
      return !1;
    const t = this._json.getRoot().getValueByString(fe).getVector().getSize();
    let i = 0, r = 0;
    for (let a = 0; a < t; ++a)
      for (let n = 0; n < this.getMotionCurveSegmentCount(a); ) {
        switch (n == 0 && (r += 1, n += 2), this.getMotionCurveSegment(
          a,
          n
        )) {
          case G.CubismMotionSegmentType_Linear:
            r += 1, n += 3;
            break;
          case G.CubismMotionSegmentType_Bezier:
            r += 3, n += 7;
            break;
          case G.CubismMotionSegmentType_Stepped:
            r += 1, n += 3;
            break;
          case G.CubismMotionSegmentType_InverseStepped:
            r += 1, n += 3;
            break;
          default:
            ce(0);
            break;
        }
        ++i;
      }
    return t != this.getMotionCurveCount() && (K("The number of curves does not match the metadata."), e = !1), i != this.getMotionTotalSegmentCount() && (K("The number of segment does not match the metadata."), e = !1), r != this.getMotionTotalPointCount() && (K("The number of point does not match the metadata."), e = !1), e;
  }
  getEvaluationOptionFlag(e) {
    return e == 0 ? this._json.getRoot().getValueByString(te).getValueByString(kn).toBoolean() : !1;
  }
  /**
   * モーションカーブの個数の取得
   * @return モーションカーブの個数
   */
  getMotionCurveCount() {
    return this._json.getRoot().getValueByString(te).getValueByString(On).toInt();
  }
  /**
   * モーションのフレームレートの取得
   * @return フレームレート[FPS]
   */
  getMotionFps() {
    return this._json.getRoot().getValueByString(te).getValueByString(Un).toFloat();
  }
  /**
   * モーションのセグメントの総合計の取得
   * @return モーションのセグメントの取得
   */
  getMotionTotalSegmentCount() {
    return this._json.getRoot().getValueByString(te).getValueByString(Nn).toInt();
  }
  /**
   * モーションのカーブの制御店の総合計の取得
   * @return モーションのカーブの制御点の総合計
   */
  getMotionTotalPointCount() {
    return this._json.getRoot().getValueByString(te).getValueByString(zn).toInt();
  }
  /**
   * モーションのフェードイン時間の存在
   * @return true 存在する
   * @return false 存在しない
   */
  isExistMotionFadeInTime() {
    return !this._json.getRoot().getValueByString(te).getValueByString(Ct).isNull();
  }
  /**
   * モーションのフェードアウト時間の存在
   * @return true 存在する
   * @return false 存在しない
   */
  isExistMotionFadeOutTime() {
    return !this._json.getRoot().getValueByString(te).getValueByString(Mt).isNull();
  }
  /**
   * モーションのフェードイン時間の取得
   * @return フェードイン時間[秒]
   */
  getMotionFadeInTime() {
    return this._json.getRoot().getValueByString(te).getValueByString(Ct).toFloat();
  }
  /**
   * モーションのフェードアウト時間の取得
   * @return フェードアウト時間[秒]
   */
  getMotionFadeOutTime() {
    return this._json.getRoot().getValueByString(te).getValueByString(Mt).toFloat();
  }
  /**
   * モーションのカーブの種類の取得
   * @param curveIndex カーブのインデックス
   * @return カーブの種類
   */
  getMotionCurveTarget(e) {
    return this._json.getRoot().getValueByString(fe).getValueByIndex(e).getValueByString(Xn).getRawString();
  }
  /**
   * モーションのカーブのIDの取得
   * @param curveIndex カーブのインデックス
   * @return カーブのID
   */
  getMotionCurveId(e) {
    return F.getIdManager().getId(
      this._json.getRoot().getValueByString(fe).getValueByIndex(e).getValueByString(qn).getRawString()
    );
  }
  /**
   * モーションのカーブのフェードイン時間の存在
   * @param curveIndex カーブのインデックス
   * @return true 存在する
   * @return false 存在しない
   */
  isExistMotionCurveFadeInTime(e) {
    return !this._json.getRoot().getValueByString(fe).getValueByIndex(e).getValueByString(Ct).isNull();
  }
  /**
   * モーションのカーブのフェードアウト時間の存在
   * @param curveIndex カーブのインデックス
   * @return true 存在する
   * @return false 存在しない
   */
  isExistMotionCurveFadeOutTime(e) {
    return !this._json.getRoot().getValueByString(fe).getValueByIndex(e).getValueByString(Mt).isNull();
  }
  /**
   * モーションのカーブのフェードイン時間の取得
   * @param curveIndex カーブのインデックス
   * @return フェードイン時間[秒]
   */
  getMotionCurveFadeInTime(e) {
    return this._json.getRoot().getValueByString(fe).getValueByIndex(e).getValueByString(Ct).toFloat();
  }
  /**
   * モーションのカーブのフェードアウト時間の取得
   * @param curveIndex カーブのインデックス
   * @return フェードアウト時間[秒]
   */
  getMotionCurveFadeOutTime(e) {
    return this._json.getRoot().getValueByString(fe).getValueByIndex(e).getValueByString(Mt).toFloat();
  }
  /**
   * モーションのカーブのセグメントの個数を取得する
   * @param curveIndex カーブのインデックス
   * @return モーションのカーブのセグメントの個数
   */
  getMotionCurveSegmentCount(e) {
    return this._json.getRoot().getValueByString(fe).getValueByIndex(e).getValueByString(Ns).getVector().getSize();
  }
  /**
   * モーションのカーブのセグメントの値の取得
   * @param curveIndex カーブのインデックス
   * @param segmentIndex セグメントのインデックス
   * @return セグメントの値
   */
  getMotionCurveSegment(e, t) {
    return this._json.getRoot().getValueByString(fe).getValueByIndex(e).getValueByString(Ns).getValueByIndex(t).toFloat();
  }
  /**
   * イベントの個数の取得
   * @return イベントの個数
   */
  getEventCount() {
    return this._json.getRoot().getValueByString(te).getValueByString(Gn).toInt();
  }
  /**
   *  イベントの総文字数の取得
   * @return イベントの総文字数
   */
  getTotalEventValueSize() {
    return this._json.getRoot().getValueByString(te).getValueByString(Yn).toInt();
  }
  /**
   * イベントの時間の取得
   * @param userDataIndex イベントのインデックス
   * @return イベントの時間[秒]
   */
  getEventTime(e) {
    return this._json.getRoot().getValueByString(zs).getValueByIndex(e).getValueByString(Wn).toFloat();
  }
  /**
   * イベントの取得
   * @param userDataIndex イベントのインデックス
   * @return イベントの文字列
   */
  getEventValue(e) {
    return new ae(
      this._json.getRoot().getValueByString(zs).getValueByIndex(e).getValueByString(Hn).getRawString()
    );
  }
  _json;
  // motion3.jsonのデータ
}
var _a = /* @__PURE__ */ ((s) => (s[s.EvaluationOptionFlag_AreBeziersRistricted = 0] = "EvaluationOptionFlag_AreBeziersRistricted", s))(_a || {}), Xs;
((s) => {
  s.CubismMotionJson = fa;
})(Xs || (Xs = {}));
const jn = "EyeBlink", $n = "LipSync", Kn = "Model", Jn = "Parameter", Zn = "PartOpacity", vt = "Opacity", Qn = !1, qs = /* @__PURE__ */ new WeakMap();
function ya(s, e) {
  const t = s[0].value + (s[1].value - s[0].value) * e, i = s[1].value + (s[2].value - s[1].value) * e, r = s[2].value + (s[3].value - s[2].value) * e, a = t + (i - t) * e, n = i + (r - i) * e;
  return a + (n - a) * e;
}
function eo(s, e) {
  let t = (e - s[0].time) / (s[1].time - s[0].time);
  return t < 0 && (t = 0), s[0].value + (s[1].value - s[0].value) * t;
}
function to(s, e) {
  let t = (e - s[0].time) / (s[3].time - s[0].time);
  return t < 0 && (t = 0), ya(s, t);
}
function io(s, e) {
  const t = e, i = s[0].time, r = s[3].time, a = s[1].time, n = s[2].time, o = r - 3 * n + 3 * a - i, l = 3 * n - 6 * a + 3 * i, u = 3 * a - 3 * i, h = i - t, c = I.cardanoAlgorithmForBezier(o, l, u, h);
  return ya(s, c);
}
function so(s, e) {
  return s[0].value;
}
function ro(s, e) {
  return s[1].value;
}
function Ft(s, e, t, i, r) {
  const a = s.curves.at(e);
  let n = -1;
  const o = a.baseSegmentIndex + a.segmentCount;
  let l = 0, u = a.baseSegmentIndex, h = o;
  for (; u < h; ) {
    const m = u + Math.floor((h - u) / 2);
    l = s.segments.at(m).basePointIndex + (s.segments.at(m).segmentType == G.CubismMotionSegmentType_Bezier ? 3 : 1), s.points.at(l).time > t ? h = m : u = m + 1;
  }
  if (u < o && (n = u), n == -1)
    return i && t < r ? ao(
      s,
      o - 1,
      s.segments.at(a.baseSegmentIndex).basePointIndex,
      l,
      t,
      r
    ) : s.points.at(l).value;
  const c = s.segments.at(n);
  let d = qs.get(c);
  if (!d) {
    const m = c.segmentType === G.CubismMotionSegmentType_Bezier ? 4 : 2;
    d = Array.from({ length: m }, (g, p) => s.points.at(c.basePointIndex + p)), qs.set(c, d);
  }
  return c.evaluate(d, t);
}
function ao(s, e, t, i, r, a) {
  const n = s.points.at(t), o = s.points.at(i);
  switch (s.segments.at(e).segmentType) {
    case G.CubismMotionSegmentType_Linear:
    case G.CubismMotionSegmentType_Bezier:
    default: {
      let l = (r - o.time) / (a - o.time);
      return l < 0 && (l = 0), o.value + (n.value - o.value) * l;
    }
    case G.CubismMotionSegmentType_Stepped:
      return o.value;
    case G.CubismMotionSegmentType_InverseStepped:
      return n.value;
  }
}
class ei extends Qt {
  /**
   * インスタンスを作成する
   *
   * @param buffer motion3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   * @param onFinishedMotionHandler モーション再生終了時に呼び出されるコールバック関数
   * @return 作成されたインスタンス
   */
  static create(e, t, i, r) {
    const a = new ei();
    return a.parse(e, t), a._sourceFrameRate = a._motionData.fps, a._loopDurationSeconds = a._motionData.duration, a._onFinishedMotion = i, a._onBeganMotion = r, a;
  }
  /**
   * モデルのパラメータの更新の実行
   * @param model             対象のモデル
   * @param userTimeSeconds   現在の時刻[秒]
   * @param fadeWeight        モーションの重み
   * @param motionQueueEntry  CubismMotionQueueManagerで管理されているモーション
   */
  doUpdateParameters(e, t, i, r) {
    this._modelCurveIdEyeBlink == null && (this._modelCurveIdEyeBlink = F.getIdManager().getId(jn)), this._modelCurveIdLipSync == null && (this._modelCurveIdLipSync = F.getIdManager().getId($n)), this._modelCurveIdOpacity == null && (this._modelCurveIdOpacity = F.getIdManager().getId(vt)), this._motionBehavior === 1 && this._previousLoopState !== this._isLoop && (this.adjustEndTime(r), this._previousLoopState = this._isLoop);
    let a = t - r.getStartTime();
    a < 0 && (a = 0);
    let n = Number.MAX_VALUE, o = Number.MAX_VALUE;
    const l = 64;
    let u = 0, h = 0;
    this._eyeBlinkParameterIds.getSize() > l && ot(
      "too many eye blink targets : {0}",
      this._eyeBlinkParameterIds.getSize()
    ), this._lipSyncParameterIds.getSize() > l && ot(
      "too many lip sync targets : {0}",
      this._lipSyncParameterIds.getSize()
    );
    const c = this._fadeInSeconds <= 0 ? 1 : I.getEasingSine(
      (t - r.getFadeInStartTime()) / this._fadeInSeconds
    ), d = this._fadeOutSeconds <= 0 || r.getEndTime() < 0 ? 1 : I.getEasingSine(
      (r.getEndTime() - t) / this._fadeOutSeconds
    );
    let m, g, p, f = a, y = this._motionData.duration;
    const S = this._motionBehavior === 1 && this._isLoop;
    if (this._isLoop)
      for (this._motionBehavior === 1 && (y += 1 / this._motionData.fps); f > y; )
        f -= y;
    const x = this._motionData.curves;
    for (g = 0; g < this._motionData.curveCount && x.at(g).type == ie.CubismMotionCurveTarget_Model; ++g)
      m = Ft(this._motionData, g, f, S, y), x.at(g).id == this._modelCurveIdEyeBlink ? o = m : x.at(g).id == this._modelCurveIdLipSync ? n = m : x.at(g).id == this._modelCurveIdOpacity && (this._modelOpacity = m, e.setModelOapcity(this.getModelOpacityValue()));
    for (; g < this._motionData.curveCount && x.at(g).type == ie.CubismMotionCurveTarget_Parameter; ++g) {
      if (p = e.getParameterIndex(x.at(g).id), p == -1)
        continue;
      const b = e.getParameterValueByIndex(p);
      if (m = Ft(this._motionData, g, f, S, y), o != Number.MAX_VALUE) {
        for (let v = 0; v < this._eyeBlinkParameterIds.getSize() && v < l; ++v)
          if (this._eyeBlinkParameterIds.at(v) == x.at(g).id) {
            m *= o, h |= 1 << v;
            break;
          }
      }
      if (n != Number.MAX_VALUE) {
        for (let v = 0; v < this._lipSyncParameterIds.getSize() && v < l; ++v)
          if (this._lipSyncParameterIds.at(v) == x.at(g).id) {
            m += n, u |= 1 << v;
            break;
          }
      }
      let M;
      if (x.at(g).fadeInTime < 0 && x.at(g).fadeOutTime < 0)
        M = b + (m - b) * i;
      else {
        let v, R;
        x.at(g).fadeInTime < 0 ? v = c : v = x.at(g).fadeInTime == 0 ? 1 : I.getEasingSine(
          (t - r.getFadeInStartTime()) / x.at(g).fadeInTime
        ), x.at(g).fadeOutTime < 0 ? R = d : R = x.at(g).fadeOutTime == 0 || r.getEndTime() < 0 ? 1 : I.getEasingSine(
          (r.getEndTime() - t) / x.at(g).fadeOutTime
        );
        const L = this._weight * v * R;
        M = b + (m - b) * L;
      }
      e.setParameterValueByIndex(p, M, 1);
    }
    {
      if (o != Number.MAX_VALUE)
        for (let b = 0; b < this._eyeBlinkParameterIds.getSize() && b < l; ++b) {
          const M = e.getParameterValueById(
            this._eyeBlinkParameterIds.at(b)
          );
          if (h >> b & 1)
            continue;
          const v = M + (o - M) * i;
          e.setParameterValueById(this._eyeBlinkParameterIds.at(b), v);
        }
      if (n != Number.MAX_VALUE)
        for (let b = 0; b < this._lipSyncParameterIds.getSize() && b < l; ++b) {
          const M = e.getParameterValueById(
            this._lipSyncParameterIds.at(b)
          );
          if (u >> b & 1)
            continue;
          const v = M + (n - M) * i;
          e.setParameterValueById(this._lipSyncParameterIds.at(b), v);
        }
    }
    for (; g < this._motionData.curveCount && x.at(g).type == ie.CubismMotionCurveTarget_PartOpacity; ++g)
      p = e.getParameterIndex(x.at(g).id), p != -1 && (m = Ft(this._motionData, g, f, S, y), e.setParameterValueByIndex(p, m));
    a >= y && (this._isLoop ? this.updateForNextLoop(r, t, f) : (this._onFinishedMotion && this._onFinishedMotion(this), r.setIsFinished(!0))), this._lastWeight = i;
  }
  /**
   * ループ情報の設定
   * @param loop ループ情報
   */
  setIsLoop(e) {
    K(
      "setIsLoop() is a deprecated function. Please use setLoop()."
    ), this._isLoop = e;
  }
  /**
   * ループ情報の取得
   * @return true ループする
   * @return false ループしない
   */
  isLoop() {
    return K(
      "isLoop() is a deprecated function. Please use getLoop()."
    ), this._isLoop;
  }
  /**
   * ループ時のフェードイン情報の設定
   * @param loopFadeIn  ループ時のフェードイン情報
   */
  setIsLoopFadeIn(e) {
    K(
      "setIsLoopFadeIn() is a deprecated function. Please use setLoopFadeIn()."
    ), this._isLoopFadeIn = e;
  }
  /**
   * ループ時のフェードイン情報の取得
   *
   * @return  true    する
   * @return  false   しない
   */
  isLoopFadeIn() {
    return K(
      "isLoopFadeIn() is a deprecated function. Please use getLoopFadeIn()."
    ), this._isLoopFadeIn;
  }
  /**
   * Sets the version of the Motion Behavior.
   *
   * @param Specifies the version of the Motion Behavior.
   */
  setMotionBehavior(e) {
    this._motionBehavior = e;
  }
  /**
   * Gets the version of the Motion Behavior.
   *
   * @return Returns the version of the Motion Behavior.
   */
  getMotionBehavior() {
    return this._motionBehavior;
  }
  /**
   * モーションの長さを取得する。
   *
   * @return  モーションの長さ[秒]
   */
  getDuration() {
    return this._isLoop ? -1 : this._loopDurationSeconds;
  }
  /**
   * モーションのループ時の長さを取得する。
   *
   * @return  モーションのループ時の長さ[秒]
   */
  getLoopDuration() {
    return this._loopDurationSeconds;
  }
  /**
   * パラメータに対するフェードインの時間を設定する。
   *
   * @param parameterId     パラメータID
   * @param value           フェードインにかかる時間[秒]
   */
  setParameterFadeInTime(e, t) {
    const i = this._motionData.curves;
    for (let r = 0; r < this._motionData.curveCount; ++r)
      if (e == i.at(r).id) {
        i.at(r).fadeInTime = t;
        return;
      }
  }
  /**
   * パラメータに対するフェードアウトの時間の設定
   * @param parameterId     パラメータID
   * @param value           フェードアウトにかかる時間[秒]
   */
  setParameterFadeOutTime(e, t) {
    const i = this._motionData.curves;
    for (let r = 0; r < this._motionData.curveCount; ++r)
      if (e == i.at(r).id) {
        i.at(r).fadeOutTime = t;
        return;
      }
  }
  /**
   * パラメータに対するフェードインの時間の取得
   * @param    parameterId     パラメータID
   * @return   フェードインにかかる時間[秒]
   */
  getParameterFadeInTime(e) {
    const t = this._motionData.curves;
    for (let i = 0; i < this._motionData.curveCount; ++i)
      if (e == t.at(i).id)
        return t.at(i).fadeInTime;
    return -1;
  }
  /**
   * パラメータに対するフェードアウトの時間を取得
   *
   * @param   parameterId     パラメータID
   * @return   フェードアウトにかかる時間[秒]
   */
  getParameterFadeOutTime(e) {
    const t = this._motionData.curves;
    for (let i = 0; i < this._motionData.curveCount; ++i)
      if (e == t.at(i).id)
        return t.at(i).fadeOutTime;
    return -1;
  }
  /**
   * 自動エフェクトがかかっているパラメータIDリストの設定
   * @param eyeBlinkParameterIds    自動まばたきがかかっているパラメータIDのリスト
   * @param lipSyncParameterIds     リップシンクがかかっているパラメータIDのリスト
   */
  setEffectIds(e, t) {
    this._eyeBlinkParameterIds = e, this._lipSyncParameterIds = t;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    super(), this._sourceFrameRate = 30, this._loopDurationSeconds = -1, this._isLoop = !1, this._isLoopFadeIn = !0, this._lastWeight = 0, this._motionData = null, this._modelCurveIdEyeBlink = null, this._modelCurveIdLipSync = null, this._modelCurveIdOpacity = null, this._eyeBlinkParameterIds = null, this._lipSyncParameterIds = null, this._modelOpacity = 1, this._debugMode = !1;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._motionData = void 0, this._motionData = null;
  }
  /**
   *
   * @param motionQueueEntry
   * @param userTimeSeconds
   * @param time
   */
  updateForNextLoop(e, t, i) {
    switch (this._motionBehavior) {
      case 1:
      default:
        e.setStartTime(t - i), this._isLoopFadeIn && e.setFadeInStartTime(t - i), this._onFinishedMotion !== null && this._onFinishedMotion(this);
        break;
      case 0:
        e.setStartTime(t), this._isLoopFadeIn && e.setFadeInStartTime(t);
        break;
    }
  }
  /**
   * motion3.jsonをパースする。
   *
   * @param motionJson  motion3.jsonが読み込まれているバッファ
   * @param size        バッファのサイズ
   */
  parse(e, t) {
    this._motionData = new pa();
    let i = new fa(e, t);
    if (!i) {
      i.release(), i = void 0;
      return;
    }
    this._debugMode && i.hasConsistency(), this._motionData.duration = i.getMotionDuration(), this._motionData.loop = i.isMotionLoop(), this._motionData.curveCount = i.getMotionCurveCount(), this._motionData.fps = i.getMotionFps(), this._motionData.eventCount = i.getEventCount();
    const r = i.getEvaluationOptionFlag(
      _a.EvaluationOptionFlag_AreBeziersRistricted
    );
    i.isExistMotionFadeInTime() ? this._fadeInSeconds = i.getMotionFadeInTime() < 0 ? 1 : i.getMotionFadeInTime() : this._fadeInSeconds = 1, i.isExistMotionFadeOutTime() ? this._fadeOutSeconds = i.getMotionFadeOutTime() < 0 ? 1 : i.getMotionFadeOutTime() : this._fadeOutSeconds = 1, this._motionData.curves.updateSize(
      this._motionData.curveCount,
      ma,
      !0
    ), this._motionData.segments.updateSize(
      i.getMotionTotalSegmentCount(),
      da,
      !0
    ), this._motionData.points.updateSize(
      i.getMotionTotalPointCount(),
      ca,
      !0
    ), this._motionData.events.updateSize(
      this._motionData.eventCount,
      ga,
      !0
    );
    let a = 0, n = 0;
    for (let o = 0; o < this._motionData.curveCount; ++o) {
      i.getMotionCurveTarget(o) == Kn ? this._motionData.curves.at(o).type = ie.CubismMotionCurveTarget_Model : i.getMotionCurveTarget(o) == Jn ? this._motionData.curves.at(o).type = ie.CubismMotionCurveTarget_Parameter : i.getMotionCurveTarget(o) == Zn ? this._motionData.curves.at(o).type = ie.CubismMotionCurveTarget_PartOpacity : K(
        'Warning : Unable to get segment type from Curve! The number of "CurveCount" may be incorrect!'
      ), this._motionData.curves.at(o).id = i.getMotionCurveId(o), this._motionData.curves.at(o).baseSegmentIndex = n, this._motionData.curves.at(o).fadeInTime = i.isExistMotionCurveFadeInTime(o) ? i.getMotionCurveFadeInTime(o) : -1, this._motionData.curves.at(o).fadeOutTime = i.isExistMotionCurveFadeOutTime(o) ? i.getMotionCurveFadeOutTime(o) : -1;
      for (let l = 0; l < i.getMotionCurveSegmentCount(o); ) {
        switch (l == 0 ? (this._motionData.segments.at(n).basePointIndex = a, this._motionData.points.at(a).time = i.getMotionCurveSegment(o, l), this._motionData.points.at(a).value = i.getMotionCurveSegment(o, l + 1), a += 1, l += 2) : this._motionData.segments.at(n).basePointIndex = a - 1, i.getMotionCurveSegment(
          o,
          l
        )) {
          case G.CubismMotionSegmentType_Linear: {
            this._motionData.segments.at(n).segmentType = G.CubismMotionSegmentType_Linear, this._motionData.segments.at(n).evaluate = eo, this._motionData.points.at(a).time = i.getMotionCurveSegment(o, l + 1), this._motionData.points.at(a).value = i.getMotionCurveSegment(o, l + 2), a += 1, l += 3;
            break;
          }
          case G.CubismMotionSegmentType_Bezier: {
            this._motionData.segments.at(n).segmentType = G.CubismMotionSegmentType_Bezier, r || Qn ? this._motionData.segments.at(n).evaluate = to : this._motionData.segments.at(n).evaluate = io, this._motionData.points.at(a).time = i.getMotionCurveSegment(o, l + 1), this._motionData.points.at(a).value = i.getMotionCurveSegment(o, l + 2), this._motionData.points.at(a + 1).time = i.getMotionCurveSegment(o, l + 3), this._motionData.points.at(a + 1).value = i.getMotionCurveSegment(o, l + 4), this._motionData.points.at(a + 2).time = i.getMotionCurveSegment(o, l + 5), this._motionData.points.at(a + 2).value = i.getMotionCurveSegment(o, l + 6), a += 3, l += 7;
            break;
          }
          case G.CubismMotionSegmentType_Stepped: {
            this._motionData.segments.at(n).segmentType = G.CubismMotionSegmentType_Stepped, this._motionData.segments.at(n).evaluate = so, this._motionData.points.at(a).time = i.getMotionCurveSegment(o, l + 1), this._motionData.points.at(a).value = i.getMotionCurveSegment(o, l + 2), a += 1, l += 3;
            break;
          }
          case G.CubismMotionSegmentType_InverseStepped: {
            this._motionData.segments.at(n).segmentType = G.CubismMotionSegmentType_InverseStepped, this._motionData.segments.at(n).evaluate = ro, this._motionData.points.at(a).time = i.getMotionCurveSegment(o, l + 1), this._motionData.points.at(a).value = i.getMotionCurveSegment(o, l + 2), a += 1, l += 3;
            break;
          }
          default: {
            ce(0);
            break;
          }
        }
        ++this._motionData.curves.at(o).segmentCount, ++n;
      }
    }
    for (let o = 0; o < i.getEventCount(); ++o)
      this._motionData.events.at(o).fireTime = i.getEventTime(o), this._motionData.events.at(o).value = i.getEventValue(o);
    i.release(), i = void 0, i = null;
  }
  /**
   * モデルのパラメータ更新
   *
   * イベント発火のチェック。
   * 入力する時間は呼ばれるモーションタイミングを０とした秒数で行う。
   *
   * @param beforeCheckTimeSeconds   前回のイベントチェック時間[秒]
   * @param motionTimeSeconds        今回の再生時間[秒]
   */
  getFiredEvent(e, t) {
    this._firedEventValues.updateSize(0);
    for (let i = 0; i < this._motionData.eventCount; ++i)
      this._motionData.events.at(i).fireTime > e && this._motionData.events.at(i).fireTime <= t && this._firedEventValues.pushBack(
        new ae(this._motionData.events.at(i).value.s)
      );
    return this._firedEventValues;
  }
  /**
   * 透明度のカーブが存在するかどうかを確認する
   *
   * @returns true  -> キーが存在する
   *          false -> キーが存在しない
   */
  isExistModelOpacity() {
    for (let e = 0; e < this._motionData.curveCount; e++) {
      const t = this._motionData.curves.at(e);
      if (t.type == ie.CubismMotionCurveTarget_Model && t.id.getString().s.localeCompare(vt) == 0)
        return !0;
    }
    return !1;
  }
  /**
   * 透明度のカーブのインデックスを返す
   *
   * @returns success:透明度のカーブのインデックス
   */
  getModelOpacityIndex() {
    if (this.isExistModelOpacity())
      for (let e = 0; e < this._motionData.curveCount; e++) {
        const t = this._motionData.curves.at(e);
        if (t.type == ie.CubismMotionCurveTarget_Model && t.id.getString().s.localeCompare(vt) == 0)
          return e;
      }
    return -1;
  }
  /**
   * 透明度のIdを返す
   *
   * @param index モーションカーブのインデックス
   * @returns success:透明度のカーブのインデックス
   */
  getModelOpacityId(e) {
    if (e != -1) {
      const t = this._motionData.curves.at(e);
      if (t.type == ie.CubismMotionCurveTarget_Model && t.id.getString().s.localeCompare(vt) == 0)
        return F.getIdManager().getId(t.id.getString().s);
    }
    return null;
  }
  /**
   * 現在時間の透明度の値を返す
   *
   * @returns success:モーションの当該時間におけるOpacityの値
   */
  getModelOpacityValue() {
    return this._modelOpacity;
  }
  /**
   * デバッグ用フラグを設定する
   *
   * @param debugMode デバッグモードの有効・無効
   */
  setDebugMode(e) {
    this._debugMode = e;
  }
  _sourceFrameRate;
  // ロードしたファイルのFPS。記述が無ければデフォルト値15fpsとなる
  _loopDurationSeconds;
  // mtnファイルで定義される一連のモーションの長さ
  _motionBehavior = 1;
  _lastWeight;
  // 最後に設定された重み
  _motionData;
  // 実際のモーションデータ本体
  _eyeBlinkParameterIds;
  // 自動まばたきを適用するパラメータIDハンドルのリスト。  モデル（モデルセッティング）とパラメータを対応付ける。
  _lipSyncParameterIds;
  // リップシンクを適用するパラメータIDハンドルのリスト。  モデル（モデルセッティング）とパラメータを対応付ける。
  _modelCurveIdEyeBlink;
  // モデルが持つ自動まばたき用パラメータIDのハンドル。  モデルとモーションを対応付ける。
  _modelCurveIdLipSync;
  // モデルが持つリップシンク用パラメータIDのハンドル。  モデルとモーションを対応付ける。
  _modelCurveIdOpacity;
  // モデルが持つ不透明度用パラメータIDのハンドル。  モデルとモーションを対応付ける。
  _modelOpacity;
  // モーションから取得した不透明度
  _debugMode;
  // デバッグモードかどうか
}
var Gs;
((s) => {
  s.CubismMotion = ei;
})(Gs || (Gs = {}));
class xa extends ki {
  /**
   * コンストラクタ
   */
  constructor() {
    super(), this._currentPriority = 0, this._reservePriority = 0;
  }
  /**
   * 再生中のモーションの優先度の取得
   * @return  モーションの優先度
   */
  getCurrentPriority() {
    return this._currentPriority;
  }
  /**
   * 予約中のモーションの優先度を取得する。
   * @return  モーションの優先度
   */
  getReservePriority() {
    return this._reservePriority;
  }
  /**
   * 予約中のモーションの優先度を設定する。
   * @param   val     優先度
   */
  setReservePriority(e) {
    this._reservePriority = e;
  }
  /**
   * 優先度を設定してモーションを開始する。
   *
   * @param motion          モーション
   * @param autoDelete      再生が狩猟したモーションのインスタンスを削除するならtrue
   * @param priority        優先度
   * @return                開始したモーションの識別番号を返す。個別のモーションが終了したか否かを判定するIsFinished()の引数で使用する。開始できない時は「-1」
   */
  startMotionPriority(e, t, i) {
    return i == this._reservePriority && (this._reservePriority = 0), this._currentPriority = i, super.startMotion(e, t);
  }
  /**
   * モーションを更新して、モデルにパラメータ値を反映する。
   *
   * @param model   対象のモデル
   * @param deltaTimeSeconds    デルタ時間[秒]
   * @return  true    更新されている
   * @return  false   更新されていない
   */
  updateMotion(e, t) {
    this._userTimeSeconds += t;
    const i = super.doUpdateMotion(e, this._userTimeSeconds);
    return this.isFinished() && (this._currentPriority = 0), i;
  }
  /**
   * モーションを予約する。
   *
   * @param   priority    優先度
   * @return  true    予約できた
   * @return  false   予約できなかった
   */
  reserveMotion(e) {
    return e <= this._reservePriority || e <= this._currentPriority ? !1 : (this._reservePriority = e, !0);
  }
  _currentPriority;
  // 現在再生中のモーションの優先度
  _reservePriority;
  // 再生予定のモーションの優先度。再生中は0になる。モーションファイルを別スレッドで読み込むときの機能。
}
var Ys;
((s) => {
  s.CubismMotionManager = xa;
})(Ys || (Ys = {}));
var Xt = /* @__PURE__ */ ((s) => (s[s.CubismPhysicsTargetType_Parameter = 0] = "CubismPhysicsTargetType_Parameter", s))(Xt || {}), Me = /* @__PURE__ */ ((s) => (s[s.CubismPhysicsSource_X = 0] = "CubismPhysicsSource_X", s[s.CubismPhysicsSource_Y = 1] = "CubismPhysicsSource_Y", s[s.CubismPhysicsSource_Angle = 2] = "CubismPhysicsSource_Angle", s))(Me || {});
class no {
  constructor() {
    this.gravity = new T(0, 0), this.wind = new T(0, 0);
  }
  gravity;
  // 重力
  wind;
  // 風
}
class Oi {
  id;
  // パラメータ
  targetType;
  // 適用先の種類
}
class Pi {
  minimum;
  // 最大値
  maximum;
  // 最小値
  defalut;
  // デフォルト値
}
class ba {
  constructor() {
    this.initialPosition = new T(0, 0), this.position = new T(0, 0), this.lastPosition = new T(0, 0), this.lastGravity = new T(0, 0), this.force = new T(0, 0), this.velocity = new T(0, 0);
  }
  initialPosition;
  // 初期位置
  mobility;
  // 動きやすさ
  delay;
  // 遅れ
  acceleration;
  // 加速度
  radius;
  // 距離
  position;
  // 現在の位置
  lastPosition;
  // 最後の位置
  lastGravity;
  // 最後の重力
  force;
  // 現在かかっている力
  velocity;
  // 現在の速度
}
class Sa {
  constructor() {
    this.normalizationPosition = new Pi(), this.normalizationAngle = new Pi();
  }
  inputCount;
  // 入力の個数
  outputCount;
  // 出力の個数
  particleCount;
  // 物理点の個数
  baseInputIndex;
  // 入力の最初のインデックス
  baseOutputIndex;
  // 出力の最初のインデックス
  baseParticleIndex;
  // 物理点の最初のインデックス
  normalizationPosition;
  // 正規化された位置
  normalizationAngle;
  // 正規化された角度
}
class Ca {
  constructor() {
    this.source = new Oi();
  }
  source;
  // 入力元のパラメータ
  sourceParameterIndex;
  // 入力元のパラメータのインデックス
  weight;
  // 重み
  type;
  // 入力の種類
  reflect;
  // 値が反転されているかどうか
  getNormalizedParameterValue;
  // 正規化されたパラメータ値の取得関数
}
class Ma {
  constructor() {
    this.destination = new Oi(), this.translationScale = new T(0, 0);
  }
  destination;
  // 出力先のパラメータ
  destinationParameterIndex;
  // 出力先のパラメータのインデックス
  vertexIndex;
  // 振り子のインデックス
  translationScale;
  // 移動値のスケール
  angleScale;
  // 角度のスケール
  weight;
  // 重み
  type;
  // 出力の種類
  reflect;
  // 値が反転されているかどうか
  valueBelowMinimum;
  // 最小値を下回った時の値
  valueExceededMaximum;
  // 最大値をこえた時の値
  getValue;
  // 物理演算の値の取得関数
  getScale;
  // 物理演算のスケール値の取得関数
}
class va {
  constructor() {
    this.settings = new w(), this.inputs = new w(), this.outputs = new w(), this.particles = new w(), this.gravity = new T(0, 0), this.wind = new T(0, 0), this.fps = 0;
  }
  subRigCount;
  // 物理演算の物理点の個数
  settings;
  // 物理演算の物理点の管理のリスト
  inputs;
  // 物理演算の入力のリスト
  outputs;
  // 物理演算の出力のリスト
  particles;
  // 物理演算の物理点のリスト
  gravity;
  // 重力
  wind;
  // 風
  fps;
  //物理演算動作FPS
}
var Ws;
((s) => {
  s.CubismPhysicsInput = Ca, s.CubismPhysicsNormalization = Pi, s.CubismPhysicsOutput = Ma, s.CubismPhysicsParameter = Oi, s.CubismPhysicsParticle = ba, s.CubismPhysicsRig = va, s.CubismPhysicsSource = Me, s.CubismPhysicsSubRig = Sa, s.CubismPhysicsTargetType = Xt, s.PhysicsJsonEffectiveForces = no;
})(Ws || (Ws = {}));
const je = "Position", hi = "X", ci = "Y", di = "Angle", Hs = "Type", js = "Id", _e = "Meta", Pt = "EffectiveForces", oo = "TotalInputCount", lo = "TotalOutputCount", uo = "PhysicsSettingCount", $s = "Gravity", Ks = "Wind", ho = "VertexCount", co = "Fps", U = "PhysicsSettings", Oe = "Normalization", Js = "Minimum", Zs = "Maximum", Qs = "Default", er = "Reflect", tr = "Weight", $e = "Input", mo = "Source", Be = "Output", go = "Scale", po = "VertexIndex", fo = "Destination", Ie = "Vertices", _o = "Mobility", yo = "Delay", xo = "Radius", bo = "Acceleration";
class Pa {
  /**
   * コンストラクタ
   * @param buffer physics3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   */
  constructor(e, t) {
    this._json = H.create(e, t);
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    H.delete(this._json);
  }
  /**
   * 重力の取得
   * @return 重力
   */
  getGravity() {
    const e = new T(0, 0);
    return e.x = this._json.getRoot().getValueByString(_e).getValueByString(Pt).getValueByString($s).getValueByString(hi).toFloat(), e.y = this._json.getRoot().getValueByString(_e).getValueByString(Pt).getValueByString($s).getValueByString(ci).toFloat(), e;
  }
  /**
   * 風の取得
   * @return 風
   */
  getWind() {
    const e = new T(0, 0);
    return e.x = this._json.getRoot().getValueByString(_e).getValueByString(Pt).getValueByString(Ks).getValueByString(hi).toFloat(), e.y = this._json.getRoot().getValueByString(_e).getValueByString(Pt).getValueByString(Ks).getValueByString(ci).toFloat(), e;
  }
  /**
   * 物理演算設定FPSの取得
   * @return 物理演算設定FPS
   */
  getFps() {
    return this._json.getRoot().getValueByString(_e).getValueByString(co).toFloat(0);
  }
  /**
   * 物理店の管理の個数の取得
   * @return 物理店の管理の個数
   */
  getSubRigCount() {
    return this._json.getRoot().getValueByString(_e).getValueByString(uo).toInt();
  }
  /**
   * 入力の総合計の取得
   * @return 入力の総合計
   */
  getTotalInputCount() {
    return this._json.getRoot().getValueByString(_e).getValueByString(oo).toInt();
  }
  /**
   * 出力の総合計の取得
   * @return 出力の総合計
   */
  getTotalOutputCount() {
    return this._json.getRoot().getValueByString(_e).getValueByString(lo).toInt();
  }
  /**
   * 物理点の個数の取得
   * @return 物理点の個数
   */
  getVertexCount() {
    return this._json.getRoot().getValueByString(_e).getValueByString(ho).toInt();
  }
  /**
   * 正規化された位置の最小値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された位置の最小値
   */
  getNormalizationPositionMinimumValue(e) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Oe).getValueByString(je).getValueByString(Js).toFloat();
  }
  /**
   * 正規化された位置の最大値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された位置の最大値
   */
  getNormalizationPositionMaximumValue(e) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Oe).getValueByString(je).getValueByString(Zs).toFloat();
  }
  /**
   * 正規化された位置のデフォルト値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された位置のデフォルト値
   */
  getNormalizationPositionDefaultValue(e) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Oe).getValueByString(je).getValueByString(Qs).toFloat();
  }
  /**
   * 正規化された角度の最小値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された角度の最小値
   */
  getNormalizationAngleMinimumValue(e) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Oe).getValueByString(di).getValueByString(Js).toFloat();
  }
  /**
   * 正規化された角度の最大値の取得
   * @param physicsSettingIndex
   * @return 正規化された角度の最大値
   */
  getNormalizationAngleMaximumValue(e) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Oe).getValueByString(di).getValueByString(Zs).toFloat();
  }
  /**
   * 正規化された角度のデフォルト値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された角度のデフォルト値
   */
  getNormalizationAngleDefaultValue(e) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Oe).getValueByString(di).getValueByString(Qs).toFloat();
  }
  /**
   * 入力の個数の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 入力の個数
   */
  getInputCount(e) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString($e).getVector().getSize();
  }
  /**
   * 入力の重みの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param inputIndex 入力のインデックス
   * @return 入力の重み
   */
  getInputWeight(e, t) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString($e).getValueByIndex(t).getValueByString(tr).toFloat();
  }
  /**
   * 入力の反転の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param inputIndex 入力のインデックス
   * @return 入力の反転
   */
  getInputReflect(e, t) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString($e).getValueByIndex(t).getValueByString(er).toBoolean();
  }
  /**
   * 入力の種類の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param inputIndex 入力のインデックス
   * @return 入力の種類
   */
  getInputType(e, t) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString($e).getValueByIndex(t).getValueByString(Hs).getRawString();
  }
  /**
   * 入力元のIDの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param inputIndex 入力のインデックス
   * @return 入力元のID
   */
  getInputSourceId(e, t) {
    return F.getIdManager().getId(
      this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString($e).getValueByIndex(t).getValueByString(mo).getValueByString(js).getRawString()
    );
  }
  /**
   * 出力の個数の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 出力の個数
   */
  getOutputCount(e) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Be).getVector().getSize();
  }
  /**
   * 出力の物理点のインデックスの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の物理点のインデックス
   */
  getOutputVertexIndex(e, t) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Be).getValueByIndex(t).getValueByString(po).toInt();
  }
  /**
   * 出力の角度のスケールを取得する
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の角度のスケール
   */
  getOutputAngleScale(e, t) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Be).getValueByIndex(t).getValueByString(go).toFloat();
  }
  /**
   * 出力の重みの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の重み
   */
  getOutputWeight(e, t) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Be).getValueByIndex(t).getValueByString(tr).toFloat();
  }
  /**
   * 出力先のIDの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力先のID
   */
  getOutputDestinationId(e, t) {
    return F.getIdManager().getId(
      this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Be).getValueByIndex(t).getValueByString(fo).getValueByString(js).getRawString()
    );
  }
  /**
   * 出力の種類の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の種類
   */
  getOutputType(e, t) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Be).getValueByIndex(t).getValueByString(Hs).getRawString();
  }
  /**
   * 出力の反転の取得
   * @param physicsSettingIndex 物理演算のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の反転
   */
  getOutputReflect(e, t) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Be).getValueByIndex(t).getValueByString(er).toBoolean();
  }
  /**
   * 物理点の個数の取得
   * @param physicsSettingIndex 物理演算男設定のインデックス
   * @return 物理点の個数
   */
  getParticleCount(e) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Ie).getVector().getSize();
  }
  /**
   * 物理点の動きやすさの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param vertexIndex 物理点のインデックス
   * @return 物理点の動きやすさ
   */
  getParticleMobility(e, t) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Ie).getValueByIndex(t).getValueByString(_o).toFloat();
  }
  /**
   * 物理点の遅れの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param vertexIndex 物理点のインデックス
   * @return 物理点の遅れ
   */
  getParticleDelay(e, t) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Ie).getValueByIndex(t).getValueByString(yo).toFloat();
  }
  /**
   * 物理点の加速度の取得
   * @param physicsSettingIndex 物理演算の設定
   * @param vertexIndex 物理点のインデックス
   * @return 物理点の加速度
   */
  getParticleAcceleration(e, t) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Ie).getValueByIndex(t).getValueByString(bo).toFloat();
  }
  /**
   * 物理点の距離の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param vertexIndex 物理点のインデックス
   * @return 物理点の距離
   */
  getParticleRadius(e, t) {
    return this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Ie).getValueByIndex(t).getValueByString(xo).toFloat();
  }
  /**
   * 物理点の位置の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param vertexInde 物理点のインデックス
   * @return 物理点の位置
   */
  getParticlePosition(e, t) {
    const i = new T(0, 0);
    return i.x = this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Ie).getValueByIndex(t).getValueByString(je).getValueByString(hi).toFloat(), i.y = this._json.getRoot().getValueByString(U).getValueByIndex(e).getValueByString(Ie).getValueByIndex(t).getValueByString(je).getValueByString(ci).toFloat(), i;
  }
  _json;
  // physics3.jsonデータ
}
var ir;
((s) => {
  s.CubismPhysicsJson = Pa;
})(ir || (ir = {}));
const sr = "X", rr = "Y", ar = "Angle", So = 5, wi = 100, nr = 1e-3, Co = 5;
class ht {
  /**
   * インスタンスの作成
   * @param buffer    physics3.jsonが読み込まれているバッファ
   * @param size      バッファのサイズ
   * @return 作成されたインスタンス
   */
  static create(e, t) {
    const i = new ht();
    return i.parse(e, t), i._physicsRig.gravity.y = 0, i;
  }
  /**
   * インスタンスを破棄する
   * @param physics 破棄するインスタンス
   */
  static delete(e) {
    e != null && (e.release(), e = null);
  }
  inputViews = [];
  outputViews = [];
  particleViews = [];
  /**
   * physics3.jsonをパースする。
   * @param physicsJson physics3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   */
  parse(e, t) {
    this.inputViews.length = this.outputViews.length = this.particleViews.length = 0, this._physicsRig = new va();
    let i = new Pa(e, t);
    this._physicsRig.gravity = i.getGravity(), this._physicsRig.wind = i.getWind(), this._physicsRig.subRigCount = i.getSubRigCount(), this._physicsRig.fps = i.getFps(), this._physicsRig.settings.updateSize(
      this._physicsRig.subRigCount,
      Sa,
      !0
    ), this._physicsRig.inputs.updateSize(
      i.getTotalInputCount(),
      Ca,
      !0
    ), this._physicsRig.outputs.updateSize(
      i.getTotalOutputCount(),
      Ma,
      !0
    ), this._physicsRig.particles.updateSize(
      i.getVertexCount(),
      ba,
      !0
    ), this._currentRigOutputs.clear(), this._previousRigOutputs.clear();
    let r = 0, a = 0, n = 0;
    for (let o = 0; o < this._physicsRig.settings.getSize(); ++o) {
      this._physicsRig.settings.at(o).normalizationPosition.minimum = i.getNormalizationPositionMinimumValue(o), this._physicsRig.settings.at(o).normalizationPosition.maximum = i.getNormalizationPositionMaximumValue(o), this._physicsRig.settings.at(o).normalizationPosition.defalut = i.getNormalizationPositionDefaultValue(o), this._physicsRig.settings.at(o).normalizationAngle.minimum = i.getNormalizationAngleMinimumValue(o), this._physicsRig.settings.at(o).normalizationAngle.maximum = i.getNormalizationAngleMaximumValue(o), this._physicsRig.settings.at(o).normalizationAngle.defalut = i.getNormalizationAngleDefaultValue(o), this._physicsRig.settings.at(o).inputCount = i.getInputCount(o), this._physicsRig.settings.at(o).baseInputIndex = r;
      for (let h = 0; h < this._physicsRig.settings.at(o).inputCount; ++h)
        this._physicsRig.inputs.at(r + h).sourceParameterIndex = -1, this._physicsRig.inputs.at(r + h).weight = i.getInputWeight(
          o,
          h
        ), this._physicsRig.inputs.at(r + h).reflect = i.getInputReflect(o, h), i.getInputType(o, h) == sr ? (this._physicsRig.inputs.at(r + h).type = Me.CubismPhysicsSource_X, this._physicsRig.inputs.at(
          r + h
        ).getNormalizedParameterValue = vo) : i.getInputType(o, h) == rr ? (this._physicsRig.inputs.at(r + h).type = Me.CubismPhysicsSource_Y, this._physicsRig.inputs.at(
          r + h
        ).getNormalizedParameterValue = Po) : i.getInputType(o, h) == ar && (this._physicsRig.inputs.at(r + h).type = Me.CubismPhysicsSource_Angle, this._physicsRig.inputs.at(
          r + h
        ).getNormalizedParameterValue = wo), this._physicsRig.inputs.at(r + h).source.targetType = Xt.CubismPhysicsTargetType_Parameter, this._physicsRig.inputs.at(r + h).source.id = i.getInputSourceId(o, h);
      r += this._physicsRig.settings.at(o).inputCount, this._physicsRig.settings.at(o).outputCount = i.getOutputCount(o), this._physicsRig.settings.at(o).baseOutputIndex = a;
      const l = new or();
      l.outputs.resize(
        this._physicsRig.settings.at(o).outputCount
      );
      const u = new or();
      u.outputs.resize(
        this._physicsRig.settings.at(o).outputCount
      );
      for (let h = 0; h < this._physicsRig.settings.at(o).outputCount; ++h)
        l.outputs.set(h, 0), u.outputs.set(h, 0), this._physicsRig.outputs.at(a + h).destinationParameterIndex = -1, this._physicsRig.outputs.at(a + h).vertexIndex = i.getOutputVertexIndex(o, h), this._physicsRig.outputs.at(a + h).angleScale = i.getOutputAngleScale(o, h), this._physicsRig.outputs.at(a + h).weight = i.getOutputWeight(o, h), this._physicsRig.outputs.at(a + h).destination.targetType = Xt.CubismPhysicsTargetType_Parameter, this._physicsRig.outputs.at(a + h).destination.id = i.getOutputDestinationId(o, h), i.getOutputType(o, h) == sr ? (this._physicsRig.outputs.at(a + h).type = Me.CubismPhysicsSource_X, this._physicsRig.outputs.at(a + h).getValue = Bo, this._physicsRig.outputs.at(a + h).getScale = Ao) : i.getOutputType(o, h) == rr ? (this._physicsRig.outputs.at(a + h).type = Me.CubismPhysicsSource_Y, this._physicsRig.outputs.at(a + h).getValue = Io, this._physicsRig.outputs.at(a + h).getScale = Ro) : i.getOutputType(o, h) == ar && (this._physicsRig.outputs.at(a + h).type = Me.CubismPhysicsSource_Angle, this._physicsRig.outputs.at(a + h).getValue = To, this._physicsRig.outputs.at(a + h).getScale = Fo), this._physicsRig.outputs.at(a + h).reflect = i.getOutputReflect(o, h);
      this._currentRigOutputs.pushBack(l), this._previousRigOutputs.pushBack(u), a += this._physicsRig.settings.at(o).outputCount, this._physicsRig.settings.at(o).particleCount = i.getParticleCount(o), this._physicsRig.settings.at(o).baseParticleIndex = n;
      for (let h = 0; h < this._physicsRig.settings.at(o).particleCount; ++h)
        this._physicsRig.particles.at(n + h).mobility = i.getParticleMobility(o, h), this._physicsRig.particles.at(n + h).delay = i.getParticleDelay(o, h), this._physicsRig.particles.at(n + h).acceleration = i.getParticleAcceleration(o, h), this._physicsRig.particles.at(n + h).radius = i.getParticleRadius(o, h), this._physicsRig.particles.at(n + h).position = i.getParticlePosition(o, h);
      n += this._physicsRig.settings.at(o).particleCount;
    }
    for (let o = 0; o < this._physicsRig.subRigCount; o++) {
      const l = this._physicsRig.settings.at(o);
      this.inputViews[o] = Array.from({ length: l.inputCount }, (u, h) => this._physicsRig.inputs.at(l.baseInputIndex + h)), this.outputViews[o] = Array.from({ length: l.outputCount }, (u, h) => this._physicsRig.outputs.at(l.baseOutputIndex + h)), this.particleViews[o] = Array.from({ length: l.particleCount }, (u, h) => this._physicsRig.particles.at(l.baseParticleIndex + h));
    }
    this.initialize(), i.release(), i = void 0, i = null;
  }
  /**
   * 現在のパラメータ値で物理演算が安定化する状態を演算する。
   * @param model 物理演算の結果を適用するモデル
   */
  stabilization(e) {
    let t, i, r, a;
    const n = new T();
    let o, l, u, h;
    const c = e.getModel().parameters.values, d = e.getModel().parameters.maximumValues, m = e.getModel().parameters.minimumValues, g = e.getModel().parameters.defaultValues;
    (this._parameterCaches?.length ?? 0) < e.getParameterCount() && (this._parameterCaches = new Float32Array(e.getParameterCount())), (this._parameterInputCaches?.length ?? 0) < e.getParameterCount() && (this._parameterInputCaches = new Float32Array(e.getParameterCount()));
    for (let p = 0; p < e.getParameterCount(); ++p)
      this._parameterCaches[p] = c[p], this._parameterInputCaches[p] = c[p];
    for (let p = 0; p < this._physicsRig.subRigCount; ++p) {
      t = { angle: 0 }, n.x = 0, n.y = 0, o = this._physicsRig.settings.at(p), l = this.inputViews[p], u = this.outputViews[p], h = this.particleViews[p];
      for (let f = 0; f < o.inputCount; ++f)
        i = l[f].weight / wi, l[f].sourceParameterIndex == -1 && (l[f].sourceParameterIndex = e.getParameterIndex(
          l[f].source.id
        )), l[f].getNormalizedParameterValue(
          n,
          t,
          c[l[f].sourceParameterIndex],
          m[l[f].sourceParameterIndex],
          d[l[f].sourceParameterIndex],
          g[l[f].sourceParameterIndex],
          o.normalizationPosition,
          o.normalizationAngle,
          l[f].reflect,
          i
        ), this._parameterCaches[l[f].sourceParameterIndex] = c[l[f].sourceParameterIndex];
      r = I.degreesToRadian(-t.angle), n.x = n.x * I.cos(r) - n.y * I.sin(r), n.y = n.x * I.sin(r) + n.y * I.cos(r), Do(
        h,
        o.particleCount,
        n,
        t.angle,
        this._options.wind,
        nr * o.normalizationPosition.maximum
      );
      for (let f = 0; f < o.outputCount; ++f) {
        const y = u[f].vertexIndex;
        if (u[f].destinationParameterIndex == -1 && (u[f].destinationParameterIndex = e.getParameterIndex(
          u[f].destination.id
        )), y < 1 || y >= o.particleCount)
          continue;
        let S = new T();
        S = h[y].position.substract(
          h[y - 1].position
        ), a = u[f].getValue(
          S,
          h,
          y,
          u[f].reflect,
          this._options.gravity
        ), this._currentRigOutputs.at(p).outputs.set(f, a), this._previousRigOutputs.at(p).outputs.set(f, a);
        const x = u[f].destinationParameterIndex;
        mi(
          c,
          m[x],
          d[x],
          a,
          u[f],
          x
        ), this._parameterCaches[x] = c[x];
      }
    }
  }
  /**
   * 物理演算の評価
   *
   * Pendulum interpolation weights
   *
   * 振り子の計算結果は保存され、パラメータへの出力は保存された前回の結果で補間されます。
   * The result of the pendulum calculation is saved and
   * the output to the parameters is interpolated with the saved previous result of the pendulum calculation.
   *
   * 図で示すと[1]と[2]で補間されます。
   * The figure shows the interpolation between [1] and [2].
   *
   * 補間の重みは最新の振り子計算タイミングと次回のタイミングの間で見た現在時間で決定する。
   * The weight of the interpolation are determined by the current time seen between
   * the latest pendulum calculation timing and the next timing.
   *
   * 図で示すと[2]と[4]の間でみた(3)の位置の重みになる。
   * Figure shows the weight of position (3) as seen between [2] and [4].
   *
   * 解釈として振り子計算のタイミングと重み計算のタイミングがズレる。
   * As an interpretation, the pendulum calculation and weights are misaligned.
   *
   * physics3.jsonにFPS情報が存在しない場合は常に前の振り子状態で設定される。
   * If there is no FPS information in physics3.json, it is always set in the previous pendulum state.
   *
   * この仕様は補間範囲を逸脱したことが原因の震えたような見た目を回避を目的にしている。
   * The purpose of this specification is to avoid the quivering appearance caused by deviations from the interpolation range.
   *
   * ------------ time -------------->
   *
   *                 |+++++|------| <- weight
   * ==[1]====#=====[2]---(3)----(4)
   *          ^ output contents
   *
   * 1:_previousRigOutputs
   * 2:_currentRigOutputs
   * 3:_currentRemainTime (now rendering)
   * 4:next particles timing
   * @param model 物理演算の結果を適用するモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   */
  evaluate(e, t) {
    let i, r, a, n;
    const o = new T();
    let l, u, h, c;
    if (0 >= t)
      return;
    const d = e.getModel().parameters.values, m = e.getModel().parameters.maximumValues, g = e.getModel().parameters.minimumValues, p = e.getModel().parameters.defaultValues;
    let f;
    if (this._currentRemainTime += t, this._currentRemainTime > Co && (this._currentRemainTime = 0), (this._parameterCaches?.length ?? 0) < e.getParameterCount() && (this._parameterCaches = new Float32Array(e.getParameterCount())), (this._parameterInputCaches?.length ?? 0) < e.getParameterCount()) {
      this._parameterInputCaches = new Float32Array(e.getParameterCount());
      for (let S = 0; S < e.getParameterCount(); ++S)
        this._parameterInputCaches[S] = d[S];
    }
    for (this._physicsRig.fps > 0 ? f = 1 / this._physicsRig.fps : f = t; this._currentRemainTime >= f; ) {
      for (let x = 0; x < this._physicsRig.subRigCount; ++x) {
        l = this._physicsRig.settings.at(x), h = this.outputViews[x];
        for (let b = 0; b < l.outputCount; ++b)
          this._previousRigOutputs.at(x).outputs.set(
            b,
            this._currentRigOutputs.at(x).outputs.at(b)
          );
      }
      const S = f / this._currentRemainTime;
      for (let x = 0; x < e.getParameterCount(); ++x)
        this._parameterCaches[x] = this._parameterInputCaches[x] * (1 - S) + d[x] * S, this._parameterInputCaches[x] = this._parameterCaches[x];
      for (let x = 0; x < this._physicsRig.subRigCount; ++x) {
        i = { angle: 0 }, o.x = 0, o.y = 0, l = this._physicsRig.settings.at(x), u = this.inputViews[x], h = this.outputViews[x], c = this.particleViews[x];
        for (let b = 0; b < l.inputCount; ++b)
          r = u[b].weight / wi, u[b].sourceParameterIndex == -1 && (u[b].sourceParameterIndex = e.getParameterIndex(
            u[b].source.id
          )), u[b].getNormalizedParameterValue(
            o,
            i,
            this._parameterCaches[u[b].sourceParameterIndex],
            g[u[b].sourceParameterIndex],
            m[u[b].sourceParameterIndex],
            p[u[b].sourceParameterIndex],
            l.normalizationPosition,
            l.normalizationAngle,
            u[b].reflect,
            r
          );
        a = I.degreesToRadian(-i.angle), o.x = o.x * I.cos(a) - o.y * I.sin(a), o.y = o.x * I.sin(a) + o.y * I.cos(a), Vo(
          c,
          l.particleCount,
          o,
          i.angle,
          this._options.wind,
          nr * l.normalizationPosition.maximum,
          f,
          So
        );
        for (let b = 0; b < l.outputCount; ++b) {
          const M = h[b].vertexIndex;
          if (h[b].destinationParameterIndex == -1 && (h[b].destinationParameterIndex = e.getParameterIndex(h[b].destination.id)), M < 1 || M >= l.particleCount)
            continue;
          const v = new T();
          v.x = c[M].position.x - c[M - 1].position.x, v.y = c[M].position.y - c[M - 1].position.y, n = h[b].getValue(
            v,
            c,
            M,
            h[b].reflect,
            this._options.gravity
          ), this._currentRigOutputs.at(x).outputs.set(b, n);
          const R = h[b].destinationParameterIndex;
          mi(
            this._parameterCaches,
            g[R],
            m[R],
            n,
            h[b],
            R
          );
        }
      }
      this._currentRemainTime -= f;
    }
    const y = this._currentRemainTime / f;
    this.interpolate(e, y);
  }
  /**
   * 物理演算結果の適用
   * 振り子演算の最新の結果と一つ前の結果から指定した重みで適用する。
   * @param model 物理演算の結果を適用するモデル
   * @param weight 最新結果の重み
   */
  interpolate(e, t) {
    let i, r;
    const a = e.getModel().parameters.values, n = e.getModel().parameters.maximumValues, o = e.getModel().parameters.minimumValues;
    for (let l = 0; l < this._physicsRig.subRigCount; ++l) {
      r = this._physicsRig.settings.at(l), i = this.outputViews[l];
      for (let u = 0; u < r.outputCount; ++u) {
        if (i[u].destinationParameterIndex == -1)
          continue;
        const h = i[u].destinationParameterIndex;
        mi(
          a,
          o[h],
          n[h],
          this._previousRigOutputs.at(l).outputs.at(u) * (1 - t) + this._currentRigOutputs.at(l).outputs.at(u) * t,
          i[u],
          h
        );
      }
    }
  }
  /**
   * オプションの設定
   * @param options オプション
   */
  setOptions(e) {
    this._options = e;
  }
  /**
   * オプションの取得
   * @return オプション
   */
  getOption() {
    return this._options;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._physicsRig = null, this._options = new wa(), this._options.gravity.y = -1, this._options.gravity.x = 0, this._options.wind.x = 0, this._options.wind.y = 0, this._currentRigOutputs = new w(), this._previousRigOutputs = new w(), this._currentRemainTime = 0, this._parameterCaches = null, this._parameterInputCaches = null;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this.inputViews.length = this.outputViews.length = this.particleViews.length = 0, this._physicsRig = void 0, this._physicsRig = null;
  }
  /**
   * 初期化する
   */
  initialize() {
    let e, t, i;
    for (let r = 0; r < this._physicsRig.subRigCount; ++r) {
      t = this._physicsRig.settings.at(r), e = this.particleViews[r], e[0].initialPosition = new T(0, 0), e[0].lastPosition = new T(
        e[0].initialPosition.x,
        e[0].initialPosition.y
      ), e[0].lastGravity = new T(0, -1), e[0].lastGravity.y *= -1, e[0].velocity = new T(0, 0), e[0].force = new T(0, 0);
      for (let a = 1; a < t.particleCount; ++a)
        i = new T(0, 0), i.y = e[a].radius, e[a].initialPosition = new T(
          e[a - 1].initialPosition.x + i.x,
          e[a - 1].initialPosition.y + i.y
        ), e[a].position = new T(
          e[a].initialPosition.x,
          e[a].initialPosition.y
        ), e[a].lastPosition = new T(
          e[a].initialPosition.x,
          e[a].initialPosition.y
        ), e[a].lastGravity = new T(0, -1), e[a].lastGravity.y *= -1, e[a].velocity = new T(0, 0), e[a].force = new T(0, 0);
    }
  }
  _physicsRig;
  // 物理演算のデータ
  _options;
  // オプション
  _currentRigOutputs;
  ///< 最新の振り子計算の結果
  _previousRigOutputs;
  ///< 一つ前の振り子計算の結果
  _currentRemainTime;
  ///< 物理演算が処理していない時間
  _parameterCaches;
  ///< Evaluateで利用するパラメータのキャッシュ
  _parameterInputCaches;
  ///< UpdateParticlesが動くときの入力をキャッシュ
}
class wa {
  constructor() {
    this.gravity = new T(0, 0), this.wind = new T(0, 0);
  }
  gravity;
  // 重力方向
  wind;
  // 風の方向
}
class or {
  constructor() {
    this.outputs = new w(0);
  }
  outputs;
  // 物理演算出力結果
}
function Mo(s) {
  let e = 0;
  return s > 0 ? e = 1 : s < 0 && (e = -1), e;
}
function vo(s, e, t, i, r, a, n, o, l, u) {
  s.x += Ui(
    t,
    i,
    r,
    a,
    n.minimum,
    n.maximum,
    n.defalut,
    l
  ) * u;
}
function Po(s, e, t, i, r, a, n, o, l, u) {
  s.y += Ui(
    t,
    i,
    r,
    a,
    n.minimum,
    n.maximum,
    n.defalut,
    l
  ) * u;
}
function wo(s, e, t, i, r, a, n, o, l, u) {
  e.angle += Ui(
    t,
    i,
    r,
    a,
    o.minimum,
    o.maximum,
    o.defalut,
    l
  ) * u;
}
function Bo(s, e, t, i, r) {
  let a = s.x;
  return i && (a *= -1), a;
}
function Io(s, e, t, i, r) {
  let a = s.y;
  return i && (a *= -1), a;
}
function To(s, e, t, i, r) {
  let a;
  return t >= 2 ? r = e[t - 1].position.substract(
    e[t - 2].position
  ) : r = r.multiplyByScaler(-1), a = I.directionToRadian(r, s), i && (a *= -1), a;
}
function Eo(s, e) {
  const t = I.max(s, e), i = I.min(s, e);
  return I.abs(t - i);
}
function Lo(s, e) {
  return I.min(s, e) + Eo(s, e) / 2;
}
function Ao(s, e) {
  return s.x;
}
function Ro(s, e) {
  return s.y;
}
function Fo(s, e) {
  return e;
}
function Vo(s, e, t, i, r, a, n, o) {
  s[0].position.x = t.x, s[0].position.y = t.y;
  const l = I.radianToDirection(I.degreesToRadian(i));
  l.normalize();
  for (let u = 1; u < e; u++) {
    const h = s[u], c = s[u - 1].position;
    h.force.x = l.x * h.acceleration + r.x, h.force.y = l.y * h.acceleration + r.y, h.lastPosition.x = h.position.x, h.lastPosition.y = h.position.y;
    const d = h.delay * n * 30;
    let m = h.position.x - c.x, g = h.position.y - c.y;
    const p = I.directionToRadian(h.lastGravity, l) / o, f = I.cos(p), y = I.sin(p);
    m = f * m - g * y, g = y * m + g * f, h.position.x = c.x + m + h.velocity.x * d + h.force.x * d * d, h.position.y = c.y + g + h.velocity.y * d + h.force.y * d * d, m = h.position.x - c.x, g = h.position.y - c.y;
    const S = Math.pow(m * m + g * g, 0.5);
    h.position.x = c.x + m / S * h.radius, h.position.y = c.y + g / S * h.radius, I.abs(h.position.x) < a && (h.position.x = 0), d !== 0 && (h.velocity.x = (h.position.x - h.lastPosition.x) / d * h.mobility, h.velocity.y = (h.position.y - h.lastPosition.y) / d * h.mobility), h.force.x = h.force.y = 0, h.lastGravity.x = l.x, h.lastGravity.y = l.y;
  }
}
function Do(s, e, t, i, r, a) {
  let n = new T(0, 0);
  s[0].position = new T(
    t.x,
    t.y
  );
  const o = I.degreesToRadian(i), l = I.radianToDirection(o);
  l.normalize();
  for (let u = 1; u < e; ++u)
    s[u].force = l.multiplyByScaler(s[u].acceleration).add(r), s[u].lastPosition = new T(
      s[u].position.x,
      s[u].position.y
    ), s[u].velocity = new T(0, 0), n = s[u].force, n.normalize(), n = n.multiplyByScaler(s[u].radius), s[u].position = s[u - 1].position.add(n), I.abs(s[u].position.x) < a && (s[u].position.x = 0), s[u].force = new T(0, 0), s[u].lastGravity = new T(
      l.x,
      l.y
    );
}
function mi(s, e, t, i, r, a = 0) {
  let n;
  const o = r.getScale(
    r.translationScale,
    r.angleScale
  );
  n = i * o, n < e ? (n < r.valueBelowMinimum && (r.valueBelowMinimum = n), n = e) : n > t && (n > r.valueExceededMaximum && (r.valueExceededMaximum = n), n = t);
  const l = r.weight / wi;
  l >= 1 || (n = s[a] * (1 - l) + n * l), s[a] = n;
}
function Ui(s, e, t, i, r, a, n, o) {
  let l = 0;
  const u = I.max(t, e);
  u < s && (s = u);
  const h = I.min(t, e);
  h > s && (s = h);
  const c = I.min(
    r,
    a
  ), d = I.max(
    r,
    a
  ), m = n, g = Lo(h, u), p = s - g;
  switch (Mo(p)) {
    case 1: {
      const f = d - m, y = u - g;
      y != 0 && (l = p * (f / y), l += m);
      break;
    }
    case -1: {
      const f = c - m, y = h - g;
      y != 0 && (l = p * (f / y), l += m);
      break;
    }
    case 0: {
      l = m;
      break;
    }
  }
  return o ? l : l * -1;
}
var lr;
((s) => {
  s.CubismPhysics = ht, s.Options = wa;
})(lr || (lr = {}));
const ur = 0, hr = 1, Bi = 2, ko = Object.freeze([0, 0, 1, 0]);
function Ni(s) {
  const [e, t, i, r] = ko;
  s.disableVertexAttribArray(Bi), s.vertexAttrib4f(Bi, e, t, i, r);
}
class Oo {
  constructor(e, t) {
    this.gl = e;
    const i = t.getDrawableCount();
    this.multiDraw = e.getExtension("WEBGL_multi_draw"), this.batchCounts = new Int32Array(i), this.batchOffsets = new Int32Array(i), this.vertexOffsets = new Uint32Array(i), this.indexOffsets = new Uint32Array(i), this.counts = new Uint32Array(i), this.revisions = new Float64Array(i);
    let r = 0, a = 0;
    for (let m = 0; m < i; m++)
      this.vertexOffsets[m] = r, this.indexOffsets[m] = a, this.counts[m] = t.getDrawableVertexIndexCount(m), r += t.getDrawableVertices(m).length, a += this.counts[m];
    this.positions = new Float32Array(r);
    const n = new Float32Array(r), o = r / 2 < 65536 ? Uint16Array : Uint32Array;
    this.indexType = o === Uint16Array ? e.UNSIGNED_SHORT : e.UNSIGNED_INT;
    const l = new o(a);
    for (let m = 0; m < i; m++) {
      const g = this.vertexOffsets[m];
      this.positions.set(t.getDrawableVertices(m), g), n.set(t.getDrawableVertexUvs(m), g);
      const p = t.getDrawableVertexIndices(m), f = this.indexOffsets[m];
      this.indexOffsets[m] *= o.BYTES_PER_ELEMENT;
      for (let y = 0; y < p.length; y++) l[f + y] = p[y] + g / 2;
      this.revisions[m] = t.getDrawableGeometryRevision(m);
    }
    const u = e.createVertexArray(), h = e.createBuffer(), c = e.createBuffer(), d = e.createBuffer();
    if (!u || !h || !c || !d)
      throw e.deleteVertexArray(u), e.deleteBuffer(h), e.deleteBuffer(c), e.deleteBuffer(d), new Error("Cubism geometry allocation failed");
    this.vao = u, this.vertex = h, this.uv = c, this.indices = d, e.bindVertexArray(u), e.bindBuffer(e.ARRAY_BUFFER, h), e.bufferData(e.ARRAY_BUFFER, this.positions, e.DYNAMIC_DRAW), e.enableVertexAttribArray(0), e.vertexAttribPointer(0, 2, e.FLOAT, !1, 0, 0), e.bindBuffer(e.ARRAY_BUFFER, c), e.bufferData(e.ARRAY_BUFFER, n, e.STATIC_DRAW), e.enableVertexAttribArray(1), e.vertexAttribPointer(1, 2, e.FLOAT, !1, 0, 0), Ni(e), e.bindBuffer(e.ELEMENT_ARRAY_BUFFER, d), e.bufferData(e.ELEMENT_ARRAY_BUFFER, l, e.STATIC_DRAW), e.bindVertexArray(null), this.revision = t.getGeometryRevision();
  }
  gl;
  vao;
  vertex;
  uv;
  indices;
  indexType;
  positions;
  vertexOffsets;
  indexOffsets;
  counts;
  revisions;
  revision;
  bound = !1;
  multiDraw;
  batchCounts;
  batchOffsets;
  batchSize = 0;
  batchClip;
  batchMask = !1;
  batchState = new Float64Array(8).fill(NaN);
  multiplyColor = new q();
  get batching() {
    return this.multiDraw !== null;
  }
  update(e) {
    const t = e.getGeometryRevision();
    if (t === this.revision) return;
    let i = !1;
    for (let r = 0; r < this.revisions.length; r++) {
      const a = e.getDrawableGeometryRevision(r);
      this.revisions[r] !== a && (this.positions.set(e.getDrawableVertices(r), this.vertexOffsets[r]), this.revisions[r] = a, i = !0);
    }
    i && (this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.vertex), this.gl.bufferSubData(this.gl.ARRAY_BUFFER, 0, this.positions)), this.revision = t;
  }
  invalidateBinding() {
    this.bound = !1;
  }
  bind() {
    this.bound || (this.gl.bindVertexArray(this.vao), this.bound = !0);
  }
  canAppend(e, t, i, r) {
    const a = e.getMultiplyColorInto(t, this.multiplyColor), n = this.batchState, o = e.getDrawableTextureIndex(t), l = e.getDrawableBlendMode(t), u = Number(e.getDrawableInvertedMaskBit(t)), h = e.getDrawableOpacity(t), c = this.batchSize > 0 && !this.batchMask && this.batchClip === i && n[0] === o && n[1] === l && n[2] === u && n[3] === Number(r) && n[4] === h && n[5] === a.r && n[6] === a.g && n[7] === a.b;
    return c || (this.batchMask = !1, this.batchClip = i, n[0] = o, n[1] = l, n[2] = u, n[3] = Number(r), n[4] = h, n[5] = a.r, n[6] = a.g, n[7] = a.b), c;
  }
  canAppendMask(e, t, i, r) {
    const a = e.getDrawableTextureIndex(t), n = this.batchSize > 0 && this.batchMask && this.batchClip === i && this.batchState[0] === a && this.batchState[3] === Number(r);
    return n || (this.batchMask = !0, this.batchClip = i, this.batchState[0] = a, this.batchState[3] = Number(r)), n;
  }
  enqueue(e) {
    this.batchCounts[this.batchSize] = this.counts[e], this.batchOffsets[this.batchSize++] = this.indexOffsets[e];
  }
  flush() {
    this.batchSize > 1 ? this.multiDraw.multiDrawElementsWEBGL(
      this.gl.TRIANGLES,
      this.batchCounts,
      0,
      this.indexType,
      this.batchOffsets,
      0,
      this.batchSize
    ) : this.batchSize === 1 && this.gl.drawElements(this.gl.TRIANGLES, this.batchCounts[0], this.indexType, this.batchOffsets[0]), this.batchSize = 0;
  }
  draw(e) {
    this.gl.drawElements(this.gl.TRIANGLES, this.counts[e], this.indexType, this.indexOffsets[e]);
  }
  dispose(e) {
    this.batchSize = 0, e && (this.gl.deleteVertexArray(this.vao), this.gl.deleteBuffer(this.vertex), this.gl.deleteBuffer(this.uv), this.gl.deleteBuffer(this.indices));
  }
}
const gi = 4, Uo = 36, No = 32;
class zo {
  /**
   * コンストラクタ
   */
  constructor(e) {
    this._renderTextureCount = 0, this._clippingMaskBufferSize = 256, this._clippingContextListForMask = new w(), this._clippingContextListForDraw = new w(), this._channelColors = new w(), this._tmpBoundsOnModel = new Ot(), this._tmpMatrix = new ee(), this._tmpMatrixForMask = new ee(), this._tmpMatrixForDraw = new ee(), this._clippingContexttConstructor = e;
    let t = new q();
    t.r = 1, t.g = 0, t.b = 0, t.a = 0, this._channelColors.pushBack(t), t = new q(), t.r = 0, t.g = 1, t.b = 0, t.a = 0, this._channelColors.pushBack(t), t = new q(), t.r = 0, t.g = 0, t.b = 1, t.a = 0, this._channelColors.pushBack(t), t = new q(), t.r = 0, t.g = 0, t.b = 0, t.a = 1, this._channelColors.pushBack(t);
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    for (let e = 0; e < this._clippingContextListForMask.getSize(); e++)
      this._clippingContextListForMask.at(e) && (this._clippingContextListForMask.at(e).release(), this._clippingContextListForMask.set(e, void 0)), this._clippingContextListForMask.set(e, null);
    this._clippingContextListForMask = null;
    for (let e = 0; e < this._clippingContextListForDraw.getSize(); e++)
      this._clippingContextListForDraw.set(e, null);
    this._clippingContextListForDraw = null;
    for (let e = 0; e < this._channelColors.getSize(); e++)
      this._channelColors.set(e, null);
    this._channelColors = null, this._clearedFrameBufferFlags != null && this._clearedFrameBufferFlags.clear(), this._clearedFrameBufferFlags = null;
  }
  /**
   * マネージャの初期化処理
   * クリッピングマスクを使う描画オブジェクトの登録を行う
   * @param model モデルのインスタンス
   * @param renderTextureCount バッファの生成数
   */
  initialize(e, t) {
    t % 1 != 0 && (K(
      "The number of render textures must be specified as an integer. The decimal point is rounded down and corrected to an integer."
    ), t = ~~t), t < 1 && K(
      "The number of render textures must be an integer greater than or equal to 1. Set the number of render textures to 1."
    ), this._renderTextureCount = t < 1 ? 1 : t, this._clearedFrameBufferFlags = new w(
      this._renderTextureCount
    );
    for (let i = 0; i < e.getDrawableCount(); i++) {
      if (e.getDrawableMaskCounts()[i] <= 0) {
        this._clippingContextListForDraw.pushBack(null);
        continue;
      }
      let r = this.findSameClip(
        e.getDrawableMasks()[i],
        e.getDrawableMaskCounts()[i]
      );
      r == null && (r = new this._clippingContexttConstructor(
        this,
        e.getDrawableMasks()[i],
        e.getDrawableMaskCounts()[i]
      ), this._clippingContextListForMask.pushBack(r)), r.addClippedDrawable(i), this._clippingContextListForDraw.pushBack(r);
    }
  }
  /**
   * 既にマスクを作っているかを確認
   * 作っている様であれば該当するクリッピングマスクのインスタンスを返す
   * 作っていなければNULLを返す
   * @param drawableMasks 描画オブジェクトをマスクする描画オブジェクトのリスト
   * @param drawableMaskCounts 描画オブジェクトをマスクする描画オブジェクトの数
   * @return 該当するクリッピングマスクが存在すればインスタンスを返し、なければNULLを返す
   */
  findSameClip(e, t) {
    for (let i = 0; i < this._clippingContextListForMask.getSize(); i++) {
      const r = this._clippingContextListForMask.at(i), a = r._clippingIdCount;
      if (a != t)
        continue;
      let n = 0;
      for (let o = 0; o < a; o++) {
        const l = r._clippingIdList[o];
        for (let u = 0; u < a; u++)
          if (e[u] == l) {
            n++;
            break;
          }
      }
      if (n == a)
        return r;
    }
    return null;
  }
  /**
   * 高精細マスク処理用の行列を計算する
   * @param model モデルのインスタンス
   * @param isRightHanded 処理が右手系であるか
   */
  setupMatrixForHighPrecision(e, t) {
    let i = 0;
    for (let r = 0; r < this._clippingContextListForMask.getSize(); r++) {
      const a = this._clippingContextListForMask.at(r);
      this.calcClippedDrawTotalBounds(e, a), a._isUsing && i++;
    }
    if (i > 0) {
      if (this.setupLayoutBounds(0), this._clearedFrameBufferFlags.getSize() != this._renderTextureCount) {
        this._clearedFrameBufferFlags.clear();
        for (let r = 0; r < this._renderTextureCount; r++)
          this._clearedFrameBufferFlags.pushBack(!1);
      } else
        for (let r = 0; r < this._renderTextureCount; r++)
          this._clearedFrameBufferFlags.set(r, !1);
      for (let r = 0; r < this._clippingContextListForMask.getSize(); r++) {
        const a = this._clippingContextListForMask.at(r), n = a._allClippedDrawRect, o = a._layoutBounds, l = 0.05;
        let u = 0, h = 0;
        const c = e.getPixelsPerUnit(), d = a.getClippingManager().getClippingMaskBufferSize(), m = o.width * d, g = o.height * d;
        this._tmpBoundsOnModel.setRect(n), this._tmpBoundsOnModel.width * c > m ? (this._tmpBoundsOnModel.expand(n.width * l, 0), u = o.width / this._tmpBoundsOnModel.width) : u = c / m, this._tmpBoundsOnModel.height * c > g ? (this._tmpBoundsOnModel.expand(
          0,
          n.height * l
        ), h = o.height / this._tmpBoundsOnModel.height) : h = c / g, this.createMatrixForMask(
          t,
          o,
          u,
          h
        ), a._matrixForMask.setMatrix(this._tmpMatrixForMask.getArray()), a._matrixForDraw.setMatrix(this._tmpMatrixForDraw.getArray());
      }
    }
  }
  /**
   * マスク作成・描画用の行列を作成する。
   * @param isRightHanded 座標を右手系として扱うかを指定
   * @param layoutBoundsOnTex01 マスクを収める領域
   * @param scaleX 描画オブジェクトの伸縮率
   * @param scaleY 描画オブジェクトの伸縮率
   */
  createMatrixForMask(e, t, i, r) {
    this._tmpMatrix.loadIdentity(), this._tmpMatrix.translateRelative(-1, -1), this._tmpMatrix.scaleRelative(2, 2), this._tmpMatrix.translateRelative(
      t.x,
      t.y
    ), this._tmpMatrix.scaleRelative(i, r), this._tmpMatrix.translateRelative(
      -this._tmpBoundsOnModel.x,
      -this._tmpBoundsOnModel.y
    ), this._tmpMatrixForMask.setMatrix(this._tmpMatrix.getArray()), this._tmpMatrix.loadIdentity(), this._tmpMatrix.translateRelative(
      t.x,
      t.y * (e ? -1 : 1)
    ), this._tmpMatrix.scaleRelative(
      i,
      r * (e ? -1 : 1)
    ), this._tmpMatrix.translateRelative(
      -this._tmpBoundsOnModel.x,
      -this._tmpBoundsOnModel.y
    ), this._tmpMatrixForDraw.setMatrix(this._tmpMatrix.getArray());
  }
  /**
   * クリッピングコンテキストを配置するレイアウト
   * 指定された数のレンダーテクスチャを極力いっぱいに使ってマスクをレイアウトする
   * マスクグループの数が4以下ならRGBA各チャンネルに一つずつマスクを配置し、5以上6以下ならRGBAを2,2,1,1と配置する。
   *
   * @param usingClipCount 配置するクリッピングコンテキストの数
   */
  setupLayoutBounds(e) {
    const t = this._renderTextureCount <= 1 ? Uo : No * this._renderTextureCount;
    if (e <= 0 || e > t) {
      e > t && X(
        `not supported mask count : {0}
[Details] render texture count : {1}, mask count : {2}`,
        e - t,
        this._renderTextureCount,
        e
      );
      for (let u = 0; u < this._clippingContextListForMask.getSize(); u++) {
        const h = this._clippingContextListForMask.at(u);
        h._layoutChannelIndex = 0, h._layoutBounds.x = 0, h._layoutBounds.y = 0, h._layoutBounds.width = 1, h._layoutBounds.height = 1, h._bufferIndex = 0;
      }
      return;
    }
    const i = this._renderTextureCount <= 1 ? 9 : 8;
    let r = e / this._renderTextureCount;
    const a = e % this._renderTextureCount;
    r = Math.ceil(r);
    let n = r / gi;
    const o = r % gi;
    n = ~~n;
    let l = 0;
    for (let u = 0; u < this._renderTextureCount; u++)
      for (let h = 0; h < gi; h++) {
        let c = n + (h < o ? 1 : 0);
        const d = o + (n < 1 ? -1 : 0);
        if (h == d && a > 0 && (c -= u < a ? 0 : 1), c != 0) if (c == 1) {
          const m = this._clippingContextListForMask.at(l++);
          m._layoutChannelIndex = h, m._layoutBounds.x = 0, m._layoutBounds.y = 0, m._layoutBounds.width = 1, m._layoutBounds.height = 1, m._bufferIndex = u;
        } else if (c == 2)
          for (let m = 0; m < c; m++) {
            let g = m % 2;
            g = ~~g;
            const p = this._clippingContextListForMask.at(
              l++
            );
            p._layoutChannelIndex = h, p._layoutBounds.x = g * 0.5, p._layoutBounds.y = 0, p._layoutBounds.width = 0.5, p._layoutBounds.height = 1, p._bufferIndex = u;
          }
        else if (c <= 4)
          for (let m = 0; m < c; m++) {
            let g = m % 2, p = m / 2;
            g = ~~g, p = ~~p;
            const f = this._clippingContextListForMask.at(l++);
            f._layoutChannelIndex = h, f._layoutBounds.x = g * 0.5, f._layoutBounds.y = p * 0.5, f._layoutBounds.width = 0.5, f._layoutBounds.height = 0.5, f._bufferIndex = u;
          }
        else if (c <= i)
          for (let m = 0; m < c; m++) {
            let g = m % 3, p = m / 3;
            g = ~~g, p = ~~p;
            const f = this._clippingContextListForMask.at(
              l++
            );
            f._layoutChannelIndex = h, f._layoutBounds.x = g / 3, f._layoutBounds.y = p / 3, f._layoutBounds.width = 1 / 3, f._layoutBounds.height = 1 / 3, f._bufferIndex = u;
          }
        else {
          X(
            `not supported mask count : {0}
[Details] render texture count : {1}, mask count : {2}`,
            e - t,
            this._renderTextureCount,
            e
          );
          for (let m = 0; m < c; m++) {
            const g = this._clippingContextListForMask.at(
              l++
            );
            g._layoutChannelIndex = 0, g._layoutBounds.x = 0, g._layoutBounds.y = 0, g._layoutBounds.width = 1, g._layoutBounds.height = 1, g._bufferIndex = 0;
          }
        }
      }
  }
  /**
   * マスクされる描画オブジェクト群全体を囲む矩形（モデル座標系）を計算する
   * @param model モデルのインスタンス
   * @param clippingContext クリッピングマスクのコンテキスト
   */
  calcClippedDrawTotalBounds(e, t) {
    let i = Number.MAX_VALUE, r = Number.MAX_VALUE, a = Number.MIN_VALUE, n = Number.MIN_VALUE;
    const o = t._clippedDrawableIndexList.length;
    for (let l = 0; l < o; l++) {
      const u = t._clippedDrawableIndexList[l], { minX: h, minY: c, maxX: d, maxY: m } = e.getDrawableBounds(u);
      if (h != Number.MAX_VALUE)
        if (h < i && (i = h), c < r && (r = c), d > a && (a = d), m > n && (n = m), i == Number.MAX_VALUE)
          t._allClippedDrawRect.x = 0, t._allClippedDrawRect.y = 0, t._allClippedDrawRect.width = 0, t._allClippedDrawRect.height = 0, t._isUsing = !1;
        else {
          t._isUsing = !0;
          const g = a - i, p = n - r;
          t._allClippedDrawRect.x = i, t._allClippedDrawRect.y = r, t._allClippedDrawRect.width = g, t._allClippedDrawRect.height = p;
        }
    }
  }
  /**
   * 画面描画に使用するクリッピングマスクのリストを取得する
   * @return 画面描画に使用するクリッピングマスクのリスト
   */
  getClippingContextListForDraw() {
    return this._clippingContextListForDraw;
  }
  /**
   * クリッピングマスクバッファのサイズを取得する
   * @return クリッピングマスクバッファのサイズ
   */
  getClippingMaskBufferSize() {
    return this._clippingMaskBufferSize;
  }
  /**
   * このバッファのレンダーテクスチャの枚数を取得する
   * @return このバッファのレンダーテクスチャの枚数
   */
  getRenderTextureCount() {
    return this._renderTextureCount;
  }
  /**
   * カラーチャンネル（RGBA）のフラグを取得する
   * @param channelNo カラーチャンネル（RGBA）の番号（0:R, 1:G, 2:B, 3:A）
   */
  getChannelFlagAsColor(e) {
    return this._channelColors.at(e);
  }
  /**
   * クリッピングマスクバッファのサイズを設定する
   * @param size クリッピングマスクバッファのサイズ
   */
  setClippingMaskBufferSize(e) {
    this._clippingMaskBufferSize = e;
  }
  _clearedFrameBufferFlags;
  //マスクのクリアフラグの配列
  _channelColors;
  _clippingContextListForMask;
  // マスク用クリッピングコンテキストのリスト
  _clippingContextListForDraw;
  // 描画用クリッピングコンテキストのリスト
  _clippingMaskBufferSize;
  // クリッピングマスクのバッファサイズ（初期値:256）
  _renderTextureCount;
  // 生成するレンダーテクスチャの枚数
  _tmpMatrix;
  // マスク計算用の行列
  _tmpMatrixForMask;
  // マスク計算用の行列
  _tmpMatrixForDraw;
  // マスク計算用の行列
  _tmpBoundsOnModel;
  // マスク配置計算用の矩形
  _clippingContexttConstructor;
}
let Ee;
const pi = 10;
class Ba {
  _shaderVariants = /* @__PURE__ */ new Map();
  _flatAmbient = /* @__PURE__ */ new WeakMap();
  _activeVariant = -1;
  isFlatWhiteAmbient(e) {
    let t = this._flatAmbient.get(e);
    if (t === void 0) {
      const i = e.sphericalHarmonics;
      t = [i.ar, i.ag, i.ab].every((r) => r[0] === 0 && r[1] === 0 && r[2] === 0 && r[3] === 1) && [i.br, i.bg, i.bb, i.c].every((r) => r.every((a) => a === 0)), this._flatAmbient.set(e, t);
    }
    return t;
  }
  selectShaderVariant(e) {
    const t = e.getUnityAdvMultiplyTextureParameters(), i = e.getUnityAdvObjectToWorld(), r = i[10], a = e.getUnityAdvLightingState().mainLightPosition, n = i[8] === 0 && i[9] === 0 && r >= 1 / 65536 && r <= 65536 && a[0] === 0 && a[1] === 0 && a[2] === -1, o = Number(t.enabled && t.intensity !== 0) | Number(this.isFlatWhiteAmbient(e.getUnityAdvLightingState())) << 1 | Number(n) << 2;
    if (!(o === this._activeVariant && this._shaderSets.getSize() > 0)) {
      this._shaderSets.getSize() > 0 && this._shaderVariants.set(this._activeVariant, this._shaderSets);
      for (let l = o & 3; l <= (o & 3) + 4; l += 4) {
        if (this._shaderVariants.has(l)) continue;
        this._activeVariant = l;
        const u = new w();
        this._shaderSets = u, this.generateShaders(), this._shaderVariants.set(l, u);
      }
      this._activeVariant = o, this._shaderSets = this._shaderVariants.get(o), this.invalidateDrawBindings();
    }
  }
  specializeFragment(e) {
    if (this._activeVariant < 0) return e;
    let t = e.replace("uniform float u_useMultiplyTexture;", `const float u_useMultiplyTexture = ${this._activeVariant & 1}.0;`).replace("uniform float u_flatWhiteAmbient;", `const float u_flatWhiteAmbient = ${this._activeVariant >> 1 & 1}.0;`);
    return this._activeVariant & 4 && (t = t.replace("vec3 normal = normalize(v_worldNormal);", "vec3 normal = vec3(0.0, 0.0, 1.0);").replace("vec3 mainDirection = normalize(u_mainLightPosition.xyz);", "vec3 mainDirection = vec3(0.0, 0.0, -1.0);")), t;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._shaderSets = new w(), this._baseColor = new q(), this._multiplyColor = new q();
  }
  getUnityAdvProgramUploadState(e) {
    let t = this._unityAdvProgramUploadStates.get(e);
    return t || (t = {
      samplerUnitsInitialized: !1,
      textureFlipY: null,
      drawRendererToken: null,
      drawGenerationToken: -1,
      lightingToken: null,
      additionalLightsToken: null,
      multiplyParametersToken: null,
      lightingEnabled: null,
      clipContext: null,
      clipRenderer: null,
      clipGeneration: -1,
      baseColor: new Float64Array(4).fill(NaN),
      multiplyColor: new Float64Array(4).fill(NaN)
    }, this._unityAdvProgramUploadStates.set(e, t)), t;
  }
  activeProgram = null;
  activeTextureUnit = -1;
  blendFactors = [-1, -1, -1, -1];
  textureBindings = [];
  invalidateDrawBindings() {
    this.activeProgram = null, this.activeTextureUnit = -1, this.textureBindings.length = 0, this.blendFactors.fill(-1);
  }
  useProgram(e) {
    this.activeProgram !== e && (this.gl.useProgram(e), this.activeProgram = e);
  }
  bindTexture(e, t) {
    this.textureBindings[e] !== t && (this.activeTextureUnit !== e && (this.gl.activeTexture(this.gl.TEXTURE0 + e), this.activeTextureUnit = e), this.gl.bindTexture(this.gl.TEXTURE_2D, t), this.textureBindings[e] = t);
  }
  setBlend(e, t, i, r) {
    const a = this.blendFactors;
    a[0] === e && a[1] === t && a[2] === i && a[3] === r || (this.gl.blendFuncSeparate(e, t, i, r), a[0] = e, a[1] = t, a[2] = i, a[3] = r);
  }
  uploadColor(e, t, i) {
    !e || i[0] === t.r && i[1] === t.g && i[2] === t.b && i[3] === t.a || (this.gl.uniform4f(e, t.r, t.g, t.b, t.a), i[0] = t.r, i[1] = t.g, i[2] = t.b, i[3] = t.a);
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this.releaseShaderProgram(), this.gl?.canvas?.removeEventListener("webglcontextlost", this._handleContextLost), this.gl = null;
  }
  /** Upload each drawable once per evaluated model revision. */
  bindDrawableVertices(e, t, i, r, a = !0) {
    const n = e._bufferData;
    let o = n.vertex[i];
    const l = t.getDrawableVertices(i), u = t.getDrawableGeometryRevision(i);
    o == null ? (o = this.gl.createBuffer(), n.vertex[i] = o, this.gl.bindBuffer(this.gl.ARRAY_BUFFER, o), this.gl.bufferData(this.gl.ARRAY_BUFFER, l, this.gl.DYNAMIC_DRAW), n.vertexByteLength[i] = l.byteLength, n.vertexRevision[i] = u) : ((a || n.vertexRevision[i] !== u) && this.gl.bindBuffer(this.gl.ARRAY_BUFFER, o), n.vertexRevision[i] !== u && (n.vertexByteLength[i] !== l.byteLength ? (this.gl.bufferData(
      this.gl.ARRAY_BUFFER,
      l,
      this.gl.DYNAMIC_DRAW
    ), n.vertexByteLength[i] = l.byteLength) : this.gl.bufferSubData(this.gl.ARRAY_BUFFER, 0, l), n.vertexRevision[i] = u)), a && (this.gl.enableVertexAttribArray(r), this.gl.vertexAttribPointer(r, 2, this.gl.FLOAT, !1, 0, 0));
  }
  /** UVはモデル生成後に不変なのでdrawable専用VBOへ一度だけ転送する。 */
  bindDrawableUvs(e, t, i, r) {
    const a = e._bufferData;
    let n = a.uv[i];
    n == null ? (n = this.gl.createBuffer(), a.uv[i] = n, this.gl.bindBuffer(this.gl.ARRAY_BUFFER, n), this.gl.bufferData(
      this.gl.ARRAY_BUFFER,
      t.getDrawableVertexUvs(i),
      this.gl.STATIC_DRAW
    )) : this.gl.bindBuffer(this.gl.ARRAY_BUFFER, n), this.gl.enableVertexAttribArray(r), this.gl.vertexAttribPointer(r, 2, this.gl.FLOAT, !1, 0, 0);
  }
  /** index配列も不変なのでdrawable専用IBOへ一度だけ転送する。 */
  bindDrawableIndices(e, t, i) {
    const r = e._bufferData;
    let a = r.index[i];
    a == null ? (a = this.gl.createBuffer(), r.index[i] = a, this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, a), this.gl.bufferData(
      this.gl.ELEMENT_ARRAY_BUFFER,
      t.getDrawableVertexIndices(i),
      this.gl.STATIC_DRAW
    )) : this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, a);
  }
  bindDrawableGeometry(e, t, i) {
    if (e._geometry) {
      e._geometry.bind();
      return;
    }
    const r = this.gl;
    Ni(r), this.bindDrawableVertices(e, t, i, ur), this.bindDrawableUvs(e, t, i, hr), this.bindDrawableIndices(e, t, i);
  }
  /**
   * 描画用のシェーダプログラムの一連のセットアップを実行する
   * @param renderer レンダラー
   * @param model 描画対象のモデル
   * @param index 描画対象のメッシュのインデックス
   */
  setupShaderProgramForDraw(e, t, i) {
    e.isPremultipliedAlpha() || X("NoPremultipliedAlpha is not allowed"), this.selectShaderVariant(e);
    let r, a, n, o;
    const l = e.getClippingContextBufferForDraw() != null, u = t.getDrawableInvertedMaskBit(i), h = l ? u ? 2 : 1 : 0;
    let c;
    const d = t.getDrawableBlendMode(i);
    switch (d) {
      case ye.CubismBlendMode_Normal:
      default:
        c = this._shaderSets.at(
          1 + h
        ), r = this.gl.ONE, a = this.gl.ONE_MINUS_SRC_ALPHA, n = this.gl.ONE, o = this.gl.ONE_MINUS_SRC_ALPHA;
        break;
      case ye.CubismBlendMode_Additive:
        c = this._shaderSets.at(
          4 + h
        ), r = this.gl.ONE, a = this.gl.ONE, n = this.gl.ZERO, o = this.gl.ONE;
        break;
      case ye.CubismBlendMode_Multiplicative:
        c = this._shaderSets.at(
          7 + h
        ), r = this.gl.DST_COLOR, a = this.gl.ONE_MINUS_SRC_ALPHA, n = this.gl.ZERO, o = this.gl.ONE;
        break;
    }
    this.useProgram(c.shaderProgram);
    const m = this.getUnityAdvProgramUploadState(
      c.shaderProgram
    );
    if (this.bindDrawableGeometry(e, t, i), l) {
      const L = e.getClippingContextBufferForDraw(), D = e.getClippingContextBufferForDraw().getClippingManager().getColorBuffer().at(e.getClippingContextBufferForDraw()._bufferIndex);
      if (this.bindTexture(1, D), this.clipChanged(m, e, L)) {
        this.gl.uniformMatrix4fv(
          c.uniformClipMatrixLocation,
          !1,
          L._matrixForDraw.getArray()
        );
        const z = L.getClippingManager().getChannelFlagAsColor(L._layoutChannelIndex);
        this.gl.uniform4f(
          c.uniformChannelFlagLocation,
          z.r,
          z.g,
          z.b,
          z.a
        );
      }
    }
    const g = t.getDrawableTextureIndex(i), p = e.getTextureFlipY(g) ? 1 : 0;
    m.textureFlipY !== p && (this.gl.uniform1f(c.uniformTextureFlipYLocation, p), m.textureFlipY = p);
    const f = e.getBindedTextures().getValue(g);
    this.bindTexture(0, f), c.samplerMultiplyTextureLocation !== null && this.bindTexture(2, e.getUnityAdvMultiplyTexture() || f), m.samplerUnitsInitialized || (this.gl.uniform1i(c.samplerTexture0Location, 0), this.gl.uniform1i(c.samplerMultiplyTextureLocation, 2), l && this.gl.uniform1i(c.samplerTexture1Location, 1), m.samplerUnitsInitialized = !0);
    const y = e.getMvpMatrix();
    (m.drawRendererToken !== e || m.drawGenerationToken !== e._drawGeneration) && (this.gl.uniformMatrix4fv(
      c.uniformMatrixLocation,
      !1,
      y.getArray()
    ), this.gl.uniformMatrix4fv(
      c.uniformObjectToWorldLocation,
      !1,
      e.getUnityAdvObjectToWorld()
    ), this.gl.uniform1f(
      c.uniformTimeSecondsLocation,
      e.getUnityAdvTimeSeconds()
    ), m.drawRendererToken = e, m.drawGenerationToken = e._drawGeneration);
    const S = e.getModelColorInto(
      this._baseColor
    );
    S.a *= t.getDrawableOpacity(i);
    const x = t.getMultiplyColorInto(
      i,
      this._multiplyColor
    );
    this.uploadColor(c.uniformBaseColorLocation, S, m.baseColor), this.uploadColor(c.uniformMultiplyColorLocation, x, m.multiplyColor);
    const b = e.getUnityAdvLightingState(), M = b.enabled && !(b.disableForMultiplicativeDrawables && d === ye.CubismBlendMode_Multiplicative);
    if (m.lightingEnabled !== M && (this.gl.uniform1f(c.uniformLightingEnabledLocation, M ? 1 : 0), m.lightingEnabled = M), m.lightingToken !== b) {
      const L = b.sphericalHarmonics, D = this.isFlatWhiteAmbient(b);
      this.gl.uniform1f(c.uniformFlatWhiteAmbientLocation, D ? 1 : 0), this.gl.uniform4fv(
        c.uniformMainLightPositionLocation,
        b.mainLightPosition
      ), this.gl.uniform3fv(
        c.uniformMainLightColorLocation,
        b.mainLightColor
      ), this.gl.uniform4fv(c.uniformUnitySHArLocation, L.ar), this.gl.uniform4fv(c.uniformUnitySHAgLocation, L.ag), this.gl.uniform4fv(c.uniformUnitySHAbLocation, L.ab), this.gl.uniform4fv(c.uniformUnitySHBrLocation, L.br), this.gl.uniform4fv(c.uniformUnitySHBgLocation, L.bg), this.gl.uniform4fv(c.uniformUnitySHBbLocation, L.bb), this.gl.uniform4fv(c.uniformUnitySHCLocation, L.c), m.lightingToken = b;
    }
    const v = e.getUnityAdvAdditionalLights();
    if (m.additionalLightsToken !== v) {
      if (this.gl.uniform1f(
        c.uniformAdditionalLightCountLocation,
        v.count
      ), v.count > 0) {
        const L = v.count * 4;
        this.gl.uniform4fv(
          c.uniformAdditionalLightPositionsLocation,
          v.positions.subarray(0, L)
        ), this.gl.uniform4fv(
          c.uniformAdditionalLightColorsLocation,
          v.colors.subarray(0, L)
        ), this.gl.uniform4fv(
          c.uniformAdditionalLightAttenuationsLocation,
          v.attenuations.subarray(0, L)
        ), this.gl.uniform4fv(
          c.uniformAdditionalLightSpotDirectionsLocation,
          v.spotDirections.subarray(0, L)
        );
      }
      m.additionalLightsToken = v;
    }
    const R = e.getUnityAdvMultiplyTextureParameters();
    m.multiplyParametersToken !== R && (this.gl.uniform1f(
      c.uniformUseMultiplyTextureLocation,
      R.enabled ? 1 : 0
    ), this.gl.uniform4fv(
      c.uniformMultiplyUvLocation,
      R.uv
    ), this.gl.uniform1f(
      c.uniformMultiplyTextureIntensityLocation,
      R.intensity
    ), this.gl.uniform2fv(
      c.uniformMultiplyTextureAmplitudeLocation,
      R.amplitude
    ), this.gl.uniform1f(
      c.uniformMultiplyTextureFrequencyLocation,
      R.frequency
    ), m.multiplyParametersToken = R), this.setBlend(r, a, n, o);
  }
  /**
   * マスク用のシェーダプログラムの一連のセットアップを実行する
   * @param renderer レンダラー
   * @param model 描画対象のモデル
   * @param index 描画対象のメッシュのインデックス
   */
  setupShaderProgramForMask(e, t, i) {
    e.isPremultipliedAlpha() || X("NoPremultipliedAlpha is not allowed"), this._shaderSets.getSize() == 0 && this.generateShaders();
    const r = this._shaderSets.at(
      0
      /* ShaderNames_SetupMask */
    );
    this.useProgram(r.shaderProgram);
    const a = this.getUnityAdvProgramUploadState(
      r.shaderProgram
    );
    this.bindDrawableGeometry(e, t, i);
    const n = t.getDrawableTextureIndex(i), o = e.getTextureFlipY(n) ? 1 : 0;
    a.textureFlipY !== o && (this.gl.uniform1f(r.uniformTextureFlipYLocation, o), a.textureFlipY = o);
    const l = e.getBindedTextures().getValue(n);
    this.bindTexture(0, l), a.samplerUnitsInitialized || (this.gl.uniform1i(r.samplerTexture0Location, 0), a.samplerUnitsInitialized = !0);
    const u = e.getClippingContextBufferForMask();
    if (this.clipChanged(a, e, u)) {
      const g = u.getClippingManager().getChannelFlagAsColor(u._layoutChannelIndex);
      this.gl.uniform4f(
        r.uniformChannelFlagLocation,
        g.r,
        g.g,
        g.b,
        g.a
      ), this.gl.uniformMatrix4fv(r.uniformClipMatrixLocation, !1, u._matrixForMask.getArray());
      const p = u._layoutBounds;
      this.gl.uniform4f(
        r.uniformBaseColorLocation,
        p.x * 2 - 1,
        p.y * 2 - 1,
        p.getRight() * 2 - 1,
        p.getBottom() * 2 - 1
      );
    }
    const h = this.gl.ZERO, c = this.gl.ONE_MINUS_SRC_COLOR, d = this.gl.ZERO, m = this.gl.ONE_MINUS_SRC_ALPHA;
    this.setBlend(h, c, d, m);
  }
  clipChanged(e, t, i) {
    return e.clipContext === i && e.clipRenderer === t && e.clipGeneration === t._drawGeneration ? !1 : (e.clipContext = i, e.clipRenderer = t, e.clipGeneration = t._drawGeneration, !0);
  }
  /**
   * シェーダープログラムを解放する
   */
  releaseShaderProgram() {
    const e = /* @__PURE__ */ new Set(), t = new Set(this._shaderVariants.values());
    t.add(this._shaderSets);
    for (const i of t) {
      for (let r = 0; r < i.getSize(); r++) {
        const a = i.at(r)?.shaderProgram;
        a && e.add(a);
      }
      i.clear();
    }
    if (!this._gpuContextInvalidated && this.gl && !this.gl.isContextLost())
      for (const i of e) this.gl.deleteProgram(i);
    this._shaderVariants.clear(), this._activeVariant = -1, this._unityAdvProgramUploadStates = /* @__PURE__ */ new WeakMap();
  }
  /**
   * シェーダープログラムを初期化する
   * @param vertShaderSrc 頂点シェーダのソース
   * @param fragShaderSrc フラグメントシェーダのソース
   */
  generateShaders() {
    for (let e = 0; e < pi; e++)
      this._shaderSets.pushBack(new Ia());
    this._shaderSets.at(0).shaderProgram = this.loadShaderProgram(
      Xo,
      qo
    ), this._shaderSets.at(1).shaderProgram = this.loadShaderProgram(
      Go,
      this.specializeFragment(Yo)
    ), this._shaderSets.at(2).shaderProgram = this.loadShaderProgram(
      cr,
      this.specializeFragment(Wo)
    ), this._shaderSets.at(3).shaderProgram = this.loadShaderProgram(
      cr,
      this.specializeFragment(Ho)
    ), this._shaderSets.at(4).shaderProgram = this._shaderSets.at(1).shaderProgram, this._shaderSets.at(5).shaderProgram = this._shaderSets.at(2).shaderProgram, this._shaderSets.at(6).shaderProgram = this._shaderSets.at(3).shaderProgram, this._shaderSets.at(7).shaderProgram = this._shaderSets.at(1).shaderProgram, this._shaderSets.at(8).shaderProgram = this._shaderSets.at(2).shaderProgram, this._shaderSets.at(9).shaderProgram = this._shaderSets.at(3).shaderProgram;
    for (let e = 0; e < pi; e++) {
      const t = this._shaderSets.at(e);
      t.uniformTextureFlipYLocation = this.gl.getUniformLocation(t.shaderProgram, "u_textureFlipY");
    }
    this._shaderSets.at(0).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(0).shaderProgram,
      "a_position"
    ), this._shaderSets.at(0).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(0).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(0).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(0).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(0).uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(0).shaderProgram,
      "u_clipMatrix"
    ), this._shaderSets.at(0).uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets.at(0).shaderProgram,
      "u_channelFlag"
    ), this._shaderSets.at(0).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(0).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(0).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(0).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(0).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(0).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(1).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(1).shaderProgram,
      "a_position"
    ), this._shaderSets.at(1).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(1).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(1).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(1).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(1).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(1).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(1).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(1).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(1).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(1).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(1).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(1).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(2).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(2).shaderProgram,
      "a_position"
    ), this._shaderSets.at(2).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(2).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(2).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(2).samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "s_texture1"
    ), this._shaderSets.at(2).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(2).uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "u_clipMatrix"
    ), this._shaderSets.at(2).uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "u_channelFlag"
    ), this._shaderSets.at(2).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(2).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(2).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(2).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(3).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(3).shaderProgram,
      "a_position"
    ), this._shaderSets.at(3).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(3).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(3).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(3).samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "s_texture1"
    ), this._shaderSets.at(3).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(3).uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "u_clipMatrix"
    ), this._shaderSets.at(3).uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "u_channelFlag"
    ), this._shaderSets.at(3).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(3).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(3).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(3).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(4).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(4).shaderProgram,
      "a_position"
    ), this._shaderSets.at(4).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(4).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(4).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(4).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(4).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(4).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(4).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(4).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(4).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(4).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(4).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(4).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(5).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(5).shaderProgram,
      "a_position"
    ), this._shaderSets.at(5).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(5).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(5).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(5).samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "s_texture1"
    ), this._shaderSets.at(5).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(5).uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "u_clipMatrix"
    ), this._shaderSets.at(5).uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "u_channelFlag"
    ), this._shaderSets.at(5).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(5).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(5).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(5).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(6).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(6).shaderProgram,
      "a_position"
    ), this._shaderSets.at(6).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(6).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(6).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(6).samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "s_texture1"
    ), this._shaderSets.at(6).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(6).uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "u_clipMatrix"
    ), this._shaderSets.at(6).uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "u_channelFlag"
    ), this._shaderSets.at(6).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(6).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(6).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(6).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(7).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(7).shaderProgram,
      "a_position"
    ), this._shaderSets.at(7).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(7).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(7).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(7).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(7).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(7).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(7).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(7).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(7).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(7).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(7).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(7).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(8).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(8).shaderProgram,
      "a_position"
    ), this._shaderSets.at(8).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(8).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(8).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(8).samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "s_texture1"
    ), this._shaderSets.at(8).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(8).uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "u_clipMatrix"
    ), this._shaderSets.at(8).uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "u_channelFlag"
    ), this._shaderSets.at(8).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(8).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(8).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(8).shaderProgram,
      "u_screenColor"
    ), this._shaderSets.at(9).attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets.at(9).shaderProgram,
      "a_position"
    ), this._shaderSets.at(9).attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets.at(9).shaderProgram,
      "a_texCoord"
    ), this._shaderSets.at(9).samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "s_texture0"
    ), this._shaderSets.at(9).samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "s_texture1"
    ), this._shaderSets.at(9).uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "u_matrix"
    ), this._shaderSets.at(9).uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "u_clipMatrix"
    ), this._shaderSets.at(9).uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "u_channelFlag"
    ), this._shaderSets.at(9).uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "u_baseColor"
    ), this._shaderSets.at(9).uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "u_multiplyColor"
    ), this._shaderSets.at(9).uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets.at(9).shaderProgram,
      "u_screenColor"
    );
    for (let e = 1; e < pi; e++) {
      const t = this._shaderSets.at(e);
      t.uniformObjectToWorldLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_objectToWorld"
      ), t.samplerMultiplyTextureLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "s_multiplyTexture"
      ), t.uniformFlatWhiteAmbientLocation = this.gl.getUniformLocation(t.shaderProgram, "u_flatWhiteAmbient"), t.uniformLightingEnabledLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_lightingEnabled"
      ), t.uniformMainLightPositionLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_mainLightPosition"
      ), t.uniformMainLightColorLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_mainLightColor"
      ), t.uniformAdditionalLightCountLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_additionalLightCount"
      ), t.uniformAdditionalLightPositionsLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_additionalLightPositions[0]"
      ), t.uniformAdditionalLightColorsLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_additionalLightColors[0]"
      ), t.uniformAdditionalLightAttenuationsLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_additionalLightAttenuations[0]"
      ), t.uniformAdditionalLightSpotDirectionsLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_additionalLightSpotDirections[0]"
      ), t.uniformUnitySHArLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_unitySHAr"
      ), t.uniformUnitySHAgLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_unitySHAg"
      ), t.uniformUnitySHAbLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_unitySHAb"
      ), t.uniformUnitySHBrLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_unitySHBr"
      ), t.uniformUnitySHBgLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_unitySHBg"
      ), t.uniformUnitySHBbLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_unitySHBb"
      ), t.uniformUnitySHCLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_unitySHC"
      ), t.uniformUseMultiplyTextureLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_useMultiplyTexture"
      ), t.uniformMultiplyUvLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_multiplyUv"
      ), t.uniformMultiplyTextureIntensityLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_multiplyTextureIntensity"
      ), t.uniformMultiplyTextureAmplitudeLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_multiplyTextureAmplitude"
      ), t.uniformMultiplyTextureFrequencyLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_multiplyTextureFrequency"
      ), t.uniformTimeSecondsLocation = this.gl.getUniformLocation(
        t.shaderProgram,
        "u_timeSeconds"
      );
    }
  }
  /**
   * シェーダプログラムをロードしてアドレスを返す
   * @param vertexShaderSource    頂点シェーダのソース
   * @param fragmentShaderSource  フラグメントシェーダのソース
   * @return シェーダプログラムのアドレス
   */
  loadShaderProgram(e, t) {
    let i = this.gl.createProgram(), r = this.compileShaderSource(
      this.gl.VERTEX_SHADER,
      e
    );
    if (!r)
      return X("Vertex shader compile error!"), 0;
    let a = this.compileShaderSource(
      this.gl.FRAGMENT_SHADER,
      t
    );
    return a ? (this.gl.attachShader(i, r), this.gl.attachShader(i, a), this.gl.bindAttribLocation(
      i,
      ur,
      "a_position"
    ), this.gl.bindAttribLocation(
      i,
      hr,
      "a_texCoord"
    ), this.gl.bindAttribLocation(
      i,
      Bi,
      "a_normal"
    ), this.gl.linkProgram(i), this.gl.getProgramParameter(
      i,
      this.gl.LINK_STATUS
    ) ? (this.gl.deleteShader(r), this.gl.deleteShader(a), i) : (X("Failed to link program: {0}", i), this.gl.deleteShader(r), r = 0, this.gl.deleteShader(a), a = 0, i && (this.gl.deleteProgram(i), i = 0), 0)) : (X("Vertex shader compile error!"), 0);
  }
  /**
   * シェーダープログラムをコンパイルする
   * @param shaderType シェーダタイプ(Vertex/Fragment)
   * @param shaderSource シェーダソースコード
   *
   * @return コンパイルされたシェーダープログラム
   */
  compileShaderSource(e, t) {
    const i = t, r = this.gl.createShader(e);
    if (this.gl.shaderSource(r, i), this.gl.compileShader(r), !r) {
      const n = this.gl.getShaderInfoLog(r);
      X("Shader compile log: {0} ", n);
    }
    return this.gl.getShaderParameter(
      r,
      this.gl.COMPILE_STATUS
    ) ? r : (this.gl.deleteShader(r), null);
  }
  setGl(e) {
    this.gl?.canvas?.removeEventListener("webglcontextlost", this._handleContextLost), this.gl = e, this.gl.canvas?.addEventListener("webglcontextlost", this._handleContextLost);
  }
  get isContextInvalidated() {
    return this._gpuContextInvalidated;
  }
  _gpuContextInvalidated = !1;
  _handleContextLost = () => {
    this._gpuContextInvalidated = !0, this.release();
  };
  _shaderSets;
  // ロードしたシェーダープログラムを保持する変数
  _baseColor;
  _multiplyColor;
  _unityAdvProgramUploadStates = /* @__PURE__ */ new WeakMap();
  gl;
  // webglコンテキスト
}
class ft {
  /**
   * インスタンスを取得する（シングルトン）
   * @return インスタンス
   */
  static getInstance() {
    return Ee == null && (Ee = new ft()), Ee;
  }
  /**
   * インスタンスを開放する（シングルトン）
   */
  static deleteInstance() {
    Ee && (Ee.release(), Ee = null);
  }
  /**
   * Privateなコンストラクタ
   */
  constructor() {
    this._shaderMap = /* @__PURE__ */ new Map();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    for (const e of this._shaderMap.values())
      e.shader.release();
    this._shaderMap.clear();
  }
  /**
   * GLContextをキーにShaderを取得する
   * @param gl
   * @returns
   */
  getShader(e) {
    return this._shaderMap.get(e)?.shader;
  }
  /**
   * GLContextのShaderへの所有権を取得する。
   * @param gl
   * @returns GLContextに対応するShader
   */
  acquireGlContext(e) {
    let t = this._shaderMap.get(e);
    if (!t || t.shader.isContextInvalidated) {
      const i = new Ba();
      i.setGl(e), t = { shader: i, owners: 0 }, this._shaderMap.set(e, t);
    }
    return t.owners += 1, t.shader;
  }
  /**
   * GLContextのShaderへの所有権を解放する。
   * 最後の所有者が解放した時だけShaderプログラムを破棄する。
   * @param gl
   */
  releaseGlContext(e, t) {
    const i = this._shaderMap.get(e);
    !i || t && i.shader !== t || (i.owners -= 1, !(i.owners > 0) && (i.shader.release(), this._shaderMap.delete(e)));
  }
  /**
   * GLContextを登録する
   * @param gl
   */
  setGlContext(e) {
    this._shaderMap.has(e) || this.acquireGlContext(e);
  }
  /**
   * GLContextごとのShaderを保持する変数
   */
  _shaderMap;
}
function ti(s) {
  return ft.getInstance().acquireGlContext(s);
}
function ct(s, e) {
  Ee?.releaseGlContext(s, e);
}
class Ia {
  shaderProgram;
  // シェーダープログラムのアドレス
  attributePositionLocation;
  // シェーダープログラムに渡す変数のアドレス（Position）
  attributeTexCoordLocation;
  // シェーダープログラムに渡す変数のアドレス（TexCoord）
  uniformTextureFlipYLocation;
  uniformMatrixLocation;
  // シェーダープログラムに渡す変数のアドレス（Matrix）
  uniformClipMatrixLocation;
  // シェーダープログラムに渡す変数のアドレス（ClipMatrix）
  samplerTexture0Location;
  // シェーダープログラムに渡す変数のアドレス（Texture0）
  samplerTexture1Location;
  // シェーダープログラムに渡す変数のアドレス（Texture1）
  uniformBaseColorLocation;
  // シェーダープログラムに渡す変数のアドレス（BaseColor）
  uniformChannelFlagLocation;
  // シェーダープログラムに渡す変数のアドレス（ChannelFlag）
  uniformMultiplyColorLocation;
  // シェーダープログラムに渡す変数のアドレス（MultiplyColor）
  uniformScreenColorLocation;
  // シェーダープログラムに渡す変数のアドレス（ScreenColor）
  uniformObjectToWorldLocation;
  samplerMultiplyTextureLocation;
  uniformFlatWhiteAmbientLocation;
  uniformLightingEnabledLocation;
  uniformMainLightPositionLocation;
  uniformMainLightColorLocation;
  uniformAdditionalLightCountLocation;
  uniformAdditionalLightPositionsLocation;
  uniformAdditionalLightColorsLocation;
  uniformAdditionalLightAttenuationsLocation;
  uniformAdditionalLightSpotDirectionsLocation;
  uniformUnitySHArLocation;
  uniformUnitySHAgLocation;
  uniformUnitySHAbLocation;
  uniformUnitySHBrLocation;
  uniformUnitySHBgLocation;
  uniformUnitySHBbLocation;
  uniformUnitySHCLocation;
  uniformUseMultiplyTextureLocation;
  uniformMultiplyUvLocation;
  uniformMultiplyTextureIntensityLocation;
  uniformMultiplyTextureAmplitudeLocation;
  uniformMultiplyTextureFrequencyLocation;
  uniformTimeSecondsLocation;
}
var Ta = /* @__PURE__ */ ((s) => (s[s.ShaderNames_SetupMask = 0] = "ShaderNames_SetupMask", s[s.ShaderNames_NormalPremultipliedAlpha = 1] = "ShaderNames_NormalPremultipliedAlpha", s[s.ShaderNames_NormalMaskedPremultipliedAlpha = 2] = "ShaderNames_NormalMaskedPremultipliedAlpha", s[s.ShaderNames_NomralMaskedInvertedPremultipliedAlpha = 3] = "ShaderNames_NomralMaskedInvertedPremultipliedAlpha", s[s.ShaderNames_AddPremultipliedAlpha = 4] = "ShaderNames_AddPremultipliedAlpha", s[s.ShaderNames_AddMaskedPremultipliedAlpha = 5] = "ShaderNames_AddMaskedPremultipliedAlpha", s[s.ShaderNames_AddMaskedPremultipliedAlphaInverted = 6] = "ShaderNames_AddMaskedPremultipliedAlphaInverted", s[s.ShaderNames_MultPremultipliedAlpha = 7] = "ShaderNames_MultPremultipliedAlpha", s[s.ShaderNames_MultMaskedPremultipliedAlpha = 8] = "ShaderNames_MultMaskedPremultipliedAlpha", s[s.ShaderNames_MultMaskedPremultipliedAlphaInverted = 9] = "ShaderNames_MultMaskedPremultipliedAlphaInverted", s))(Ta || {});
const Xo = "attribute vec4     a_position;attribute vec2     a_texCoord;varying vec2       v_texCoord;varying vec4       v_myPos;uniform mat4       u_clipMatrix;uniform float      u_textureFlipY;void main(){   gl_Position = u_clipMatrix * a_position;   v_myPos = u_clipMatrix * a_position;   v_texCoord = a_texCoord;   v_texCoord.y = mix(1.0 - a_texCoord.y, a_texCoord.y, u_textureFlipY);}", qo = "precision mediump float;varying vec2       v_texCoord;varying vec4       v_myPos;uniform vec4       u_baseColor;uniform vec4       u_channelFlag;uniform sampler2D  s_texture0;void main(){   float isInside =        step(u_baseColor.x, v_myPos.x/v_myPos.w)       * step(u_baseColor.y, v_myPos.y/v_myPos.w)       * step(v_myPos.x/v_myPos.w, u_baseColor.z)       * step(v_myPos.y/v_myPos.w, u_baseColor.w);   gl_FragColor = u_channelFlag * texture2D(s_texture0, v_texCoord).a * isInside;}", Go = `
  attribute vec4 a_position;
  attribute vec2 a_texCoord;
  attribute vec4 a_normal;
  varying vec2 v_texCoord;
  varying vec3 v_worldNormal;
  varying vec4 v_screenPos;
  varying vec3 v_vertexLightColor;
  varying vec3 v_vertexLightDirection;
  uniform float u_textureFlipY;
  uniform mat4 u_matrix;
  uniform mat4 u_objectToWorld;
  uniform float u_additionalLightCount;
  uniform vec4 u_additionalLightPositions[16];
  uniform vec4 u_additionalLightColors[16];
  uniform vec4 u_additionalLightAttenuations[16];
  uniform vec4 u_additionalLightSpotDirections[16];
  void main() {
    vec4 clipPosition = u_matrix * a_position;
    vec4 worldPosition = u_objectToWorld * a_position;
    gl_Position = clipPosition;
    v_texCoord = vec2(a_texCoord.x, mix(1.0 - a_texCoord.y, a_texCoord.y, u_textureFlipY));
    // The packaged shader uses the object-to-world 3x3 directly, not an
    // inverse-transpose normal matrix.
    v_worldNormal = normalize(mat3(u_objectToWorld) * a_normal.xyz);
    vec3 accumulatedColor = vec3(0.0);
    vec3 accumulatedDirection = vec3(0.0);
    float totalAttenuation = 0.0;
    for (int index = 0; index < 16; index++) {
      if (float(index) >= u_additionalLightCount) break;
      vec4 lightPosition = u_additionalLightPositions[index];
      vec4 lightAttenuation = u_additionalLightAttenuations[index];
      vec3 lightVector = -worldPosition.xyz * lightPosition.w + lightPosition.xyz;
      float distanceSquared = max(dot(lightVector, lightVector), 6.10351562e-05);
      float rangeFactor = distanceSquared * lightAttenuation.x;
      if (rangeFactor >= 1.0) continue;
      vec3 lightDirection = lightVector * inversesqrt(distanceSquared);
      float smoothFactor = max(1.0 - rangeFactor * rangeFactor, 0.0);
      float distanceAttenuation = smoothFactor * smoothFactor / distanceSquared;
      float spotAttenuation = clamp(
        dot(u_additionalLightSpotDirections[index].xyz, lightDirection) * lightAttenuation.z +
          lightAttenuation.w,
        0.0,
        1.0
      );
      float attenuation = distanceAttenuation * spotAttenuation * spotAttenuation;
      accumulatedDirection += lightDirection * attenuation;
      accumulatedColor += u_additionalLightColors[index].xyz * attenuation;
      totalAttenuation += attenuation;
    }
    v_vertexLightColor = accumulatedColor;
    v_vertexLightDirection = totalAttenuation > 0.0
      ? normalize(accumulatedDirection / totalAttenuation)
      : vec3(0.0, 0.0, 1.0);
    // GLES ProjectionParams.x is +1 for this render path.
    v_screenPos = vec4(
      clipPosition.x * 0.5 + clipPosition.w * 0.5,
      clipPosition.y * 0.5 + clipPosition.w * 0.5,
      clipPosition.z,
      clipPosition.w
    );
  }
`, cr = `
  attribute vec4 a_position;
  attribute vec2 a_texCoord;
  attribute vec4 a_normal;
  varying vec2 v_texCoord;
  varying vec3 v_worldNormal;
  varying vec4 v_screenPos;
  varying vec3 v_vertexLightColor;
  varying vec3 v_vertexLightDirection;
  varying vec4 v_clipPos;
  uniform float u_textureFlipY;
  uniform mat4 u_matrix;
  uniform mat4 u_objectToWorld;
  uniform mat4 u_clipMatrix;
  uniform float u_additionalLightCount;
  uniform vec4 u_additionalLightPositions[16];
  uniform vec4 u_additionalLightColors[16];
  uniform vec4 u_additionalLightAttenuations[16];
  uniform vec4 u_additionalLightSpotDirections[16];
  void main() {
    vec4 clipPosition = u_matrix * a_position;
    vec4 worldPosition = u_objectToWorld * a_position;
    gl_Position = clipPosition;
    v_clipPos = u_clipMatrix * a_position;
    v_texCoord = vec2(a_texCoord.x, mix(1.0 - a_texCoord.y, a_texCoord.y, u_textureFlipY));
    v_worldNormal = normalize(mat3(u_objectToWorld) * a_normal.xyz);
    vec3 accumulatedColor = vec3(0.0);
    vec3 accumulatedDirection = vec3(0.0);
    float totalAttenuation = 0.0;
    for (int index = 0; index < 16; index++) {
      if (float(index) >= u_additionalLightCount) break;
      vec4 lightPosition = u_additionalLightPositions[index];
      vec4 lightAttenuation = u_additionalLightAttenuations[index];
      vec3 lightVector = -worldPosition.xyz * lightPosition.w + lightPosition.xyz;
      float distanceSquared = max(dot(lightVector, lightVector), 6.10351562e-05);
      float rangeFactor = distanceSquared * lightAttenuation.x;
      if (rangeFactor >= 1.0) continue;
      vec3 lightDirection = lightVector * inversesqrt(distanceSquared);
      float smoothFactor = max(1.0 - rangeFactor * rangeFactor, 0.0);
      float distanceAttenuation = smoothFactor * smoothFactor / distanceSquared;
      float spotAttenuation = clamp(
        dot(u_additionalLightSpotDirections[index].xyz, lightDirection) * lightAttenuation.z +
          lightAttenuation.w,
        0.0,
        1.0
      );
      float attenuation = distanceAttenuation * spotAttenuation * spotAttenuation;
      accumulatedDirection += lightDirection * attenuation;
      accumulatedColor += u_additionalLightColors[index].xyz * attenuation;
      totalAttenuation += attenuation;
    }
    v_vertexLightColor = accumulatedColor;
    v_vertexLightDirection = totalAttenuation > 0.0
      ? normalize(accumulatedDirection / totalAttenuation)
      : vec3(0.0, 0.0, 1.0);
    v_screenPos = vec4(
      clipPosition.x * 0.5 + clipPosition.w * 0.5,
      clipPosition.y * 0.5 + clipPosition.w * 0.5,
      clipPosition.z,
      clipPosition.w
    );
  }
`, zi = `
  precision highp float;
  varying vec2 v_texCoord;
  varying vec3 v_worldNormal;
  varying vec4 v_screenPos;
  varying vec3 v_vertexLightColor;
  varying vec3 v_vertexLightDirection;
  uniform vec4 u_baseColor;
  uniform sampler2D s_texture0;
  uniform sampler2D s_multiplyTexture;
  uniform vec4 u_multiplyColor;
  uniform float u_lightingEnabled;
  uniform float u_flatWhiteAmbient;
  uniform vec4 u_mainLightPosition;
  uniform vec3 u_mainLightColor;
  uniform vec4 u_unitySHAr;
  uniform vec4 u_unitySHAg;
  uniform vec4 u_unitySHAb;
  uniform vec4 u_unitySHBr;
  uniform vec4 u_unitySHBg;
  uniform vec4 u_unitySHBb;
  uniform vec4 u_unitySHC;
  uniform float u_useMultiplyTexture;
  uniform vec4 u_multiplyUv;
  uniform float u_multiplyTextureIntensity;
  uniform vec2 u_multiplyTextureAmplitude;
  uniform float u_multiplyTextureFrequency;
  uniform float u_timeSeconds;

  vec3 unityLinearToSrgb(vec3 linearColor) {
    vec3 highColor = pow(abs(linearColor), vec3(0.416666657));
    highColor = highColor * 1.05499995 - 0.0549999997;
    vec3 lowColor = linearColor * 12.9232101;
    bvec3 useLow = lessThanEqual(linearColor, vec3(0.00313080009));
    return vec3(
      useLow.x ? lowColor.x : highColor.x,
      useLow.y ? lowColor.y : highColor.y,
      useLow.z ? lowColor.z : highColor.z
    );
  }

  vec3 unityShadeSH9(vec3 normal) {
    float difference = normal.x * normal.x - normal.y * normal.y;
    vec4 quadratic = normal.yzzx * normal.xyzz;
    vec3 result = vec3(
      dot(u_unitySHBr, quadratic),
      dot(u_unitySHBg, quadratic),
      dot(u_unitySHBb, quadratic)
    );
    result += u_unitySHC.xyz * difference;
    vec4 normal4 = vec4(normal, 1.0);
    result += vec3(
      dot(u_unitySHAr, normal4),
      dot(u_unitySHAg, normal4),
      dot(u_unitySHAb, normal4)
    );
    return result;
  }

  vec4 unityCubismAdvColor() {
    vec4 textureColor = texture2D(s_texture0, v_texCoord);
    float alpha = textureColor.a * u_baseColor.a;
    if (alpha == 0.0) return vec4(0.0);
    vec3 lightFactor = vec3(1.0);
    if (u_lightingEnabled > 0.0) {
      vec3 normal = normalize(v_worldNormal);
      vec3 ambient = unityLinearToSrgb(vec3(1.0));
      if (u_flatWhiteAmbient < 0.5) ambient = unityLinearToSrgb(unityShadeSH9(normal));
      vec3 mainDirection = normalize(u_mainLightPosition.xyz);
      float mainNdotL = max(dot(normal, -mainDirection), 0.0);
      vec3 vertexLightDirection = normalize(v_vertexLightDirection);
      float vertexNdotL = max(dot(normal, vertexLightDirection), 0.0);
      vec3 enabledLight = ambient * (
        u_mainLightColor * mainNdotL + v_vertexLightColor * vertexNdotL
      );
      lightFactor = (enabledLight - 1.0) * u_lightingEnabled + 1.0;
    }
    vec3 rgb = lightFactor * textureColor.rgb * u_multiplyColor.rgb * u_baseColor.rgb;
    if (u_useMultiplyTexture > 0.0 && u_multiplyTextureIntensity != 0.0) {
      float wave = sin(u_timeSeconds * u_multiplyTextureFrequency * 6.28318548);
      vec2 screenUv = v_screenPos.xy / v_screenPos.w;
      vec2 multiplyUv = screenUv * u_multiplyUv.xy + u_multiplyUv.zw;
      multiplyUv += u_multiplyTextureAmplitude * wave;
      vec3 multiplySample = texture2D(s_multiplyTexture, multiplyUv).rgb;
      rgb += u_useMultiplyTexture * ((rgb * multiplySample - rgb) * u_multiplyTextureIntensity);
    }

    // The compiled shader premultiplies after lighting and multiply texture.
    return vec4(rgb * alpha, alpha);
  }
`, Yo = `${zi}
  void main() {
    gl_FragColor = unityCubismAdvColor();
  }
`, Wo = `${zi}
  varying vec4 v_clipPos;
  uniform vec4 u_channelFlag;
  uniform sampler2D s_texture1;
  void main() {
    vec4 clipMask = (1.0 - texture2D(s_texture1, v_clipPos.xy / v_clipPos.w)) * u_channelFlag;
    float maskValue = clipMask.r + clipMask.g + clipMask.b + clipMask.a;
    gl_FragColor = unityCubismAdvColor() * maskValue;
  }
`, Ho = `${zi}
  varying vec4 v_clipPos;
  uniform vec4 u_channelFlag;
  uniform sampler2D s_texture1;
  void main() {
    vec4 clipMask = (1.0 - texture2D(s_texture1, v_clipPos.xy / v_clipPos.w)) * u_channelFlag;
    float maskValue = clipMask.r + clipMask.g + clipMask.b + clipMask.a;
    gl_FragColor = unityCubismAdvColor() * (1.0 - maskValue);
  }
`;
var dr;
((s) => {
  s.CubismShaderSet = Ia, s.CubismShader_WebGL = Ba, s.CubismShaderManager_WebGL = ft, s.acquireCubismShaderContext = ti, s.releaseCubismShaderContext = ct, s.ShaderNames = Ta;
})(dr || (dr = {}));
const wt = Object.freeze([0, 0, 0, 0]), Ke = 16;
function jo(s) {
  return {
    ar: [0, 0, 0, s[0]],
    ag: [0, 0, 0, s[1]],
    ab: [0, 0, 0, s[2]],
    br: wt,
    bg: wt,
    bb: wt,
    c: wt
  };
}
const $o = Object.freeze(jo([1, 1, 1])), qt = Object.freeze({
  enabled: !1,
  disableForMultiplicativeDrawables: !0,
  // UniversalRenderPipeline.k_DefaultLightPosition.
  mainLightPosition: Object.freeze([0, 0, 1, 0]),
  // UniversalRenderPipeline.k_DefaultLightColor is black.
  mainLightColor: Object.freeze([0, 0, 0]),
  sphericalHarmonics: $o,
  additionalLights: Object.freeze([])
}), Ii = Object.freeze({
  enabled: !1,
  uv: Object.freeze([1, 1, 0, 0]),
  intensity: 0.3,
  amplitude: Object.freeze([0, 0]),
  frequency: 0.5
});
let ue, Gt;
function mr(s) {
  const e = new Float32Array(Ke * 4), t = new Float32Array(Ke * 4), i = new Float32Array(
    Ke * 4
  ), r = new Float32Array(
    Ke * 4
  ), a = s.additionalLights || [], n = Math.min(a.length, Ke);
  for (let o = 0; o < n; o++) {
    const l = o * 4, u = a[o];
    e.set(u.position, l), t.set(u.color, l), t[l + 3] = 1, i.set(u.attenuation, l), r.set(u.spotDirection, l);
  }
  return { count: n, positions: e, colors: t, attenuations: i, spotDirections: r };
}
class Ti extends zo {
  /**
   * テンポラリのレンダーテクスチャのアドレスを取得する
   * FrameBufferObjectが存在しない場合、新しく生成する
   *
   * @return レンダーテクスチャの配列
   */
  getMaskRenderTexture() {
    if (this._maskTexture && this._maskTexture.textures != null)
      this._maskTexture.frameNo = this._currentFrameNo;
    else {
      this._maskRenderTextures != null && this._maskRenderTextures.clear(), this._maskRenderTextures = new w(), this._maskColorBuffers != null && this._maskColorBuffers.clear(), this._maskColorBuffers = new w();
      const e = this._clippingMaskBufferSize;
      for (let t = 0; t < this._renderTextureCount; t++)
        this._maskColorBuffers.pushBack(this.gl.createTexture()), this.gl.bindTexture(
          this.gl.TEXTURE_2D,
          this._maskColorBuffers.at(t)
        ), this.gl.texImage2D(
          this.gl.TEXTURE_2D,
          0,
          this.gl.RGBA,
          e,
          e,
          0,
          this.gl.RGBA,
          this.gl.UNSIGNED_BYTE,
          null
        ), this.gl.texParameteri(
          this.gl.TEXTURE_2D,
          this.gl.TEXTURE_WRAP_S,
          this.gl.CLAMP_TO_EDGE
        ), this.gl.texParameteri(
          this.gl.TEXTURE_2D,
          this.gl.TEXTURE_WRAP_T,
          this.gl.CLAMP_TO_EDGE
        ), this.gl.texParameteri(
          this.gl.TEXTURE_2D,
          this.gl.TEXTURE_MIN_FILTER,
          this.gl.LINEAR
        ), this.gl.texParameteri(
          this.gl.TEXTURE_2D,
          this.gl.TEXTURE_MAG_FILTER,
          this.gl.LINEAR
        ), this.gl.bindTexture(this.gl.TEXTURE_2D, null), this._maskRenderTextures.pushBack(this.gl.createFramebuffer()), this.gl.bindFramebuffer(
          this.gl.FRAMEBUFFER,
          this._maskRenderTextures.at(t)
        ), this.gl.framebufferTexture2D(
          this.gl.FRAMEBUFFER,
          this.gl.COLOR_ATTACHMENT0,
          this.gl.TEXTURE_2D,
          this._maskColorBuffers.at(t),
          0
        );
      this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, Gt), this._maskTexture = new Ea(
        this._currentFrameNo,
        this._maskRenderTextures
      );
    }
    return this._maskTexture.textures;
  }
  /**
   * WebGLレンダリングコンテキストを設定する
   * @param gl WebGLレンダリングコンテキスト
   */
  setGL(e) {
    this.gl = e;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    super(La);
  }
  release(e = !0) {
    if (e && this.gl && !this.gl.isContextLost?.()) {
      for (let t = 0; t < (this._maskRenderTextures?.getSize() ?? 0); t++)
        this.gl.deleteFramebuffer(this._maskRenderTextures.at(t));
      for (let t = 0; t < (this._maskColorBuffers?.getSize() ?? 0); t++)
        this.gl.deleteTexture(this._maskColorBuffers.at(t));
    }
    this._maskRenderTextures = null, this._maskColorBuffers = null, this._maskTexture = null, this._currentMaskRenderTexture = null, this.gl = null, super.release();
  }
  /**
   * クリッピングコンテキストを作成する。モデル描画時に実行する。
   * @param model モデルのインスタンス
   * @param renderer レンダラのインスタンス
   */
  setupClippingContext(e, t) {
    this._currentFrameNo++;
    let i = 0;
    for (let r = 0; r < this._clippingContextListForMask.getSize(); r++) {
      const a = this._clippingContextListForMask.at(r);
      this.calcClippedDrawTotalBounds(e, a), a._isUsing && i++;
    }
    if (i > 0) {
      this.gl.viewport(
        0,
        0,
        this._clippingMaskBufferSize,
        this._clippingMaskBufferSize
      ), this._currentMaskRenderTexture = this.getMaskRenderTexture().at(0), t.preDraw(), this.setupLayoutBounds(i), this.gl.bindFramebuffer(
        this.gl.FRAMEBUFFER,
        this._currentMaskRenderTexture
      ), this._clearedFrameBufferFlags.getSize() != this._renderTextureCount && (this._clearedFrameBufferFlags.clear(), this._clearedFrameBufferFlags = new w(
        this._renderTextureCount
      ));
      for (let r = 0; r < this._clearedFrameBufferFlags.getSize(); r++)
        this._clearedFrameBufferFlags.set(r, !1);
      for (let r = 0; r < this._clippingContextListForMask.getSize(); r++) {
        const a = this._clippingContextListForMask.at(r);
        if (!t.isClippingContextVisible(a)) continue;
        const n = a._allClippedDrawRect, o = a._layoutBounds, l = 0.05;
        let u = 0, h = 0;
        const c = this.getMaskRenderTexture().at(
          a._bufferIndex
        );
        this._currentMaskRenderTexture != c && (this._currentMaskRenderTexture = c, t.preDraw(), this.gl.bindFramebuffer(
          this.gl.FRAMEBUFFER,
          this._currentMaskRenderTexture
        )), this._tmpBoundsOnModel.setRect(n), this._tmpBoundsOnModel.expand(
          n.width * l,
          n.height * l
        ), u = o.width / this._tmpBoundsOnModel.width, h = o.height / this._tmpBoundsOnModel.height, this._tmpMatrix.loadIdentity(), this._tmpMatrix.translateRelative(-1, -1), this._tmpMatrix.scaleRelative(2, 2), this._tmpMatrix.translateRelative(
          o.x,
          o.y
        ), this._tmpMatrix.scaleRelative(u, h), this._tmpMatrix.translateRelative(
          -this._tmpBoundsOnModel.x,
          -this._tmpBoundsOnModel.y
        ), this._tmpMatrixForMask.setMatrix(this._tmpMatrix.getArray()), this._tmpMatrix.loadIdentity(), this._tmpMatrix.translateRelative(
          o.x,
          o.y
        ), this._tmpMatrix.scaleRelative(u, h), this._tmpMatrix.translateRelative(
          -this._tmpBoundsOnModel.x,
          -this._tmpBoundsOnModel.y
        ), this._tmpMatrixForDraw.setMatrix(this._tmpMatrix.getArray()), a._matrixForMask.setMatrix(this._tmpMatrixForMask.getArray()), a._matrixForDraw.setMatrix(this._tmpMatrixForDraw.getArray()), this._clearedFrameBufferFlags.at(a._bufferIndex) || (this.gl.disable(this.gl.SCISSOR_TEST), this.gl.clearColor(1, 1, 1, 1), this.gl.clear(this.gl.COLOR_BUFFER_BIT), this._clearedFrameBufferFlags.set(a._bufferIndex, !0));
        const d = this._clippingMaskBufferSize, m = Math.ceil(d / 512), g = Math.floor(o.x * d) - m, p = Math.floor(o.y * d) - m;
        this.gl.enable(this.gl.SCISSOR_TEST), this.gl.scissor(
          g,
          p,
          Math.ceil((o.x + o.width) * d) + m - g,
          Math.ceil((o.y + o.height) * d) + m - p
        );
        const f = a._clippingIdCount;
        for (let y = 0; y < f; y++) {
          const S = a._clippingIdList[y];
          t.setIsCulling(
            e.getDrawableCulling(S) != !1
          ), t.setClippingContextBufferForMask(a), t.drawMeshWebGL(e, S);
        }
        t.flushDraws();
      }
      this.gl.disable(this.gl.SCISSOR_TEST), this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, Gt), t.setClippingContextBufferForMask(null), this.gl.viewport(
        ue[0],
        ue[1],
        ue[2],
        ue[3]
      );
    }
  }
  /**
   * カラーバッファを取得する
   * @return カラーバッファ
   */
  getColorBuffer() {
    return this._maskColorBuffers;
  }
  /**
   * マスクの合計数をカウント
   * @returns
   */
  getClippingMaskCount() {
    return this._clippingContextListForMask.getSize();
  }
  _currentMaskRenderTexture;
  // マスク用レンダーテクスチャのアドレス
  _maskRenderTextures;
  // レンダーテクスチャのリスト
  _maskColorBuffers;
  // マスク用カラーバッファーのアドレスのリスト
  _currentFrameNo;
  // マスクテクスチャに与えるフレーム番号
  _maskTexture;
  // マスク用のテクスチャリソースのリスト
  gl;
  // WebGLレンダリングコンテキスト
}
class Ea {
  /**
   * 引数付きコンストラクタ
   * @param frameNo レンダラーのフレーム番号
   * @param texture テクスチャのアドレス
   */
  constructor(e, t) {
    this.frameNo = e, this.textures = t;
  }
  frameNo;
  // レンダラのフレーム番号
  textures;
  // テクスチャのアドレス
}
class La extends xn {
  /**
   * 引数付きコンストラクタ
   */
  constructor(e, t, i) {
    super(t.slice(), i), this._owner = e;
  }
  /**
   * このマスクを管理するマネージャのインスタンスを取得する
   * @return クリッピングマネージャのインスタンス
   */
  getClippingManager() {
    return this._owner;
  }
  setGl(e) {
    this._owner.setGL(e);
  }
  _owner;
  // このマスクを管理しているマネージャのインスタンス
}
class Ko {
  setGlEnable(e, t) {
    t ? this.gl.enable(e) : this.gl.disable(e);
  }
  setGlEnableVertexAttribArray(e, t) {
    t ? this.gl.enableVertexAttribArray(e) : this.gl.disableVertexAttribArray(e);
  }
  save() {
    if (this.gl == null) {
      X(
        `'gl' is null. WebGLRenderingContext is required.
Please call 'CubimRenderer_WebGL.startUp' function.`
      );
      return;
    }
    this._lastArrayBufferBinding = this.gl.getParameter(
      this.gl.ARRAY_BUFFER_BINDING
    ), this._lastElementArrayBufferBinding = this.gl.getParameter(
      this.gl.ELEMENT_ARRAY_BUFFER_BINDING
    ), this._lastProgram = this.gl.getParameter(this.gl.CURRENT_PROGRAM), this._lastActiveTexture = this.gl.getParameter(this.gl.ACTIVE_TEXTURE), this.gl.activeTexture(this.gl.TEXTURE1), this._lastTexture1Binding2D = this.gl.getParameter(
      this.gl.TEXTURE_BINDING_2D
    ), this.gl.activeTexture(this.gl.TEXTURE2), this._lastTexture2Binding2D = this.gl.getParameter(
      this.gl.TEXTURE_BINDING_2D
    ), this.gl.activeTexture(this.gl.TEXTURE0), this._lastTexture0Binding2D = this.gl.getParameter(
      this.gl.TEXTURE_BINDING_2D
    ), this._lastVertexAttribArrayEnabled[0] = this.gl.getVertexAttrib(
      0,
      this.gl.VERTEX_ATTRIB_ARRAY_ENABLED
    ), this._lastVertexAttribArrayEnabled[1] = this.gl.getVertexAttrib(
      1,
      this.gl.VERTEX_ATTRIB_ARRAY_ENABLED
    ), this._lastVertexAttribArrayEnabled[2] = this.gl.getVertexAttrib(
      2,
      this.gl.VERTEX_ATTRIB_ARRAY_ENABLED
    ), this._lastVertexAttribArrayEnabled[3] = this.gl.getVertexAttrib(
      3,
      this.gl.VERTEX_ATTRIB_ARRAY_ENABLED
    ), this._lastScissorTest = this.gl.isEnabled(this.gl.SCISSOR_TEST), this._lastStencilTest = this.gl.isEnabled(this.gl.STENCIL_TEST), this._lastDepthTest = this.gl.isEnabled(this.gl.DEPTH_TEST), this._lastCullFace = this.gl.isEnabled(this.gl.CULL_FACE), this._lastBlend = this.gl.isEnabled(this.gl.BLEND), this._lastFrontFace = this.gl.getParameter(this.gl.FRONT_FACE), this._lastColorMask = this.gl.getParameter(this.gl.COLOR_WRITEMASK), this._lastBlending[0] = this.gl.getParameter(this.gl.BLEND_SRC_RGB), this._lastBlending[1] = this.gl.getParameter(this.gl.BLEND_DST_RGB), this._lastBlending[2] = this.gl.getParameter(this.gl.BLEND_SRC_ALPHA), this._lastBlending[3] = this.gl.getParameter(this.gl.BLEND_DST_ALPHA), this._lastFBO = this.gl.getParameter(this.gl.FRAMEBUFFER_BINDING), this._lastViewport = this.gl.getParameter(this.gl.VIEWPORT);
  }
  restore() {
    if (this.gl == null) {
      X(
        `'gl' is null. WebGLRenderingContext is required.
Please call 'CubimRenderer_WebGL.startUp' function.`
      );
      return;
    }
    this.gl.useProgram(this._lastProgram), this.setGlEnableVertexAttribArray(0, this._lastVertexAttribArrayEnabled[0]), this.setGlEnableVertexAttribArray(1, this._lastVertexAttribArrayEnabled[1]), this.setGlEnableVertexAttribArray(2, this._lastVertexAttribArrayEnabled[2]), this.setGlEnableVertexAttribArray(3, this._lastVertexAttribArrayEnabled[3]), this.setGlEnable(this.gl.SCISSOR_TEST, this._lastScissorTest), this.setGlEnable(this.gl.STENCIL_TEST, this._lastStencilTest), this.setGlEnable(this.gl.DEPTH_TEST, this._lastDepthTest), this.setGlEnable(this.gl.CULL_FACE, this._lastCullFace), this.setGlEnable(this.gl.BLEND, this._lastBlend), this.gl.frontFace(this._lastFrontFace), this.gl.colorMask(
      this._lastColorMask[0],
      this._lastColorMask[1],
      this._lastColorMask[2],
      this._lastColorMask[3]
    ), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this._lastArrayBufferBinding), this.gl.bindBuffer(
      this.gl.ELEMENT_ARRAY_BUFFER,
      this._lastElementArrayBufferBinding
    ), this.gl.activeTexture(this.gl.TEXTURE1), this.gl.bindTexture(this.gl.TEXTURE_2D, this._lastTexture1Binding2D), this.gl.activeTexture(this.gl.TEXTURE2), this.gl.bindTexture(this.gl.TEXTURE_2D, this._lastTexture2Binding2D), this.gl.activeTexture(this.gl.TEXTURE0), this.gl.bindTexture(this.gl.TEXTURE_2D, this._lastTexture0Binding2D), this.gl.activeTexture(this._lastActiveTexture), this.gl.blendFuncSeparate(
      this._lastBlending[0],
      this._lastBlending[1],
      this._lastBlending[2],
      this._lastBlending[3]
    );
  }
  setGl(e) {
    this.gl = e;
  }
  constructor() {
    this._lastVertexAttribArrayEnabled = new Array(4), this._lastColorMask = new Array(4), this._lastBlending = new Array(4), this._lastViewport = new Array(4);
  }
  _lastArrayBufferBinding;
  ///< モデル描画直前の頂点バッファ
  _lastElementArrayBufferBinding;
  ///< モデル描画直前のElementバッファ
  _lastProgram;
  ///< モデル描画直前のシェーダプログラムバッファ
  _lastActiveTexture;
  ///< モデル描画直前のアクティブなテクスチャ
  _lastTexture0Binding2D;
  ///< モデル描画直前のテクスチャユニット0
  _lastTexture1Binding2D;
  ///< モデル描画直前のテクスチャユニット1
  _lastTexture2Binding2D;
  ///< Unity ADV multiply texture
  _lastVertexAttribArrayEnabled;
  ///< モデル描画直前のテクスチャユニット1
  _lastScissorTest;
  ///< モデル描画直前のGL_VERTEX_ATTRIB_ARRAY_ENABLEDパラメータ
  _lastBlend;
  ///< モデル描画直前のGL_SCISSOR_TESTパラメータ
  _lastStencilTest;
  ///< モデル描画直前のGL_STENCIL_TESTパラメータ
  _lastDepthTest;
  ///< モデル描画直前のGL_DEPTH_TESTパラメータ
  _lastCullFace;
  ///< モデル描画直前のGL_CULL_FACEパラメータ
  _lastFrontFace;
  ///< モデル描画直前のGL_CULL_FACEパラメータ
  _lastColorMask;
  ///< モデル描画直前のGL_COLOR_WRITEMASKパラメータ
  _lastBlending;
  ///< モデル描画直前のカラーブレンディングパラメータ
  _lastFBO;
  ///< モデル描画直前のフレームバッファ
  _lastViewport;
  ///< モデル描画直前のビューポート
  gl;
}
class Xi extends Zt {
  /**
   * レンダラの初期化処理を実行する
   * 引数に渡したモデルからレンダラの初期化処理に必要な情報を取り出すことができる
   *
   * @param model モデルのインスタンス
   * @param maskBufferCount バッファの生成数
   */
  initialize(e, t = 1) {
    this.clearDrawableBuffers(), e.isUsingMasking() && (this._clippingManager = new Ti(), this._clippingManager.initialize(e, t)), this._sortedDrawableIndexList.resize(e.getDrawableCount(), 0), super.initialize(e);
  }
  /**
   * WebGLテクスチャのバインド処理
   * CubismRendererにテクスチャを設定し、CubismRenderer内でその画像を参照するためのIndex値を戻り値とする
   * @param modelTextureNo セットするモデルテクスチャの番号
   * @param glTextureNo WebGLテクスチャの番号
   */
  bindTexture(e, t, i = !1) {
    this._textures.setValue(e, t), this._textureFlipY.set(e, i);
  }
  getTextureFlipY(e) {
    return this._textureFlipY.get(e) ?? !1;
  }
  /**
   * WebGLにバインドされたテクスチャのリストを取得する
   * @return テクスチャのリスト
   */
  getBindedTextures() {
    return this._textures;
  }
  /**
   * クリッピングマスクバッファのサイズを設定する
   * マスク用のFrameBufferを破棄、再作成する為処理コストは高い
   * @param size クリッピングマスクバッファのサイズ
   */
  setClippingMaskBufferSize(e) {
    if (!this._model.isUsingMasking())
      return;
    const t = this._clippingManager.getRenderTextureCount();
    this._clippingManager.release(), this._clippingManager = void 0, this._clippingManager = null, this._clippingManager = new Ti(), this._clippingManager.setClippingMaskBufferSize(e), this._clippingManager.setGL(this.gl), this._clippingManager.initialize(
      this.getModel(),
      t
      // インスタンス破棄前に保存したレンダーテクスチャの数
    );
  }
  /**
   * クリッピングマスクバッファのサイズを取得する
   * @return クリッピングマスクバッファのサイズ
   */
  getClippingMaskBufferSize() {
    return this._model.isUsingMasking() ? this._clippingManager.getClippingMaskBufferSize() : -1;
  }
  /**
   * レンダーテクスチャの枚数を取得する
   * @return レンダーテクスチャの枚数
   */
  getRenderTextureCount() {
    return this._model.isUsingMasking() ? this._clippingManager.getRenderTextureCount() : -1;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    super(), this._clippingContextBufferForMask = null, this._clippingContextBufferForDraw = null, this._rendererProfile = new Ko(), this._shader = null, this._shaderContext = null, this.firstDraw = !0, this._textures = new de(), this._sortedDrawableIndexList = new w(), this._bufferData = {
      vertex: [],
      uv: [],
      index: [],
      vertexByteLength: [],
      vertexRevision: []
    }, this._drawGeneration = 0, this._unityAdvLighting = qt, this._unityAdvAdditionalLights = mr(
      qt
    ), this._unityAdvMultiplyTextureParameters = Ii, this._unityAdvMultiplyTexture = null, this._unityAdvTimeSeconds = 0, this._unityAdvObjectToWorld = new Float32Array([
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    ]), this._textures.prepareCapacity(32, !0);
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    const e = !this._gpuContextInvalidated && !this.gl?.isContextLost();
    this.gl?.canvas?.removeEventListener("webglcontextlost", this._handleContextLost), this._clippingManager && (this._clippingManager.release(e), this._clippingManager = void 0, this._clippingManager = null), this.clearDrawableBuffers(e), this._drawableVisibility = void 0, this._bufferData = null, this._textures = null, this._textureFlipY.clear();
    const t = this._shaderContext, i = this._shader;
    this._shader = null, this._shaderContext = null, t != null && ct(t, i), this._clippingContextBufferForMask = null, this._clippingContextBufferForDraw = null, this._rendererProfile = null, this._sortedDrawableIndexList.clear(), this._unityAdvMultiplyTexture = null, this._model = null, this._extension = null, this.gl = null;
  }
  /**
   * モデルを描画する実際の処理
   */
  doDrawModel() {
    if (this.gl == null) {
      X(
        `'gl' is null. WebGLRenderingContext is required.
Please call 'CubimRenderer_WebGL.startUp' function.`
      );
      return;
    }
    this._drawGeneration += 1, this._drawableVisibility ??= new _n(this.getModel().getDrawableCount()), this._drawableVisibility.update(this.getModel(), this.getMvpMatrix().getArray(), ue[2], ue[3]), typeof this.gl.createVertexArray == "function" && (this._geometry ??= new Oo(this.gl, this.getModel()), this._geometry.update(this.getModel())), this._clippingManager != null && (this.preDraw(), this.isUsingHighPrecisionMask() ? this._clippingManager.setupMatrixForHighPrecision(
      this.getModel(),
      !1
    ) : this._clippingManager.setupClippingContext(this.getModel(), this)), this.preDraw();
    const e = this.getModel().getDrawableCount(), t = this.getModel().getDrawableRenderOrders();
    for (let i = 0; i < e; ++i) {
      const r = t[i];
      this._sortedDrawableIndexList.set(r, i);
    }
    for (let i = 0; i < e; ++i) {
      const r = this._sortedDrawableIndexList.at(i);
      if (!this._drawableVisibility.has(r))
        continue;
      const a = this._clippingManager != null ? this._clippingManager.getClippingContextListForDraw().at(r) : null;
      if (a != null && this.isUsingHighPrecisionMask()) {
        a._isUsing && (this.gl.viewport(
          0,
          0,
          this._clippingManager.getClippingMaskBufferSize(),
          this._clippingManager.getClippingMaskBufferSize()
        ), this.preDraw(), this.gl.bindFramebuffer(
          this.gl.FRAMEBUFFER,
          a.getClippingManager().getMaskRenderTexture().at(a._bufferIndex)
        ), this.gl.clearColor(1, 1, 1, 1), this.gl.clear(this.gl.COLOR_BUFFER_BIT));
        {
          const n = a._clippingIdCount;
          for (let o = 0; o < n; o++) {
            const l = a._clippingIdList[o];
            this.setIsCulling(
              this._model.getDrawableCulling(l) != !1
            ), this.setClippingContextBufferForMask(a), this.drawMeshWebGL(this._model, l);
          }
        }
        this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, Gt), this.setClippingContextBufferForMask(null), this.gl.viewport(
          ue[0],
          ue[1],
          ue[2],
          ue[3]
        ), this.preDraw();
      }
      this.setClippingContextBufferForDraw(a), this.setIsCulling(this.getModel().getDrawableCulling(r)), this.drawMeshWebGL(this._model, r);
    }
    this._geometry?.flush();
  }
  /**
   * 描画オブジェクト（アートメッシュ）を描画する。
   * @param model 描画対象のモデル
   * @param index 描画対象のメッシュのインデックス
   */
  drawMeshWebGL(e, t) {
    const i = this.isCulling(), r = this.isGeneratingMask(), a = this._geometry?.batching && !this.isUsingHighPrecisionMask();
    if (a && (r ? this._geometry.canAppendMask(e, t, this.getClippingContextBufferForMask(), i) : this._geometry.canAppend(e, t, this.getClippingContextBufferForDraw(), i))) {
      this._geometry.enqueue(t), this.setClippingContextBufferForDraw(null), this.setClippingContextBufferForMask(null);
      return;
    }
    this._geometry?.flush(), this._lastCulling !== i && (i ? this.gl.enable(this.gl.CULL_FACE) : this.gl.disable(this.gl.CULL_FACE), this._lastCulling = i);
    const o = this._shader;
    if (o == null) {
      X(
        "Cubism shader is unavailable. Call 'CubismRenderer_WebGL.startUp' before drawing."
      );
      return;
    }
    this.isGeneratingMask() ? o.setupShaderProgramForMask(this, e, t) : o.setupShaderProgramForDraw(this, e, t);
    {
      const l = e.getDrawableVertexIndexCount(t);
      a ? this._geometry.enqueue(t) : this._geometry ? this._geometry.draw(t) : this.gl.drawElements(this.gl.TRIANGLES, l, this.gl.UNSIGNED_SHORT, 0);
    }
    this.setClippingContextBufferForDraw(null), this.setClippingContextBufferForMask(null);
  }
  flushDraws() {
    this._geometry?.flush();
  }
  isClippingContextVisible(e) {
    for (const t of e._clippedDrawableIndexList)
      if (this._drawableVisibility.has(t)) return !0;
    return !1;
  }
  saveProfile() {
    this._rendererProfile.save();
  }
  restoreProfile() {
    this._rendererProfile.restore();
  }
  /**
   * レンダラが保持する静的なリソースを解放する
   * WebGLの静的なシェーダープログラムを解放する
   */
  static doStaticRelease() {
    ft.deleteInstance();
  }
  /**
   * レンダーステートを設定する
   * @param fbo アプリケーション側で指定しているフレームバッファ
   * @param viewport ビューポート
   */
  setRenderState(e, t) {
    Gt = e, ue = t;
  }
  /** Per-model material-property state used by the ADV Cubism bridge. */
  setUnityAdvLightingState(e) {
    this._unityAdvLighting = e, this._unityAdvAdditionalLights = mr(e);
  }
  getUnityAdvLightingState() {
    return this._unityAdvLighting;
  }
  getUnityAdvAdditionalLights() {
    return this._unityAdvAdditionalLights;
  }
  setUnityAdvMultiplyTexture(e, t) {
    this._unityAdvMultiplyTexture = e, this._unityAdvMultiplyTextureParameters = t;
  }
  getUnityAdvMultiplyTexture() {
    return this._unityAdvMultiplyTexture;
  }
  getUnityAdvMultiplyTextureParameters() {
    return this._unityAdvMultiplyTextureParameters;
  }
  setUnityAdvDrawState(e, t) {
    this._unityAdvObjectToWorld.set(e), this._unityAdvTimeSeconds = t;
  }
  getUnityAdvObjectToWorld() {
    return this._unityAdvObjectToWorld;
  }
  getUnityAdvTimeSeconds() {
    return this._unityAdvTimeSeconds;
  }
  /**
   * 描画開始時の追加処理
   * モデルを描画する前にクリッピングマスクに必要な処理を実装している
   */
  preDraw() {
    this._geometry?.flush(), this._lastCulling = null, this._geometry?.invalidateBinding(), this._shader?.invalidateDrawBindings();
    const e = this.gl;
    typeof e.bindVertexArray == "function" && e.bindVertexArray(null), Ni(this.gl), this.firstDraw && (this.firstDraw = !1), this.gl.disable(this.gl.SCISSOR_TEST), this.gl.disable(this.gl.STENCIL_TEST), this.gl.disable(this.gl.DEPTH_TEST), this.gl.frontFace(this.gl.CCW), this.gl.enable(this.gl.BLEND), this.gl.colorMask(!0, !0, !0, !0), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, null), this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, null);
  }
  /**
   * マスクテクスチャに描画するクリッピングコンテキストをセットする
   */
  setClippingContextBufferForMask(e) {
    this._clippingContextBufferForMask = e;
  }
  /**
   * マスクテクスチャに描画するクリッピングコンテキストを取得する
   * @return マスクテクスチャに描画するクリッピングコンテキスト
   */
  getClippingContextBufferForMask() {
    return this._clippingContextBufferForMask;
  }
  /**
   * 画面上に描画するクリッピングコンテキストをセットする
   */
  setClippingContextBufferForDraw(e) {
    this._clippingContextBufferForDraw = e;
  }
  /**
   * 画面上に描画するクリッピングコンテキストを取得する
   * @return 画面上に描画するクリッピングコンテキスト
   */
  getClippingContextBufferForDraw() {
    return this._clippingContextBufferForDraw;
  }
  /**
   * マスク生成時かを判定する
   * @returns 判定値
   */
  isGeneratingMask() {
    return this.getClippingContextBufferForMask() != null;
  }
  /**
   * glの設定
   */
  startUp(e) {
    this._shaderContext !== e && (this.clearDrawableBuffers(), this._shaderContext != null && ct(this._shaderContext, this._shader), this._shader = ti(e), this._shaderContext = e), this.gl?.canvas?.removeEventListener("webglcontextlost", this._handleContextLost), this.gl = e, this.gl.canvas?.addEventListener("webglcontextlost", this._handleContextLost), this._clippingManager && this._clippingManager.setGL(e), this._rendererProfile.setGl(e), this._extension = this.gl.getExtension("EXT_texture_filter_anisotropic") || this.gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic") || this.gl.getExtension("MOZ_EXT_texture_filter_anisotropic");
  }
  clearDrawableBuffers(e = !this._gpuContextInvalidated) {
    const t = this._bufferData;
    if (t == null) return;
    const i = this.gl;
    if (e && i != null && !i.isContextLost()) {
      for (const r of t.vertex) i.deleteBuffer(r);
      for (const r of t.uv) i.deleteBuffer(r);
      for (const r of t.index) i.deleteBuffer(r);
    }
    this._geometry?.dispose(e && i != null && !i.isContextLost()), this._geometry = void 0, t.vertex.length = 0, t.uv.length = 0, t.index.length = 0, t.vertexByteLength.length = 0, t.vertexRevision.length = 0;
  }
  _textureFlipY = /* @__PURE__ */ new Map();
  _gpuContextInvalidated = !1;
  _handleContextLost = () => {
    this._gpuContextInvalidated = !0;
  };
  _textures;
  // モデルが参照するテクスチャとレンダラでバインドしているテクスチャとのマップ
  _sortedDrawableIndexList;
  // 描画オブジェクトのインデックスを描画順に並べたリスト
  _clippingManager;
  // クリッピングマスク管理オブジェクト
  _clippingContextBufferForMask;
  // マスクテクスチャに描画するためのクリッピングコンテキスト
  _clippingContextBufferForDraw;
  // 画面上描画するためのクリッピングコンテキスト
  _rendererProfile;
  _geometry;
  _drawableVisibility;
  _lastCulling = null;
  _shader;
  _shaderContext;
  firstDraw;
  _bufferData;
  // 頂点バッファデータ
  _drawGeneration;
  _extension;
  // 拡張機能
  _unityAdvLighting;
  _unityAdvAdditionalLights;
  _unityAdvMultiplyTextureParameters;
  _unityAdvMultiplyTexture;
  _unityAdvObjectToWorld;
  _unityAdvTimeSeconds;
  gl;
  // webglコンテキスト
}
Zt.staticRelease = () => {
  Xi.doStaticRelease();
};
var gr;
((s) => {
  s.CubismClippingContext = La, s.CubismClippingManager_WebGL = Ti, s.CubismRenderTextureResource = Ea, s.CubismRenderer_WebGL = Xi;
})(gr || (gr = {}));
class ii {
  /**
   * Mocデータの作成
   */
  static create(e, t) {
    let i = null;
    if (t && !this.hasMocConsistency(e))
      return X("Inconsistent MOC3."), i;
    let r;
    try {
      r = Live2DCubismCore.Moc.fromArrayBuffer(e);
    } finally {
      st();
    }
    return r && (i = new ii(r), i._mocVersion = Live2DCubismCore.Version.csmGetMocVersion(
      r,
      e
    )), i;
  }
  /**
   * Mocデータを削除
   *
   * Mocデータを削除する
   */
  static delete(e) {
    e._moc._release(), e._moc = null, e = null;
  }
  /**
   * モデルを作成する
   *
   * @return Mocデータから作成されたモデル
   */
  createModel() {
    let e = null, t;
    try {
      t = Live2DCubismCore.Model.fromMoc(this._moc);
    } finally {
      st();
    }
    return t && (e = new Qr(t), e.initialize(), ++this._modelCount), e;
  }
  /**
   * モデルを削除する
   */
  deleteModel(e) {
    e != null && (e.release(), e = null, --this._modelCount);
  }
  /**
   * コンストラクタ
   */
  constructor(e) {
    this._moc = e, this._modelCount = 0, this._mocVersion = 0;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    ce(this._modelCount == 0), this._moc._release(), this._moc = null;
  }
  /**
   * 最新の.moc3 Versionを取得
   */
  getLatestMocVersion() {
    return Live2DCubismCore.Version.csmGetLatestMocVersion();
  }
  /**
   * 読み込んだモデルの.moc3 Versionを取得
   */
  getMocVersion() {
    return this._mocVersion;
  }
  /**
   * .moc3 の整合性を検証する
   */
  static hasMocConsistency(e) {
    try {
      return Live2DCubismCore.Moc.prototype.hasMocConsistency(e) === 1;
    } finally {
      st();
    }
  }
  _moc;
  // Mocデータ
  _modelCount;
  // Mocデータから作られたモデルの個数
  _mocVersion;
  // 読み込んだモデルの.moc3 Version
}
var pr;
((s) => {
  s.CubismMoc = ii;
})(pr || (pr = {}));
const fr = "Meta", Jo = "UserDataCount", Zo = "TotalUserDataSize", fi = "UserData", Qo = "Target", el = "Id", tl = "Value";
class Aa {
  /**
   * コンストラクタ
   * @param buffer    userdata3.jsonが読み込まれているバッファ
   * @param size      バッファのサイズ
   */
  constructor(e, t) {
    this._json = H.create(e, t);
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    H.delete(this._json);
  }
  /**
   * ユーザーデータ個数の取得
   * @return ユーザーデータの個数
   */
  getUserDataCount() {
    return this._json.getRoot().getValueByString(fr).getValueByString(Jo).toInt();
  }
  /**
   * ユーザーデータ総文字列数の取得
   *
   * @return ユーザーデータ総文字列数
   */
  getTotalUserDataSize() {
    return this._json.getRoot().getValueByString(fr).getValueByString(Zo).toInt();
  }
  /**
   * ユーザーデータのタイプの取得
   *
   * @return ユーザーデータのタイプ
   */
  getUserDataTargetType(e) {
    return this._json.getRoot().getValueByString(fi).getValueByIndex(e).getValueByString(Qo).getRawString();
  }
  /**
   * ユーザーデータのターゲットIDの取得
   *
   * @param i インデックス
   * @return ユーザーデータターゲットID
   */
  getUserDataId(e) {
    return F.getIdManager().getId(
      this._json.getRoot().getValueByString(fi).getValueByIndex(e).getValueByString(el).getRawString()
    );
  }
  /**
   * ユーザーデータの文字列の取得
   *
   * @param i インデックス
   * @return ユーザーデータ
   */
  getUserDataValue(e) {
    return this._json.getRoot().getValueByString(fi).getValueByIndex(e).getValueByString(tl).getRawString();
  }
  _json;
}
var _r;
((s) => {
  s.CubismModelUserDataJson = Aa;
})(_r || (_r = {}));
const il = "ArtMesh";
class Ra {
  targetType;
  // ユーザーデータターゲットタイプ
  targetId;
  // ユーザーデータターゲットのID
  value;
  // ユーザーデータ
}
class dt {
  /**
   * インスタンスの作成
   *
   * @param buffer    userdata3.jsonが読み込まれているバッファ
   * @param size      バッファのサイズ
   * @return 作成されたインスタンス
   */
  static create(e, t) {
    const i = new dt();
    return i.parseUserData(e, t), i;
  }
  /**
   * インスタンスを破棄する
   *
   * @param modelUserData 破棄するインスタンス
   */
  static delete(e) {
    e != null && (e.release(), e = null);
  }
  /**
   * ArtMeshのユーザーデータのリストの取得
   *
   * @return ユーザーデータリスト
   */
  getArtMeshUserDatas() {
    return this._artMeshUserDataNode;
  }
  /**
   * userdata3.jsonのパース
   *
   * @param buffer    userdata3.jsonが読み込まれているバッファ
   * @param size      バッファのサイズ
   */
  parseUserData(e, t) {
    let i = new Aa(
      e,
      t
    );
    if (!i) {
      i.release(), i = void 0;
      return;
    }
    const r = F.getIdManager().getId(il), a = i.getUserDataCount();
    for (let n = 0; n < a; n++) {
      const o = new Ra();
      o.targetId = i.getUserDataId(n), o.targetType = F.getIdManager().getId(
        i.getUserDataTargetType(n)
      ), o.value = new ae(i.getUserDataValue(n)), this._userDataNodes.pushBack(o), o.targetType == r && this._artMeshUserDataNode.pushBack(o);
    }
    i.release(), i = void 0;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._userDataNodes = new w(), this._artMeshUserDataNode = new w();
  }
  /**
   * デストラクタ相当の処理
   *
   * ユーザーデータ構造体配列を解放する
   */
  release() {
    for (let e = 0; e < this._userDataNodes.getSize(); ++e)
      this._userDataNodes.set(e, null);
    this._userDataNodes = null;
  }
  _userDataNodes;
  // ユーザーデータ構造体配列
  _artMeshUserDataNode;
  // 閲覧リストの保持
}
var yr;
((s) => {
  s.CubismModelUserData = dt, s.CubismModelUserDataNode = Ra;
})(yr || (yr = {}));
class si {
  /**
   * 初期化状態の取得
   *
   * 初期化されている状態か？
   *
   * @return true     初期化されている
   * @return false    初期化されていない
   */
  isInitialized() {
    return this._initialized;
  }
  /**
   * 初期化状態の設定
   *
   * 初期化状態を設定する。
   *
   * @param v 初期化状態
   */
  setInitialized(e) {
    this._initialized = e;
  }
  /**
   * 更新状態の取得
   *
   * 更新されている状態か？
   *
   * @return true     更新されている
   * @return false    更新されていない
   */
  isUpdating() {
    return this._updating;
  }
  /**
   * 更新状態の設定
   *
   * 更新状態を設定する
   *
   * @param v 更新状態
   */
  setUpdating(e) {
    this._updating = e;
  }
  /**
   * マウスドラッグ情報の設定
   * @param ドラッグしているカーソルのX位置
   * @param ドラッグしているカーソルのY位置
   */
  setDragging(e, t) {
    this._dragManager.set(e, t);
  }
  /**
   * 加速度の情報を設定する
   * @param x X軸方向の加速度
   * @param y Y軸方向の加速度
   * @param z Z軸方向の加速度
   */
  setAcceleration(e, t, i) {
    this._accelerationX = e, this._accelerationY = t, this._accelerationZ = i;
  }
  /**
   * モデル行列を取得する
   * @return モデル行列
   */
  getModelMatrix() {
    return this._modelMatrix;
  }
  /**
   * 不透明度の設定
   * @param a 不透明度
   */
  setOpacity(e) {
    this._opacity = e;
  }
  /**
   * 不透明度の取得
   * @return 不透明度
   */
  getOpacity() {
    return this._opacity;
  }
  /**
   * モデルデータを読み込む
   *
   * @param buffer    moc3ファイルが読み込まれているバッファ
   */
  loadModel(e, t = !1) {
    if (this._moc = ii.create(e, t), this._moc == null) {
      X("Failed to CubismMoc.create().");
      return;
    }
    if (this._model = this._moc.createModel(), this._model == null) {
      X("Failed to CreateModel().");
      return;
    }
    this._model.saveParameters(), this._modelMatrix = new ra(
      this._model.getCanvasWidth(),
      this._model.getCanvasHeight()
    );
  }
  /**
   * モーションデータを読み込む
   * @param buffer motion3.jsonファイルが読み込まれているバッファ
   * @param size バッファのサイズ
   * @param name モーションの名前
   * @param onFinishedMotionHandler モーション再生終了時に呼び出されるコールバック関数
   * @param onBeganMotionHandler モーション再生開始時に呼び出されるコールバック関数
   * @param modelSetting モデル設定
   * @param group モーショングループ名
   * @param index モーションインデックス
   * @return モーションクラス
   */
  loadMotion(e, t, i, r, a, n, o, l) {
    if (e == null || t == 0)
      return X("Failed to loadMotion()."), null;
    const u = ei.create(
      e,
      t,
      r,
      a
    );
    if (u == null)
      return X("Failed to create motion from buffer in LoadMotion()"), null;
    if (n) {
      const h = n.getMotionFadeInTimeValue(
        o,
        l
      );
      h >= 0 && u.setFadeInTime(h);
      const c = n.getMotionFadeOutTimeValue(o, l);
      c >= 0 && u.setFadeOutTime(c);
    }
    return u;
  }
  /**
   * 表情データの読み込み
   * @param buffer expファイルが読み込まれているバッファ
   * @param size バッファのサイズ
   * @param name 表情の名前
   */
  loadExpression(e, t, i) {
    return e == null || t == 0 ? (X("Failed to loadExpression()."), null) : j.create(e, t);
  }
  /**
   * ポーズデータの読み込み
   * @param buffer pose3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   */
  loadPose(e, t) {
    if (e == null || t == 0) {
      X("Failed to loadPose().");
      return;
    }
    this._pose = lt.create(e, t);
  }
  /**
   * モデルに付属するユーザーデータを読み込む
   * @param buffer userdata3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   */
  loadUserData(e, t) {
    if (e == null || t == 0) {
      X("Failed to loadUserData().");
      return;
    }
    this._modelUserData = dt.create(e, t);
  }
  /**
   * 物理演算データの読み込み
   * @param buffer  physics3.jsonが読み込まれているバッファ
   * @param size    バッファのサイズ
   */
  loadPhysics(e, t) {
    if (e == null || t == 0) {
      X("Failed to loadPhysics().");
      return;
    }
    this._physics = ht.create(e, t);
  }
  /**
   * 当たり判定の取得
   * @param drawableId 検証したいDrawableのID
   * @param pointX X位置
   * @param pointY Y位置
   * @return true ヒットしている
   * @return false ヒットしていない
   */
  isHit(e, t, i) {
    const r = this._model.getDrawableIndex(e);
    if (r < 0)
      return !1;
    const a = this._model.getDrawableVertexCount(r), n = this._model.getDrawableVertices(r);
    let o = n[0], l = n[0], u = n[1], h = n[1];
    for (let m = 1; m < a; ++m) {
      const g = n[et.vertexOffset + m * et.vertexStep], p = n[et.vertexOffset + m * et.vertexStep + 1];
      g < o && (o = g), g > l && (l = g), p < u && (u = p), p > h && (h = p);
    }
    const c = this._modelMatrix.invertTransformX(t), d = this._modelMatrix.invertTransformY(i);
    return o <= c && c <= l && u <= d && d <= h;
  }
  /**
   * モデルの取得
   * @return モデル
   */
  getModel() {
    return this._model;
  }
  /**
   * レンダラの取得
   * @return レンダラ
   */
  getRenderer() {
    return this._renderer;
  }
  /**
   * レンダラを作成して初期化を実行する
   * @param maskBufferCount バッファの生成数
   */
  createRenderer(e = 1) {
    this._renderer && this.deleteRenderer(), this._renderer = new Xi(), this._renderer.initialize(this._model, e);
  }
  /**
   * レンダラの解放
   */
  deleteRenderer() {
    this._renderer != null && (this._renderer.release(), this._renderer = null);
  }
  /**
   * イベント発火時の標準処理
   *
   * Eventが再生処理時にあった場合の処理をする。
   * 継承で上書きすることを想定している。
   * 上書きしない場合はログ出力をする。
   *
   * @param eventValue 発火したイベントの文字列データ
   */
  motionEventFired(e) {
    re("{0}", e.s);
  }
  /**
   * イベント用のコールバック
   *
   * CubismMotionQueueManagerにイベント用に登録するためのCallback。
   * CubismUserModelの継承先のEventFiredを呼ぶ。
   *
   * @param caller 発火したイベントを管理していたモーションマネージャー、比較用
   * @param eventValue 発火したイベントの文字列データ
   * @param customData CubismUserModelを継承したインスタンスを想定
   */
  static cubismDefaultMotionEventCallback(e, t, i) {
    const r = i;
    r?.motionEventFired(t);
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._moc = null, this._model = null, this._motionManager = null, this._expressionManager = null, this._eyeBlink = null, this._breath = null, this._modelMatrix = null, this._pose = null, this._dragManager = null, this._physics = null, this._modelUserData = null, this._initialized = !1, this._updating = !1, this._opacity = 1, this._lipsync = !0, this._lastLipSyncValue = 0, this._dragX = 0, this._dragY = 0, this._accelerationX = 0, this._accelerationY = 0, this._accelerationZ = 0, this._mocConsistency = !1, this._debugMode = !1, this._renderer = null, this._motionManager = new xa(), this._motionManager.setEventCallback(
      si.cubismDefaultMotionEventCallback,
      this
    ), this._expressionManager = new la(), this._dragManager = new aa();
  }
  /**
   * デストラクタに相当する処理
   */
  release() {
    this._motionManager != null && (this._motionManager.release(), this._motionManager = null), this._expressionManager != null && (this._expressionManager.release(), this._expressionManager = null), this._moc != null && (this._moc.deleteModel(this._model), this._moc.release(), this._moc = null), this._modelMatrix = null, lt.delete(this._pose), Ye.delete(this._eyeBlink), pt.delete(this._breath), this._dragManager = null, ht.delete(this._physics), dt.delete(this._modelUserData), this.deleteRenderer();
  }
  _moc;
  // Mocデータ
  _model;
  // Modelインスタンス
  _motionManager;
  // モーション管理
  _expressionManager;
  // 表情管理
  _eyeBlink;
  // 自動まばたき
  _breath;
  // 呼吸
  _modelMatrix;
  // モデル行列
  _pose;
  // ポーズ管理
  _dragManager;
  // マウスドラッグ
  _physics;
  // 物理演算
  _modelUserData;
  // ユーザーデータ
  _initialized;
  // 初期化されたかどうか
  _updating;
  // 更新されたかどうか
  _opacity;
  // 不透明度
  _lipsync;
  // リップシンクするかどうか
  _lastLipSyncValue;
  // 最後のリップシンクの制御地
  _dragX;
  // マウスドラッグのX位置
  _dragY;
  // マウスドラッグのY位置
  _accelerationX;
  // X軸方向の加速度
  _accelerationY;
  // Y軸方向の加速度
  _accelerationZ;
  // Z軸方向の加速度
  _mocConsistency;
  // MOC3一貫性検証するかどうか
  _debugMode;
  // デバッグモードかどうか
  _renderer;
  // レンダラ
}
var xr;
((s) => {
  s.CubismUserModel = si;
})(xr || (xr = {}));
async function sl(s) {
  let e, t = null;
  const i = new TextDecoder(), r = /* @__PURE__ */ new Map(), a = () => e.memory, n = () => new Uint8Array(a().buffer), o = () => new DataView(a().buffer), l = (B) => {
    const _ = n();
    let C = B;
    for (; _[C]; ) C++;
    return i.decode(_.subarray(B, C));
  }, u = {
    env: { coreLog: (B) => t?.(l(B)) },
    wasi_snapshot_preview1: {
      clock_time_get: (B, _, C) => (o().setBigUint64(C, BigInt(Math.floor((B === 0 ? Date.now() : performance.now()) * 1e6)), !0), 0),
      fd_close: () => 0,
      fd_seek: () => 70,
      fd_fdstat_get: (B, _) => B !== 1 && B !== 2 ? 8 : (n().fill(0, _, _ + 24), o().setUint8(_, 2), o().setBigUint64(_ + 8, 64n, !0), 0),
      fd_write: (B, _, C, E) => {
        let A = r.get(B) ?? "", O = 0;
        for (let k = 0; k < C; k++) {
          const pe = o().getUint32(_ + k * 8, !0), xt = o().getUint32(_ + k * 8 + 4, !0);
          A += i.decode(n().subarray(pe, pe + xt)), O += xt;
        }
        const Y = A.split(`
`);
        r.set(B, Y.pop() ?? "");
        for (const k of Y)
          k && (B === 1 ? console.info(k) : console.warn(k));
        return o().setUint32(E, O, !0), 0;
      }
    }
  }, h = await fetch(s);
  if (!h.ok) throw new Error(`Cubism Core request failed: ${h.status}`);
  const { instance: c } = await WebAssembly.instantiate(await h.arrayBuffer(), u);
  e = c.exports;
  const d = (B, ..._) => e[B](..._);
  d("__wasm_call_ctors");
  const m = e.csmUpdateModel, g = e.csmResetDrawableDynamicFlags, p = e.free, f = (B, _ = 16) => {
    const C = d("aligned_alloc", _, Math.ceil(B / _) * _);
    if (!C) throw new Error("Cubism Core allocation failed");
    return C;
  }, y = (B, _, C) => new Float32Array(a().buffer, d(B, _), C), S = (B, _, C) => new Int32Array(a().buffer, d(B, _), C), x = (B, _, C) => Array.from(S(B, _, C), l), b = (B, _, C, E, A = 1) => Array.from(
    S(B, _, C.length),
    (O, Y) => E(a().buffer, O, C[Y] * A)
  );
  class M {
    count;
    ids;
    minimumValues;
    maximumValues;
    defaultValues;
    values;
    types;
    repeats;
    keyCounts;
    keyValues;
    constructor(_) {
      this.count = d("csmGetParameterCount", _), this.ids = x("csmGetParameterIds", _, this.count), this.minimumValues = y("csmGetParameterMinimumValues", _, this.count), this.maximumValues = y("csmGetParameterMaximumValues", _, this.count), this.defaultValues = y("csmGetParameterDefaultValues", _, this.count), this.values = y("csmGetParameterValues", _, this.count), this.types = S("csmGetParameterTypes", _, this.count), this.repeats = S("csmGetParameterRepeats", _, this.count), this.keyCounts = S("csmGetParameterKeyCounts", _, this.count), this.keyValues = b(
        "csmGetParameterKeyValues",
        _,
        this.keyCounts,
        (C, E, A) => new Float32Array(C, E, A)
      );
    }
  }
  class v {
    count;
    ids;
    opacities;
    parentIndices;
    constructor(_) {
      this.count = d("csmGetPartCount", _), this.ids = x("csmGetPartIds", _, this.count), this.opacities = y("csmGetPartOpacities", _, this.count), this.parentIndices = S("csmGetPartParentPartIndices", _, this.count);
    }
  }
  class R {
    constructor(_) {
      this.pointer = _, this.count = d("csmGetDrawableCount", _), this.ids = x("csmGetDrawableIds", _, this.count), this.constantFlags = new Uint8Array(a().buffer, d("csmGetDrawableConstantFlags", _), this.count), this.dynamicFlags = new Uint8Array(a().buffer, d("csmGetDrawableDynamicFlags", _), this.count), this.textureIndices = S("csmGetDrawableTextureIndices", _, this.count), this.drawOrders = S("csmGetDrawableDrawOrders", _, this.count), this.renderOrders = S("csmGetDrawableRenderOrders", _, this.count), this.opacities = y("csmGetDrawableOpacities", _, this.count), this.maskCounts = S("csmGetDrawableMaskCounts", _, this.count), this.masks = b(
        "csmGetDrawableMasks",
        _,
        this.maskCounts,
        (C, E, A) => new Int32Array(C, E, A)
      ), this.vertexCounts = S("csmGetDrawableVertexCounts", _, this.count), this.vertexPositions = b(
        "csmGetDrawableVertexPositions",
        _,
        this.vertexCounts,
        (C, E, A) => new Float32Array(C, E, A),
        2
      ), this.vertexUvs = b(
        "csmGetDrawableVertexUvs",
        _,
        this.vertexCounts,
        (C, E, A) => new Float32Array(C, E, A),
        2
      ), this.indexCounts = S("csmGetDrawableIndexCounts", _, this.count), this.indices = b(
        "csmGetDrawableIndices",
        _,
        this.indexCounts,
        (C, E, A) => new Uint16Array(C, E, A)
      ), this.multiplyColors = y("csmGetDrawableMultiplyColors", _, this.count * 4), this.screenColors = y("csmGetDrawableScreenColors", _, this.count * 4), this.parentPartIndices = S("csmGetDrawableParentPartIndices", _, this.count);
    }
    pointer;
    count;
    ids;
    constantFlags;
    dynamicFlags;
    textureIndices;
    drawOrders;
    renderOrders;
    opacities;
    maskCounts;
    masks;
    vertexCounts;
    vertexPositions;
    vertexUvs;
    indexCounts;
    indices;
    multiplyColors;
    screenColors;
    parentPartIndices;
    resetDynamicFlags() {
      g(this.pointer);
    }
  }
  class L {
    CanvasWidth;
    CanvasHeight;
    CanvasOriginX;
    CanvasOriginY;
    PixelsPerUnit;
    constructor(_) {
      const C = f(20);
      try {
        d("csmReadCanvasInfo", _, C, C + 8, C + 16);
        const E = new Float32Array(a().buffer, C, 5);
        [this.CanvasWidth, this.CanvasHeight, this.CanvasOriginX, this.CanvasOriginY, this.PixelsPerUnit] = E;
      } finally {
        p(C);
      }
    }
  }
  class D {
    constructor(_) {
      this._ptr = _;
    }
    _ptr;
    static fromArrayBuffer(_) {
      const C = f(_.byteLength, 64);
      return n().set(new Uint8Array(_), C), d("csmReviveMocInPlace", C, _.byteLength) ? new D(C) : (p(C), null);
    }
    hasMocConsistency(_) {
      const C = f(_.byteLength, 64);
      try {
        return n().set(new Uint8Array(_), C), d("csmHasMocConsistency", C, _.byteLength);
      } finally {
        p(C);
      }
    }
    _release() {
      p(this._ptr);
    }
  }
  class z {
    constructor(_) {
      this._ptr = _, this.canvasinfo = new L(_), this.parameters = new M(_), this.parts = new v(_), this.drawables = new R(_);
    }
    _ptr;
    parameters;
    parts;
    drawables;
    canvasinfo;
    static fromMoc(_) {
      const C = d("csmGetSizeofModel", _._ptr), E = f(C);
      return d("csmInitializeModelInPlace", _._ptr, E, C) ? new z(E) : (p(E), null);
    }
    update() {
      m(this._ptr);
    }
    release() {
      p(this._ptr);
    }
  }
  const V = (B) => (_) => (_ & B) !== 0;
  return {
    executionBackend: "wasm",
    AlignofMoc: 64,
    AlignofModel: 16,
    MocVersion_Unknown: 0,
    MocVersion_30: 1,
    MocVersion_33: 2,
    MocVersion_40: 3,
    MocVersion_42: 4,
    MocVersion_50: 5,
    ParameterType_Normal: 0,
    ParameterType_BlendShape: 1,
    Parameters: M,
    Parts: v,
    Drawables: R,
    CanvasInfo: L,
    Moc: D,
    Model: z,
    Version: {
      csmGetVersion: () => d("csmGetVersion"),
      csmGetLatestMocVersion: () => d("csmGetLatestMocVersion"),
      csmGetMocVersion: (B, _) => {
        const C = f(_.byteLength, 64);
        try {
          return n().set(new Uint8Array(_), C), d("csmGetMocVersion", C, _.byteLength);
        } finally {
          p(C);
        }
      }
    },
    Logging: {
      csmSetLogFunction: (B) => {
        t = B, d("haneokaSetLogEnabled", +!!B);
      },
      csmGetLogFunction: () => t
    },
    Memory: {
      initializeAmountOfMemory: (B) => {
        const _ = Math.ceil(B / 65536) - a().buffer.byteLength / 65536;
        _ > 0 && a().grow(_);
      }
    },
    Utils: {
      hasBlendAdditiveBit: V(1),
      hasBlendMultiplicativeBit: V(2),
      hasIsDoubleSidedBit: V(4),
      hasIsInvertedMaskBit: V(8),
      hasIsVisibleBit: V(1),
      hasVisibilityDidChangeBit: V(2),
      hasOpacityDidChangeBit: V(4),
      hasDrawOrderDidChangeBit: V(8),
      hasRenderOrderDidChangeBit: V(16),
      hasVertexPositionsDidChangeBit: V(32),
      hasBlendColorDidChangeBit: V(64)
    }
  };
}
const xe = {
  cubismCoreUrl: "/Core/live2dcubismcore.js",
  cubismWasmUrl: "",
  cubism2CoreUrl: "/Core/live2d.min.js",
  motionSyncCoreUrl: "/Core/CRI/live2dcubismmotionsynccore.min.js"
};
function br(s) {
  s.cubismWasmUrl && (xe.cubismWasmUrl = s.cubismWasmUrl), s.cubismCoreUrl && (xe.cubismCoreUrl = s.cubismCoreUrl), s.cubism2CoreUrl && (xe.cubism2CoreUrl = s.cubism2CoreUrl), s.motionSyncCoreUrl && (xe.motionSyncCoreUrl = s.motionSyncCoreUrl);
}
const Sr = "__vegaCubismWebRuntime";
let Je = null;
function Bt() {
  return F.isInitialized() && !!F.getIdManager();
}
function qi() {
  const s = globalThis, e = s[Sr];
  if (e && typeof e == "object") {
    const i = e;
    return i.corePromise ??= null, i.cubism2Promise ??= null, i.motionSyncPromise ??= null, i;
  }
  const t = {
    corePromise: null,
    cubism2Promise: null,
    motionSyncPromise: null
  };
  return s[Sr] = t, t;
}
function Fa(s, e) {
  return e ? e.aborted ? Promise.reject(e.reason ?? new DOMException("Cubism runtime initialization was aborted", "AbortError")) : new Promise((t, i) => {
    let r = !1;
    const a = (o) => {
      r || (r = !0, e.removeEventListener("abort", n), o());
    }, n = () => a(
      () => i(e.reason ?? new DOMException("Cubism runtime initialization was aborted", "AbortError"))
    );
    e.addEventListener("abort", n, { once: !0 }), s.then(
      (o) => a(() => t(o)),
      (o) => a(() => i(o))
    );
  }) : s;
}
function Gi(s, e, t) {
  return e() ? Promise.resolve() : new Promise((i, r) => {
    const a = `script[data-story-runtime="${t}"]`, n = document.querySelector(a), o = n || document.createElement("script");
    let l = !1;
    const u = () => {
      o.removeEventListener("load", d), o.removeEventListener("error", m);
    }, h = () => {
      l || (l = !0, u(), i());
    }, c = (g) => {
      l || (l = !0, u(), o.remove(), r(g));
    }, d = () => {
      e() ? h() : c(new Error(`${t} loaded without creating its global API`));
    }, m = () => c(new Error(`Failed to load ${t} from ${s}`));
    o.addEventListener("load", d, { once: !0 }), o.addEventListener("error", m, { once: !0 }), !n && (o.src = s, o.async = !0, o.dataset.storyRuntime = t, document.head.appendChild(o));
  });
}
async function Yi(s) {
  const e = qi();
  if (!Bt()) {
    if (!Je) {
      const t = (async () => {
        if (!e.corePromise) {
          const a = globalThis;
          e.corePromise = (xe.cubismWasmUrl && !a.Live2DCubismCore ? sl(xe.cubismWasmUrl).then((n) => {
            a.Live2DCubismCore = n;
          }) : Gi(
            xe.cubismCoreUrl,
            () => !!a.Live2DCubismCore,
            "live2d-cubism-core"
          )).catch((n) => {
            throw e.corePromise = null, n;
          });
        }
        if (await e.corePromise, Bt()) return;
        const r = new Cn();
        if (r.loggingLevel = Le.LogLevel_Warning, r.logFunction = (a) => console.warn(`[Cubism] ${a}`), F.startUp(r), F.initialize(67108864), st(), !Bt())
          throw new Error("Cubism Framework initialized without an ID manager");
      })();
      Je = t;
      const i = () => {
        Je === t && (Je = null);
      };
      t.then(i, i);
    }
    if (await Fa(Je, s), !Bt())
      throw new Error("Cubism Framework is unavailable after initialization");
  }
}
async function Wi(s) {
  const e = qi();
  if (!e.cubism2Promise) {
    const t = globalThis;
    e.cubism2Promise = Gi(
      xe.cubism2CoreUrl,
      () => !!t.Live2D,
      "live2d-2-core"
    ).then(() => {
      if (!t.Live2D) throw new Error("Live2D (Cubism 2) core is unavailable");
      t.Live2D.init?.();
    }).catch((i) => {
      throw e.cubism2Promise = null, i;
    });
  }
  await Fa(e.cubism2Promise, s);
}
async function rl(s = "Live2D MotionSync Core is unavailable") {
  const e = qi(), t = globalThis;
  return t.Live2DCubismMotionSyncCore ? t.Live2DCubismMotionSyncCore : (e.motionSyncPromise || (e.motionSyncPromise = Gi(
    xe.motionSyncCoreUrl,
    () => !!t.Live2DCubismMotionSyncCore,
    "live2d-motion-sync-core"
  ).then(() => {
    if (!t.Live2DCubismMotionSyncCore) throw new Error(s);
    return t.Live2DCubismMotionSyncCore;
  }).catch((i) => {
    throw e.motionSyncPromise = null, i;
  })), e.motionSyncPromise);
}
function Se(s, e = 0) {
  const t = Number(s);
  return Number.isFinite(t) ? t : e;
}
function Va(s) {
  return s && typeof s == "object" ? s : {};
}
function Cr(s) {
  const e = Va(s);
  return Array.isArray(e.parameters) && e.parameters.length > 0 && Array.isArray(e.audioParameters) && e.audioParameters.length > 0 && Array.isArray(e.mappings) && e.mappings.length > 0;
}
function al(s) {
  if (Cr(s)) return s;
  const e = Va(s).settings;
  return Array.isArray(e) ? e.find(Cr) ?? null : null;
}
function nl(s) {
  const e = s.mappings.find(
    (i) => String(i?.audioParameterId || "").toLowerCase() === "silence"
  ), t = {};
  for (const i of e?.targets || []) {
    const r = String(i?.id || ""), a = Number(i?.value);
    r && Number.isFinite(a) && (t[r] = a);
  }
  return t;
}
function ol(s, e, t, i, r, a = 1) {
  const n = Math.min(Se(i), Se(r)), o = Math.max(Se(i), Se(r)), l = Se(s) + (Se(e) - Se(t)) * Math.max(0, Se(a, 1));
  return Math.max(n, Math.min(o, l));
}
const _i = 6, Mr = 2, ll = 3, vr = 3, ul = 32;
let It = null, Pr = !1;
function se(s, e = 0) {
  return typeof s == "number" && Number.isFinite(s) ? s : e;
}
function Vt(s, e = 0, t = 1) {
  const i = se(s, e);
  return Math.max(e, Math.min(t, i));
}
function wr(s) {
  const e = s.HEAPF32 ?? s.Module?.HEAPF32;
  return e instanceof Float32Array ? e : null;
}
function hl(s) {
  if (typeof s == "string") return s;
  if (!s || typeof s != "object") return "";
  const e = s, t = e.getString?.();
  return typeof t == "string" ? t : typeof t?.s == "string" ? t.s : typeof e.s == "string" ? e.s : typeof e._id?.s == "string" ? e._id.s : String(s || "");
}
function Br(s) {
  return hl(s).replace(/[^a-z0-9]/gi, "").toLowerCase();
}
function cl(s, e) {
  const t = Br(e), i = Math.max(0, Math.trunc(se(s?.getParameterCount?.(), 0)));
  for (let r = 0; r < i; r += 1)
    if (Br(s?.getParameterId?.(r)) === t) return r;
  return -1;
}
function dl(s) {
  return (Array.isArray(s?.parameters) ? s.parameters : []).map((e) => ({
    id: String(e?.id || ""),
    damper: Math.max(0, se(e?.damper, 0)),
    smooth: Vt(e?.smooth, 0, 100)
  })).filter((e) => e.id);
}
function ml(s) {
  return (Array.isArray(s?.audioParameters) ? s.audioParameters : []).map((e) => ({
    id: String(e?.id || e?.name || ""),
    scale: se(e?.scale, 1),
    enabled: e?.enabled !== !1
  })).filter((e) => e.id);
}
function gl(s, e, t) {
  const i = (Array.isArray(s?.mappings) ? s.mappings : []).find(
    (n) => String(n?.audioParameterId || "") === e
  ), r = (Array.isArray(i?.targets) ? i.targets : []).find(
    (n) => String(n?.id || "") === t
  ), a = Number(r?.value);
  return Number.isFinite(a) ? a : 0;
}
function pl() {
  return It || (It = rl().then((s) => {
    if (!Pr) {
      if (s?.CubismMotionSyncEngine?.csmMotionSyncInitializeEngine?.(0) !== s?.csmMotionSyncTrue) throw new Error("Live2D MotionSync Core initialization failed");
      Pr = !0;
    }
    return s;
  }).catch((s) => {
    throw It = null, s;
  })), It;
}
class fl {
  setting;
  parameters;
  neutralValues;
  preparation;
  core = null;
  ready = !1;
  failed = !1;
  released = !1;
  sampleRate = 0;
  sourceKey = null;
  previousSamplePosition = 0;
  sampleBuffer = new Float32Array(0);
  sampleBufferStart = 0;
  sampleBufferLength = 0;
  currentRemainTime = 0;
  lastTotalProcessedCount = 0;
  lastSmoothed = [];
  lastDamped = [];
  nextOutputValues;
  nextOutputValid;
  lastOutput = {};
  lastOutputCount = 0;
  reusableOutput = {
    values: this.lastOutput,
    processedSampleCount: 0
  };
  context = null;
  contextConfigPtr = 0;
  mappingInfoListPtr = 0;
  mappingInfoBuffers = [];
  analysisConfigPtr = 0;
  analysisResultPtr = 0;
  analysisResultNative = null;
  samplePtr = 0;
  samplePtrCapacity = 0;
  requireSampleCount = 0;
  constructor(e) {
    this.setting = e, this.parameters = dl(e), this.nextOutputValues = new Float64Array(this.parameters.length), this.nextOutputValid = new Uint8Array(this.parameters.length), this.neutralValues = nl(e), this.preparation = pl().then((t) => this.released ? !1 : (this.core = t, this.ready = !0, !0)).catch(() => (this.failed = !0, !1));
  }
  get status() {
    return this.released ? "released" : this.failed ? "failed" : this.ready ? "ready" : "loading";
  }
  prepare() {
    return this.preparation;
  }
  neutralValue(e) {
    return se(this.neutralValues[e], 0);
  }
  reset() {
    this.sourceKey = null, this.previousSamplePosition = 0, this.sampleBufferStart = 0, this.sampleBufferLength = 0, this.currentRemainTime = 0, this.lastTotalProcessedCount = 0, this.lastSmoothed = [], this.lastDamped = [], this.clearLastOutput();
    try {
      this.context?.csmMotionSyncClear?.();
    } catch {
    }
  }
  release() {
    this.released = !0, this.ready = !1, this.releaseContext();
  }
  releaseContext() {
    const e = this.core;
    if (e) {
      try {
        this.context?.csmMotionSyncDelete?.();
      } catch {
      }
      for (const t of this.mappingInfoBuffers)
        try {
          e.ToPointer.Free(t.native[0]), e.ToPointer.Free(t.native[1]), e.ToPointer.Free(t.native[2]), e.ToPointer.Free(t.ptr);
        } catch {
        }
      try {
        this.mappingInfoListPtr && e.ToPointer.Free(this.mappingInfoListPtr);
      } catch {
      }
      try {
        this.contextConfigPtr && e.ToPointer.Free(this.contextConfigPtr);
      } catch {
      }
      try {
        this.analysisResultNative?.[0] && e.ToPointer.Free(this.analysisResultNative[0]);
      } catch {
      }
      try {
        this.analysisResultPtr && e.ToPointer.Free(this.analysisResultPtr);
      } catch {
      }
      try {
        this.analysisConfigPtr && e.ToPointer.Free(this.analysisConfigPtr);
      } catch {
      }
      try {
        this.samplePtr && e.ToPointer.Free(this.samplePtr);
      } catch {
      }
    }
    this.context = null, this.mappingInfoBuffers = [], this.mappingInfoListPtr = 0, this.contextConfigPtr = 0, this.analysisResultPtr = 0, this.analysisResultNative = null, this.analysisConfigPtr = 0, this.samplePtr = 0, this.samplePtrCapacity = 0, this.sampleBuffer = new Float32Array(0), this.sampleBufferStart = 0, this.sampleBufferLength = 0, this.requireSampleCount = 0;
  }
  update(e, t, i) {
    const r = this.updateReusable(e, t, i);
    return r ? { values: { ...r.values }, processedSampleCount: r.processedSampleCount } : null;
  }
  /** Allocation-free render-loop variant; its result is overwritten by the next call. */
  updateReusable(e, t, i) {
    if (!this.ready || this.failed || this.released || !this.core || !t || !this.parameters.length || !t.channelData?.length || !t.sampleRate || (this.sampleRate !== t.sampleRate && this.resetForSampleRate(e, t.sampleRate), !this.context)) return null;
    (this.sourceKey !== t.sourceKey || t.samplePosition < this.previousSamplePosition) && this.resetPlayback(e, t.sourceKey, t.samplePosition), this.appendPlayedSamples(t);
    const a = 1 / Math.max(1, se(this.setting?.postProcessing?.sampleRate, 30));
    return this.currentRemainTime += Math.max(0, se(i, 0)), this.lastTotalProcessedCount = 0, this.currentRemainTime >= a && (this.analyzeAvailableSamples(), this.currentRemainTime %= a), this.lastOutputCount ? (this.reusableOutput.processedSampleCount = this.lastTotalProcessedCount, this.reusableOutput) : null;
  }
  resetForSampleRate(e, t) {
    this.releaseContext(), this.sampleRate = Math.max(1, Math.trunc(t)), this.sourceKey = null, this.previousSamplePosition = 0, this.currentRemainTime = 0, this.lastTotalProcessedCount = 0, this.clearLastOutput(), this.resetParameterHistory(e), this.createContext();
  }
  resetPlayback(e, t, i) {
    this.sourceKey = t, this.previousSamplePosition = Math.max(0, Math.trunc(i)), this.sampleBufferStart = 0, this.sampleBufferLength = 0, this.currentRemainTime = 0, this.lastTotalProcessedCount = 0, this.clearLastOutput(), this.resetParameterHistory(e);
    try {
      this.context?.csmMotionSyncClear?.();
    } catch {
    }
  }
  resetParameterHistory(e) {
    this.lastSmoothed = this.parameters.map((t) => {
      const i = cl(e, t.id);
      return i >= 0 ? se(e?.getParameterValueByIndex?.(i), 0) : 0;
    }), this.lastDamped = [...this.lastSmoothed];
  }
  createContext() {
    const e = this.core;
    if (!e) return;
    const t = ml(this.setting);
    if (!t.length) return;
    const i = this.parameters.map((a) => a.id);
    this.contextConfigPtr = e.ToPointer.Malloc(Mr * Int32Array.BYTES_PER_ELEMENT), e.ToPointer.ConvertContextConfigCriToInt32Array(
      new Int32Array(Mr),
      this.contextConfigPtr,
      this.sampleRate,
      ul
    );
    const r = _i * Float32Array.BYTES_PER_ELEMENT;
    this.mappingInfoListPtr = e.ToPointer.Malloc(r * t.length);
    for (let a = 0; a < t.length; a += 1) {
      const n = t[a], o = i.map(
        (c) => gl(this.setting, n.id, c)
      ), l = e.ToPointer.Malloc(r), u = e.ToPointer.ConvertMappingInfoCriToFloat32Array(
        new Float32Array(_i),
        l,
        n.id,
        i,
        o,
        i.length,
        n.scale,
        n.enabled ? 1 : 0
      );
      this.mappingInfoBuffers.push({ ptr: l, native: u });
      const h = this.mappingInfoListPtr + a * r;
      for (let c = 0; c < _i; c += 1)
        c === 4 ? e.ToPointer.AddValuePtrFloat(h, c * 4, u[c]) : e.ToPointer.AddValuePtrInt32(h, c * 4, u[c]);
    }
    this.context = new e.Context(), this.context.csmMotionSyncCreate(this.contextConfigPtr, this.mappingInfoListPtr, t.length), this.requireSampleCount = Math.max(1, Math.trunc(this.context.csmMotionSyncGetRequireSampleCount() || 0)), this.analysisConfigPtr = e.ToPointer.Malloc(ll * Float32Array.BYTES_PER_ELEMENT), e.ToPointer.AddValuePtrFloat(this.analysisConfigPtr, 0, Vt(this.setting?.postProcessing?.blendRatio, 0, 1)), e.ToPointer.AddValuePtrInt32(
      this.analysisConfigPtr,
      4,
      Math.max(1, Math.min(100, Math.trunc(se(this.setting?.postProcessing?.smoothing, 100))))
    ), e.ToPointer.AddValuePtrFloat(this.analysisConfigPtr, 8, Vt(this.setting?.emphasisLevel, 0, 1)), this.analysisResultPtr = e.ToPointer.Malloc(vr * Int32Array.BYTES_PER_ELEMENT), this.analysisResultNative = e.ToPointer.ConvertAnalysisResultToInt32Array(
      new Int32Array(vr),
      this.analysisResultPtr,
      this.parameters.length
    );
  }
  appendPlayedSamples(e) {
    const t = Math.max(0, Math.min(e.channelData.length, Math.trunc(e.samplePosition))), i = Math.max(0, Math.min(e.channelData.length, this.previousSamplePosition)), r = Math.max(this.requireSampleCount * 4, Math.trunc(this.sampleRate * 0.5));
    if (this.ensureSampleBufferCapacity(r), t > i) {
      const a = this.sampleBuffer.length;
      for (let n = i; n < t; n += 1)
        if (this.sampleBufferLength < a) {
          const o = (this.sampleBufferStart + this.sampleBufferLength) % a;
          this.sampleBuffer[o] = e.channelData[n], this.sampleBufferLength += 1;
        } else
          this.sampleBuffer[this.sampleBufferStart] = e.channelData[n], this.sampleBufferStart = (this.sampleBufferStart + 1) % a;
    }
    this.previousSamplePosition = t;
  }
  ensureSampleBufferCapacity(e) {
    const t = Math.max(1, Math.trunc(e));
    if (this.sampleBuffer.length === t) return;
    const i = this.sampleBuffer, r = Math.min(this.sampleBufferLength, t), a = new Float32Array(t), n = this.sampleBufferLength - r;
    for (let o = 0; o < r; o += 1)
      a[o] = i.length ? i[(this.sampleBufferStart + n + o) % i.length] : 0;
    this.sampleBuffer = a, this.sampleBufferStart = 0, this.sampleBufferLength = r;
  }
  ensureSamplePtr(e) {
    const t = this.core;
    !t || e <= this.samplePtrCapacity || (this.samplePtr && t.ToPointer.Free(this.samplePtr), this.samplePtrCapacity = Math.max(e, this.requireSampleCount), this.samplePtr = t.ToPointer.Malloc(this.samplePtrCapacity * Float32Array.BYTES_PER_ELEMENT));
  }
  analyzeAvailableSamples() {
    const e = this.core;
    if (!e || !this.context || !this.analysisResultPtr || this.sampleBufferLength < this.requireSampleCount) return;
    const t = Math.max(1, Math.ceil(this.sampleBufferLength / Math.max(1, this.requireSampleCount)) + 1);
    for (let i = 0; i < t && this.sampleBufferLength >= this.requireSampleCount; i += 1) {
      const r = this.sampleBufferLength;
      if (this.ensureSamplePtr(r), this.writeSamplesToCore(r), this.context.csmMotionSyncAnalyze(
        this.samplePtr,
        r,
        this.analysisResultPtr,
        this.analysisConfigPtr
      ) !== e.csmMotionSyncTrue) break;
      const n = Math.max(
        0,
        Math.trunc(e.ToPointer.GetProcessedSampleCountFromAnalysisResult(this.analysisResultPtr + 8) || 0)
      );
      if (n <= 0) break;
      const o = Math.min(n, this.sampleBufferLength);
      this.sampleBufferStart = (this.sampleBufferStart + o) % this.sampleBuffer.length, this.sampleBufferLength -= o, this.lastTotalProcessedCount += n;
      const l = this.analysisResultNative?.[0] ?? 0, u = wr(e), h = l >>> 2, c = l > 0 && (l & 3) === 0 && u && h + this.parameters.length <= u.length ? u.subarray(h, h + this.parameters.length) : e.ToPointer.GetValuesFromAnalysisResult(l, this.parameters.length);
      this.postProcess(c);
    }
  }
  writeSamplesToCore(e) {
    const t = this.core;
    if (!t || e <= 0) return;
    const i = wr(t), r = this.samplePtr >>> 2;
    if (this.samplePtr > 0 && (this.samplePtr & 3) === 0 && i && r + e <= i.length) {
      const a = Math.min(e, this.sampleBuffer.length - this.sampleBufferStart);
      i.set(this.sampleBuffer.subarray(this.sampleBufferStart, this.sampleBufferStart + a), r);
      const n = e - a;
      n > 0 && i.set(this.sampleBuffer.subarray(0, n), r + a);
      return;
    }
    for (let a = 0; a < e; a += 1) {
      const n = (this.sampleBufferStart + a) % this.sampleBuffer.length;
      t.ToPointer.AddValuePtrFloat(
        this.samplePtr,
        a * Float32Array.BYTES_PER_ELEMENT,
        this.sampleBuffer[n]
      );
    }
  }
  clearLastOutput() {
    for (const e of this.parameters) delete this.lastOutput[e.id];
    this.lastOutputCount = 0, this.reusableOutput.processedSampleCount = 0;
  }
  postProcess(e) {
    let t = 0;
    this.nextOutputValid.fill(0);
    for (let i = 0; i < this.parameters.length; i += 1) {
      const r = this.parameters[i];
      let a = Number(e?.[i]);
      if (!Number.isFinite(a)) continue;
      const n = Vt(r.smooth, 0, 100), o = Math.max(0, se(r.damper, 0));
      a = ((100 - n) * a + se(this.lastSmoothed[i], 0) * n) / 100, this.lastSmoothed[i] = a, Math.abs(a - se(this.lastDamped[i], 0)) < o && (a = se(this.lastDamped[i], 0)), this.lastDamped[i] = a, this.nextOutputValues[i] = a, this.nextOutputValid[i] = 1, t += 1;
    }
    if (t) {
      for (const i of this.parameters) delete this.lastOutput[i.id];
      for (let i = 0; i < this.parameters.length; i += 1)
        this.nextOutputValid[i] && (this.lastOutput[this.parameters[i].id] = this.nextOutputValues[i]);
      this.lastOutputCount = t;
    }
  }
}
function Ir(s, e) {
  const t = Number(s);
  return Number.isFinite(t) ? t : e;
}
function Tr(s, e) {
  const t = Ir(s, -1);
  return t >= 0 ? t : Math.max(0, Ir(e, 0));
}
function yi(s) {
  const e = Number(s);
  return Number.isFinite(e) ? Math.max(0, e) : 0;
}
function _l(s, e, t, i, r = {}) {
  const a = yi(t);
  let n = yi(i);
  const o = yi(e.getLoopDuration());
  r.loop && o > 0 && (n %= o), e.setupMotionQueueEntry(s, a);
  const l = a - n;
  s.setStartTime(l), s.setFadeInStartTime(l);
  const u = e.getDuration();
  return s.setEndTime(Number.isFinite(u) && u > 0 ? l + u : -1), s.setLastCheckEventSeconds(a), n;
}
class xi {
  pending = null;
  retain(e) {
    this.pending = e;
  }
  peek() {
    return this.pending;
  }
  take() {
    const e = this.pending;
    return this.pending = null, e;
  }
  clear() {
    this.pending = null;
  }
}
class yl {
  motion = null;
  targets = [];
  state = {
    name: "",
    phase: 0,
    weight: 0,
    fadeStart: 0,
    fadeTarget: 0,
    fadeElapsed: 0,
    fadeDuration: 0,
    stopping: !1
  };
  bind(e, t) {
    if (!(t._motionData.duration > 0)) return null;
    const i = [];
    let r = 0;
    for (let a = 0; a < t._motionData.curveCount; a++) {
      const n = t._motionData.curves.at(a);
      if (n.type !== ie.CubismMotionCurveTarget_Parameter) continue;
      r++;
      const o = e.getParameterIndex(n.id);
      o < 0 || o >= e.getParameterCount() || i.push({ curve: a, parameter: o, defaultValue: e.getParameterDefaultValue(o) });
    }
    return r > 0 ? i : null;
  }
  play(e, t, i, r = 0) {
    const a = this.bind(e, i);
    if (!a) return !1;
    this.restoreDefaults(e), this.motion = i, this.targets = a;
    const n = Math.max(0, r);
    return this.state = {
      name: t,
      phase: 0,
      weight: n > 0 ? this.state.weight : 1,
      fadeStart: this.state.weight,
      fadeTarget: 1,
      fadeElapsed: 0,
      fadeDuration: n,
      stopping: !1
    }, !0;
  }
  stop(e, t = 0) {
    if (this.motion) {
      if (!(t > 0)) {
        this.stopImmediately(e);
        return;
      }
      this.state = {
        ...this.state,
        fadeStart: this.state.weight,
        fadeTarget: 0,
        fadeElapsed: 0,
        fadeDuration: t,
        stopping: !0
      };
    }
  }
  stopImmediately(e) {
    this.restoreDefaults(e), this.motion = null, this.targets = [], this.state = { ...this.state, name: "", phase: 0, weight: 0, stopping: !1 };
  }
  restoreDefaults(e) {
    if (this.targets.length !== 0) {
      e.loadParameters();
      for (const t of this.targets) e.setParameterValueByIndex(t.parameter, t.defaultValue);
      e.saveParameters();
    }
  }
  /** Advance before the motion/parameter-store phase, including stop retirement. */
  advance(e, t) {
    if (!this.motion) return;
    let i = this.state.fadeElapsed, r = this.state.fadeTarget;
    if (i < this.state.fadeDuration) {
      i += t;
      const a = I.getEasingSine(i / this.state.fadeDuration);
      r = this.state.fadeStart + (this.state.fadeTarget - this.state.fadeStart) * a;
    }
    this.state.phase = (this.state.phase + t) % this.motion._motionData.duration, this.state.fadeElapsed = i, this.state.weight = r, this.state.stopping && this.state.weight <= 0 && this.stopImmediately(e);
  }
  /** Expression precedes this channel; eye blink, mouth and physics follow it. */
  apply(e) {
    if (!this.motion || this.state.weight <= 0) return;
    const t = Math.max(0, Math.min(1, this.state.weight));
    for (const i of this.targets) {
      const r = Ft(
        this.motion._motionData,
        i.curve,
        this.state.phase,
        !1,
        this.motion._motionData.duration
      );
      e.setParameterValueByIndex(i.parameter, i.defaultValue + (r - i.defaultValue) * t);
    }
  }
  capture() {
    return this.motion ? { ...this.state } : null;
  }
  restore(e, t, i) {
    const r = this.bind(e, t);
    if (!r) throw new Error(`cubism_parameter_loop_curves:${i.name}`);
    this.motion = t, this.targets = r, this.state = { ...i }, this.apply(e);
  }
}
const be = /* @__PURE__ */ new Map(), me = /* @__PURE__ */ new Map(), Ei = 64, Da = 64 * 1024 * 1024, ka = 64 * 1024 * 1024;
let Yt = Ei, Hi = Da, ji = ka, Wt = 0, Ht = 0;
function Li(s, e) {
  const t = globalThis.location?.href || "http://localhost/";
  try {
    return new URL(e, new URL(s, t)).toString();
  } catch (i) {
    const r = /^([A-Za-z][A-Za-z0-9+.-]*:)(?!\/\/)([^?#]*)(?:[?#].*)?$/u.exec(s);
    if (!r) throw i;
    if (e.startsWith("//")) return `${r[1]}${e}`;
    const a = "https://haneoka-opaque.invalid", n = new URL(`/${r[2].replace(/^\/+/u, "")}`, a), o = new URL(e, n);
    return o.origin !== a ? o.toString() : `${r[1]}${o.pathname.replace(/^\/+/u, "")}${o.search}${o.hash}`;
  }
}
function mt(s) {
  const e = new AbortController();
  let t = !1;
  const i = () => {
    t && (t = !1, s?.removeEventListener("abort", r));
  }, r = () => {
    i(), e.abort();
  };
  return s?.aborted ? e.abort() : s && (t = !0, s.addEventListener("abort", r, { once: !0 })), {
    signal: e.signal,
    abort: () => {
      i(), e.abort();
    },
    detach: i
  };
}
function Oa(s) {
  const e = s, t = Number(e.naturalWidth), i = Number(e.naturalHeight), r = Number.isFinite(t) && t > 0 ? t : Number(e.width), a = Number.isFinite(i) && i > 0 ? i : Number(e.height);
  if (!Number.isFinite(r) || !Number.isFinite(a) || r <= 0 || a <= 0) return 0;
  const n = Math.trunc(r) * Math.trunc(a);
  return !Number.isFinite(n) || n <= 0 ? 0 : Math.min(Number.MAX_SAFE_INTEGER, n * 4);
}
function Ua(s, e) {
  const t = me.get(s);
  !t || e && t !== e || (me.delete(s), Wt = Math.max(0, Wt - (t.byteLength ?? 0)));
}
function Na() {
  for (; me.size > Yt || Wt > Hi; ) {
    let s = !1;
    for (const [e, t] of me)
      if (t.settled) {
        Ua(e, t), s = !0;
        break;
      }
    if (!s) break;
  }
}
function Ai(s, e) {
  me.get(s) === e && (me.delete(s), me.set(s, e), Na());
}
function za(s, e) {
  be.get(s) === e && (be.delete(s), be.set(s, e));
}
function jt(s, e) {
  const t = be.get(s);
  !t || e && t !== e || (be.delete(s), Ht = Math.max(0, Ht - (t.byteLength ?? 0)));
}
function Xa() {
  for (; Ht > ji; ) {
    let s = !1;
    for (const [e, t] of be)
      if (t.byteLength != null) {
        jt(e, t), s = !0;
        break;
      }
    if (!s) break;
  }
}
function Tt(s, e) {
  const t = Number(s);
  return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : e;
}
function xl(s) {
  typeof s == "number" ? Yt = Math.max(8, Tt(s, Ei)) : (s.imageEntryLimit !== void 0 && (Yt = Tt(s.imageEntryLimit, Ei)), s.imageByteLimit !== void 0 && (Hi = Tt(s.imageByteLimit, Da)), s.arrayBufferByteLimit !== void 0 && (ji = Tt(s.arrayBufferByteLimit, ka))), Na(), Xa();
}
function bl(s, e, t) {
  return e.settled = !0, e.byteLength = Oa(t), me.get(s) !== e || (Wt += e.byteLength, Ai(s, e)), t;
}
function Sl(s, e, t) {
  return be.get(s) !== e ? t : t.byteLength > ji ? (jt(s, e), t) : (e.byteLength = t.byteLength, Ht += t.byteLength, za(s, e), Xa(), t);
}
function Cl(s, e) {
  if (!s.ok) throw new Error(`Failed to load ${e}: HTTP ${s.status}`);
  return s;
}
function we(s) {
  const e = new Error(`Loading was aborted: ${s}`);
  return e.name = "AbortError", e;
}
const $i = (s) => {
  const e = Number(s);
  return Number.isSafeInteger(e) && e > 0 ? e : void 0;
};
async function Er(s, e, t) {
  const i = Cl(await fetch(s, { signal: e }), s), r = $i(t);
  if (!r) return i.arrayBuffer();
  if (Number(i.headers.get("content-length")) > r)
    throw await i.body?.cancel(), new Error(`Resource exceeds the bounded byte limit: ${s}`);
  if (!i.body) throw new Error(`Bounded resource response has no readable body: ${s}`);
  const a = i.body.getReader(), n = [];
  let o = 0;
  try {
    for (; ; ) {
      const h = await a.read();
      if (h.done) break;
      if (o += h.value.byteLength, o > r)
        throw await a.cancel(), new Error(`Resource exceeds the bounded byte limit: ${s}`);
      n.push(h.value);
    }
  } finally {
    a.releaseLock();
  }
  const l = new Uint8Array(o);
  let u = 0;
  for (const h of n)
    l.set(h, u), u += h.byteLength;
  return l.buffer;
}
function Ml(s) {
  return new Promise((e, t) => {
    const i = new Image();
    let r = !1;
    const a = () => {
      i.removeEventListener("load", o), i.removeEventListener("error", l);
    }, n = (u) => {
      r || (r = !0, a(), u());
    }, o = () => n(() => e(i)), l = () => n(() => t(new Error(`Failed to load image ${s}`)));
    i.decoding = "async", i.crossOrigin = "anonymous", i.addEventListener("load", o, { once: !0 }), i.addEventListener("error", l, { once: !0 }), i.src = s;
  });
}
function vl(s, e, t) {
  return e ? e.aborted ? Promise.reject(we(t)) : new Promise((i, r) => {
    let a = !1;
    const n = (l) => {
      a || (a = !0, e.removeEventListener("abort", o), l());
    }, o = () => n(() => r(we(t)));
    e.addEventListener("abort", o, { once: !0 }), s.then(
      (l) => n(() => i(l)),
      (l) => n(() => r(l))
    );
  }) : s;
}
function qa(s, e, t) {
  if (e?.aborted) return Promise.reject(we(s));
  const i = $i(t);
  if (i) return Er(s, e, i);
  let r = be.get(s);
  if (r)
    za(s, r);
  else {
    r = {
      pending: Promise.resolve(new ArrayBuffer(0)),
      controller: new AbortController(),
      waiters: 0,
      settled: !1,
      byteLength: null
    };
    const n = r;
    n.pending = Er(s, n.controller.signal).then((o) => (n.settled = !0, Sl(s, n, o))).catch((o) => {
      throw n.settled = !0, jt(s, n), o;
    }), be.set(s, n);
  }
  const a = r;
  return Wa(a, e, s, () => {
    jt(s, a), a.controller.abort();
  }).then((n) => n.slice(0));
}
function Ga(s, e) {
  if (e?.aborted) return Promise.reject(we(s));
  let t = me.get(s);
  if (t)
    Ai(s, t);
  else {
    const i = {
      pending: Promise.resolve(null),
      byteLength: null,
      settled: !1
    };
    i.pending = Ml(s).then((r) => bl(s, i, r)).catch((r) => {
      throw me.get(s) === i && Ua(s, i), r;
    }), me.set(s, i), t = i, Ai(s, i);
  }
  return vl(t.pending, e, s);
}
const Ya = {
  loadArrayBuffer: qa,
  loadImage: Ga
}, Lr = /* @__PURE__ */ new WeakMap();
function Pl(s) {
  const e = s.split(/[?#]/u, 1)[0]?.toLowerCase() ?? "";
  return e.endsWith(".png") ? "image/png" : e.endsWith(".webp") ? "image/webp" : e.endsWith(".gif") ? "image/gif" : e.endsWith(".svg") ? "image/svg+xml" : e.endsWith(".jpg") || e.endsWith(".jpeg") ? "image/jpeg" : e.endsWith(".avif") ? "image/avif" : "application/octet-stream";
}
function wl(s) {
  return Uint8Array.from(s).buffer;
}
const Bl = (s) => {
  const e = /^[A-Za-z][A-Za-z0-9+.-]*:/u.exec(s)?.[0]?.slice(0, -1).toLowerCase();
  return !!(e && !["http", "https", "data", "blob", "file"].includes(e));
};
function Il(s, e, t) {
  const i = URL.createObjectURL(new Blob([e], { type: Pl(s) }));
  return new Promise((r, a) => {
    const n = new Image();
    let o = !1;
    const l = () => {
      n.removeEventListener("load", h), n.removeEventListener("error", c), t?.removeEventListener("abort", d), URL.revokeObjectURL(i);
    }, u = (m) => {
      o || (o = !0, l(), m());
    }, h = () => u(() => r(n)), c = () => u(() => a(new Error(`Failed to decode Cubism image ${s}`))), d = () => u(() => {
      n.src = "", a(we(s));
    });
    if (t?.aborted) {
      d();
      return;
    }
    n.decoding = "async", n.addEventListener("load", h, { once: !0 }), n.addEventListener("error", c, { once: !0 }), t?.addEventListener("abort", d, { once: !0 }), n.src = i;
  });
}
function Wa(s, e, t, i) {
  return e?.aborted ? (!s.settled && s.waiters === 0 && i(), Promise.reject(we(t))) : (s.waiters += 1, new Promise((r, a) => {
    let n = !1;
    const o = (u) => {
      n || (n = !0, e?.removeEventListener("abort", l), s.waiters = Math.max(0, s.waiters - 1), !s.settled && s.waiters === 0 && i(), u());
    }, l = () => o(() => a(we(t)));
    e?.addEventListener("abort", l, { once: !0 }), s.pending.then(
      (u) => o(() => r(u)),
      (u) => o(() => a(u))
    );
  }));
}
function Tl(s) {
  const e = s, t = Lr.get(e);
  if (t) return t;
  const i = /* @__PURE__ */ new Map();
  let r = 0, a = 0, n = 0;
  const o = (g, p) => {
    i.get(g) === p && (i.delete(g), i.set(g, p));
  }, l = (g, p) => {
    const f = i.get(g);
    !f || p && f !== p || (i.delete(g), r = Math.max(0, r - (f.byteLength ?? 0)));
  }, u = () => {
    for (; i.size > Yt || r > Hi; ) {
      let g = !1;
      for (const [p, f] of i)
        if (f.settled) {
          l(p, f), g = !0;
          break;
        }
      if (!g) return;
    }
  }, h = () => {
    if (!(a > 0 || n > 0))
      for (const [g, p] of i)
        l(g, p), p.settled || p.controller.abort();
  }, c = (g, p, f) => s.canLoad(g) ? Promise.resolve(
    s.loadSharedBytes ? s.loadSharedBytes(g, p, f) : s.load(g, p, f)
  ).then((y) => {
    const S = $i(f);
    if (S && y.byteLength > S) throw new Error(`Resource exceeds the bounded byte limit: ${g}`);
    return wl(y);
  }) : Bl(g) ? Promise.reject(new TypeError(`No resource adapter can load: ${g}`)) : qa(g, p, f), m = {
    loadArrayBuffer: c,
    loadImage: (g, p) => {
      if (p?.aborted) return Promise.reject(we(g));
      if (!s.canLoad(g)) return Ga(g, p);
      let f = i.get(g);
      if (f)
        o(g, f);
      else {
        const S = new AbortController();
        f = {
          pending: Promise.resolve(null),
          controller: S,
          waiters: 0,
          settled: !1,
          byteLength: null
        };
        const x = f;
        x.pending = c(g, S.signal).then((b) => Il(g, b, S.signal)).then(
          (b) => (x.settled = !0, x.byteLength = Oa(b), i.get(g) === x && (r += x.byteLength, o(g, x), u()), b),
          (b) => {
            throw x.settled = !0, l(g, x), b;
          }
        ), i.set(g, x), u();
      }
      const y = f;
      return n += 1, Wa(y, p, g, () => {
        l(g, y), y.controller.abort();
      }).finally(() => {
        n -= 1, h();
      });
    },
    ...s.retainOptionalBytes ? {
      retainOptionalBytes: (g, p) => s.retainOptionalBytes(g, p)
    } : {},
    retain() {
      a += 1;
      let g = !1;
      return () => {
        g || (g = !0, a -= 1, h());
      };
    }
  };
  return Lr.set(e, m), m;
}
function $t() {
  return (globalThis.performance?.now?.() ?? Date.now()) / 1e3;
}
class Kt {
  constructor(e = 0.5, t = 30) {
    this.baseDelaySeconds = e, this.maximumDelaySeconds = t;
  }
  baseDelaySeconds;
  maximumDelaySeconds;
  states = /* @__PURE__ */ new Map();
  get empty() {
    return this.states.size === 0;
  }
  isDue(e, t = $t()) {
    const i = this.states.get(e);
    return !i || i.retryAtSeconds <= t;
  }
  has(e) {
    return this.states.has(e);
  }
  fail(e, t = $t()) {
    const i = this.states.get(e) || { failures: 0, retryAtSeconds: t };
    return i.failures += 1, i.retryAtSeconds = t + Math.min(this.maximumDelaySeconds, this.baseDelaySeconds * 2 ** Math.min(6, i.failures - 1)), this.states.set(e, i), i.failures;
  }
  succeed(e) {
    this.states.delete(e);
  }
  clear() {
    this.states.clear();
  }
}
const Ar = new Fe().set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1);
function El(s, e = new Fe()) {
  return e.copy(Ar).multiply(s).multiply(Ar);
}
function Ll(s, e) {
  s.loadParameters();
  for (const t of e)
    s.setParameterValueByIndex(t, s.getParameterDefaultValue(t));
  s.saveParameters(), s.update();
}
var J = Uint8Array, Ne = Uint16Array, Al = Int32Array, Ha = new J([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]), ja = new J([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]), Rl = new J([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), $a = function(s, e) {
  for (var t = new Ne(31), i = 0; i < 31; ++i)
    t[i] = e += 1 << s[i - 1];
  for (var r = new Al(t[30]), i = 1; i < 30; ++i)
    for (var a = t[i]; a < t[i + 1]; ++a)
      r[a] = a - t[i] << 5 | i;
  return { b: t, r };
}, Ka = $a(Ha, 2), Ja = Ka.b, Fl = Ka.r;
Ja[28] = 258, Fl[258] = 28;
var Vl = $a(ja, 0), Dl = Vl.b, Ri = new Ne(32768);
for (var N = 0; N < 32768; ++N) {
  var Ce = (N & 43690) >> 1 | (N & 21845) << 1;
  Ce = (Ce & 52428) >> 2 | (Ce & 13107) << 2, Ce = (Ce & 61680) >> 4 | (Ce & 3855) << 4, Ri[N] = ((Ce & 65280) >> 8 | (Ce & 255) << 8) >> 1;
}
var at = (function(s, e, t) {
  for (var i = s.length, r = 0, a = new Ne(e); r < i; ++r)
    s[r] && ++a[s[r] - 1];
  var n = new Ne(e);
  for (r = 1; r < e; ++r)
    n[r] = n[r - 1] + a[r - 1] << 1;
  var o;
  if (t) {
    o = new Ne(1 << e);
    var l = 15 - e;
    for (r = 0; r < i; ++r)
      if (s[r])
        for (var u = r << 4 | s[r], h = e - s[r], c = n[s[r] - 1]++ << h, d = c | (1 << h) - 1; c <= d; ++c)
          o[Ri[c] >> l] = u;
  } else
    for (o = new Ne(i), r = 0; r < i; ++r)
      s[r] && (o[r] = Ri[n[s[r] - 1]++] >> 15 - s[r]);
  return o;
}), _t = new J(288);
for (var N = 0; N < 144; ++N)
  _t[N] = 8;
for (var N = 144; N < 256; ++N)
  _t[N] = 9;
for (var N = 256; N < 280; ++N)
  _t[N] = 7;
for (var N = 280; N < 288; ++N)
  _t[N] = 8;
var Za = new J(32);
for (var N = 0; N < 32; ++N)
  Za[N] = 5;
var kl = /* @__PURE__ */ at(_t, 9, 1), Ol = /* @__PURE__ */ at(Za, 5, 1), bi = function(s) {
  for (var e = s[0], t = 1; t < s.length; ++t)
    s[t] > e && (e = s[t]);
  return e;
}, oe = function(s, e, t) {
  var i = e / 8 | 0;
  return (s[i] | s[i + 1] << 8) >> (e & 7) & t;
}, Si = function(s, e) {
  var t = e / 8 | 0;
  return (s[t] | s[t + 1] << 8 | s[t + 2] << 16) >> (e & 7);
}, Ul = function(s) {
  return (s + 7) / 8 | 0;
}, Dt = function(s, e, t) {
  return (e == null || e < 0) && (e = 0), (t == null || t > s.length) && (t = s.length), new J(s.subarray(e, t));
}, Nl = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "extra field too long",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data"
  // determined by unknown compression method
], Q = function(s, e, t) {
  var i = new Error(e || Nl[s]);
  if (i.code = s, Error.captureStackTrace && Error.captureStackTrace(i, Q), !t)
    throw i;
  return i;
}, zl = function(s, e, t, i) {
  var r = s.length, a = 0;
  if (!r || e.f && !e.l)
    return t || new J(0);
  var n = !t, o = n || e.i != 2, l = e.i;
  n && (t = new J(r * 3));
  var u = function(ts) {
    var is = t.length;
    if (ts > is) {
      var ss = new J(Math.max(is * 2, ts));
      ss.set(t), t = ss;
    }
  }, h = e.f || 0, c = e.p || 0, d = e.b || 0, m = e.l, g = e.d, p = e.m, f = e.n, y = r * 8;
  do {
    if (!m) {
      h = oe(s, c, 1);
      var S = oe(s, c + 1, 3);
      if (c += 3, S)
        if (S == 1)
          m = kl, g = Ol, p = 9, f = 5;
        else if (S == 2) {
          var v = oe(s, c, 31) + 257, R = oe(s, c + 10, 15) + 4, L = v + oe(s, c + 5, 31) + 1;
          c += 14;
          for (var D = new J(L), z = new J(19), V = 0; V < R; ++V)
            z[Rl[V]] = oe(s, c + V * 3, 7);
          c += R * 3;
          for (var B = bi(z), _ = (1 << B) - 1, C = at(z, B, 1), V = 0; V < L; ) {
            var E = C[oe(s, c, _)];
            c += E & 15;
            var x = E >> 4;
            if (x < 16)
              D[V++] = x;
            else {
              var A = 0, O = 0;
              for (x == 16 ? (O = 3 + oe(s, c, 3), c += 2, A = D[V - 1]) : x == 17 ? (O = 3 + oe(s, c, 7), c += 3) : x == 18 && (O = 11 + oe(s, c, 127), c += 7); O--; )
                D[V++] = A;
            }
          }
          var Y = D.subarray(0, v), k = D.subarray(v);
          p = bi(Y), f = bi(k), m = at(Y, p, 1), g = at(k, f, 1);
        } else
          Q(1);
      else {
        var x = Ul(c) + 4, b = s[x - 4] | s[x - 3] << 8, M = x + b;
        if (M > r) {
          l && Q(0);
          break;
        }
        o && u(d + b), t.set(s.subarray(x, M), d), e.b = d += b, e.p = c = M * 8, e.f = h;
        continue;
      }
      if (c > y) {
        l && Q(0);
        break;
      }
    }
    o && u(d + 131072);
    for (var pe = (1 << p) - 1, xt = (1 << f) - 1, ri = c; ; ri = c) {
      var A = m[Si(s, c) & pe], Ve = A >> 4;
      if (c += A & 15, c > y) {
        l && Q(0);
        break;
      }
      if (A || Q(2), Ve < 256)
        t[d++] = Ve;
      else if (Ve == 256) {
        ri = c, m = null;
        break;
      } else {
        var Zi = Ve - 254;
        if (Ve > 264) {
          var V = Ve - 257, We = Ha[V];
          Zi = oe(s, c, (1 << We) - 1) + Ja[V], c += We;
        }
        var ai = g[Si(s, c) & xt], ni = ai >> 4;
        ai || Q(3), c += ai & 15;
        var k = Dl[ni];
        if (ni > 3) {
          var We = ja[ni];
          k += Si(s, c) & (1 << We) - 1, c += We;
        }
        if (c > y) {
          l && Q(0);
          break;
        }
        o && u(d + 131072);
        var Qi = d + Zi;
        if (d < k) {
          var es = a - k, cn = Math.min(k, Qi);
          for (es + d < 0 && Q(3); d < cn; ++d)
            t[d] = i[es + d];
        }
        for (; d < Qi; ++d)
          t[d] = t[d - k];
      }
    }
    e.l = m, e.p = ri, e.b = d, e.f = h, m && (h = 1, e.m = p, e.d = g, e.n = f);
  } while (!h);
  return d != t.length && n ? Dt(t, 0, d) : t.subarray(0, d);
}, Xl = /* @__PURE__ */ new J(0), ql = function(s, e) {
  return ((s[0] & 15) != 8 || s[0] >> 4 > 7 || (s[0] << 8 | s[1]) % 31) && Q(6, "invalid zlib data"), (s[1] >> 5 & 1) == +!e && Q(6, "invalid zlib data: " + (s[1] & 32 ? "need" : "unexpected") + " dictionary"), (s[1] >> 3 & 4) + 2;
}, Ci = /* @__PURE__ */ (function() {
  function s(e, t) {
    typeof e == "function" && (t = e, e = {}), this.ondata = t;
    var i = e && e.dictionary && e.dictionary.subarray(-32768);
    this.s = { i: 0, b: i ? i.length : 0 }, this.o = new J(32768), this.p = new J(0), i && this.o.set(i);
  }
  return s.prototype.e = function(e) {
    if (this.ondata || Q(5), this.d && Q(4), !this.p.length)
      this.p = e;
    else if (e.length) {
      var t = new J(this.p.length + e.length);
      t.set(this.p), t.set(e, this.p.length), this.p = t;
    }
  }, s.prototype.c = function(e) {
    this.s.i = +(this.d = e || !1);
    var t = this.s.b, i = zl(this.p, this.s, this.o);
    this.ondata(Dt(i, t, this.s.b), this.d), this.o = Dt(i, this.s.b - 32768), this.s.b = this.o.length, this.p = Dt(this.p, this.s.p / 8 | 0), this.s.p &= 7;
  }, s.prototype.push = function(e, t) {
    this.e(e), this.c(t);
  }, s;
})(), Gl = /* @__PURE__ */ (function() {
  function s(e, t) {
    Ci.call(this, e, t), this.v = e && e.dictionary ? 2 : 1;
  }
  return s.prototype.push = function(e, t) {
    if (Ci.prototype.e.call(this, e), this.v) {
      if (this.p.length < 6 && !t)
        return;
      this.p = this.p.subarray(ql(this.p, this.v - 1)), this.v = 0;
    }
    t && (this.p.length < 4 && Q(6, "invalid zlib data"), this.p = this.p.subarray(0, -4)), Ci.prototype.c.call(this, t);
  }, s;
})(), Yl = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), Wl = 0;
try {
  Yl.decode(Xl, { stream: !0 }), Wl = 1;
} catch {
}
const Qa = {
  165: {
    extension: "WEBGL_compressed_texture_astc",
    internalFormat: 37812,
    width: 6,
    height: 6,
    bytes: 16,
    name: "astc6x6",
    colorModel: 162
  },
  145: {
    extension: "EXT_texture_compression_bptc",
    internalFormat: 36492,
    width: 4,
    height: 4,
    bytes: 16,
    name: "bc7",
    colorModel: 134
  },
  147: {
    extension: "WEBGL_compressed_texture_etc",
    internalFormat: 37492,
    width: 4,
    height: 4,
    bytes: 8,
    name: "etc2",
    colorModel: 161
  },
  151: {
    extension: "WEBGL_compressed_texture_etc",
    internalFormat: 37496,
    width: 4,
    height: 4,
    bytes: 16,
    name: "etc2",
    colorModel: 161
  }
}, en = (s, e) => {
  if (s.isContextLost()) return !1;
  const t = s.getExtension(e.extension);
  if (!t || e.name === "astc6x6" && !t.getSupportedProfiles?.().includes("ldr")) return !1;
  const i = s.getParameter(s.COMPRESSED_TEXTURE_FORMATS);
  return !!(i && Array.from(i).includes(e.internalFormat));
}, Fi = (s) => s.lossyReencoded === !0 || s.lossyReencoded === void 0 && s.format !== "astc6x6";
function Hl(s, e, t = {}) {
  if (e.requiresTranscoding || Fi(e) && t.allowLossyReencoded !== !0) return !1;
  const i = Number(s.getParameter(s.MAX_TEXTURE_SIZE));
  return !Number.isFinite(i) || i <= 0 || (e.width ?? 1) > i || (e.height ?? 1) > i ? !1 : Object.entries(Qa).some(
    ([r, a]) => a.name === e.format && (Number(r) !== 147 || e.alphaMode === "opaque") && en(s, a)
  );
}
function gt(s, e) {
  return e.aborted ? Promise.reject(e.reason) : new Promise((t, i) => {
    let r = !1;
    const a = (o) => {
      r || (r = !0, e.removeEventListener("abort", n), o());
    }, n = () => a(() => i(e.reason));
    e.addEventListener("abort", n, { once: !0 }), s.then(
      (o) => a(() => t(o)),
      (o) => a(() => i(o))
    );
  });
}
async function jl(s, e, t, i) {
  if (!s.retainOptionalBytes) return gt(s.loadArrayBuffer(e, t), t);
  let r = !1, a;
  const n = s.retainOptionalBytes(e, { signal: t, expiresAt: i });
  n.then(
    (o) => {
      if (r)
        try {
          o.release();
        } catch (l) {
          console.error("Cubism late optional byte lease release failed", l);
        }
    },
    () => {
    }
  );
  try {
    return a = await gt(n, t), Pe(t), Uint8Array.from(a.bytes).buffer;
  } finally {
    r = !0, a?.release();
  }
}
async function $l(s, e, t) {
  if (Pe(t), e.byteLength !== void 0 && s.byteLength !== e.byteLength)
    throw new Error("Cubism KTX output byte length does not match its declared integrity");
  if (e.sha256 === void 0) return;
  if (typeof e.sha256 != "string" || !/^[a-f0-9]{64}$/iu.test(e.sha256))
    throw new Error("Cubism KTX output SHA-256 is invalid");
  if (globalThis.isSecureContext === !1 || !globalThis.crypto?.subtle)
    throw new Error("Cubism KTX output SHA-256 verification is unavailable in this context");
  const i = await gt(globalThis.crypto.subtle.digest("SHA-256", s), t);
  if (Pe(t), Array.from(new Uint8Array(i), (a) => a.toString(16).padStart(2, "0")).join("") !== e.sha256.toLowerCase()) throw new Error("Cubism KTX output SHA-256 mismatch");
}
function tn(s, e, t = 1) {
  if (s.texParameteri(s.TEXTURE_2D, s.TEXTURE_MAG_FILTER, s.LINEAR), s.texParameteri(s.TEXTURE_2D, s.TEXTURE_MIN_FILTER, t > 1 ? s.LINEAR_MIPMAP_LINEAR : s.LINEAR), s.texParameteri(s.TEXTURE_2D, s.TEXTURE_WRAP_S, s.CLAMP_TO_EDGE), s.texParameteri(s.TEXTURE_2D, s.TEXTURE_WRAP_T, s.CLAMP_TO_EDGE), s.texParameteri(s.TEXTURE_2D, s.TEXTURE_MAX_LEVEL, t - 1), e > 1) {
    const i = s.getExtension("EXT_texture_filter_anisotropic");
    i && s.texParameterf(
      s.TEXTURE_2D,
      i.TEXTURE_MAX_ANISOTROPY_EXT,
      Math.min(e, Number(s.getParameter(i.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) || 1)
    );
  }
}
function sn(s, e = []) {
  const t = s.getParameter(s.TEXTURE_BINDING_2D), i = e.map((r) => [r, Number(s.getParameter(r))]);
  return () => {
    if (!s.isContextLost()) {
      for (const [r, a] of i) s.pixelStorei(r, a);
      s.bindTexture(s.TEXTURE_2D, t);
    }
  };
}
function Pe(s) {
  if (s?.aborted) throw s.reason ?? new DOMException("Texture loading was aborted", "AbortError");
}
function Kl(s, e) {
  if (s.length < 6) throw new Error("KTX2 zlib level is truncated");
  const t = new Uint8Array(e);
  let i = 0, r = 1, a = 0;
  const n = new Gl((l) => {
    if (i + l.length > e) throw new Error("KTX2 zlib level exceeds its declared block size");
    t.set(l, i), i += l.length;
    for (let u = 0; u < l.length; u += 5552) {
      for (let h = u; h < Math.min(u + 5552, l.length); h++)
        r += l[h], a += r;
      r %= 65521, a %= 65521;
    }
  });
  for (let l = 0; l < s.length; l += 4096)
    n.push(s.subarray(l, l + 4096), l + 4096 >= s.length);
  if (i !== e) throw new Error("KTX2 zlib level does not match its declared block size");
  const o = new DataView(s.buffer, s.byteOffset + s.length - 4, 4).getUint32(0);
  if ((a << 16 | r) >>> 0 !== o) throw new Error("KTX2 zlib checksum does not match");
  return t;
}
function Rr(s, e, t = 1, i, r, a) {
  if (Pe(a), s.isContextLost()) throw new Error("Cubism texture context was lost");
  const n = new Uint8Array(e), o = [171, 75, 84, 88, 32, 50, 48, 187, 13, 10, 26, 10];
  if (n.length < 104 || o.some((_, C) => n[C] !== _)) throw new Error("Invalid KTX2 header");
  const l = new DataView(e), u = (_) => l.getUint32(_, !0), h = (_) => {
    const C = Number(l.getBigUint64(_, !0));
    if (!Number.isSafeInteger(C)) throw new Error("KTX2 range exceeds safe integer size");
    return C;
  }, c = (_, C) => {
    if (_ < 0 || C < 0 || _ + C > n.length) throw new Error("KTX2 range is truncated");
    return n.subarray(_, _ + C);
  }, d = Qa[u(12)];
  if (!d || i && d.name !== i || !en(s, d))
    throw new Error("KTX2 native format is unsupported by this context");
  const m = u(20), g = u(24), p = u(40), f = u(44), y = Number(s.getParameter(s.MAX_TEXTURE_SIZE));
  if (!m || !g || m > y || g > y || u(16) !== 1 || u(28) !== 0 || u(32) !== 0 || u(36) !== 1 || !p || p > 1 + Math.floor(Math.log2(Math.max(m, g))) || ![0, 3].includes(f) || !Number.isFinite(y) || y <= 0)
    throw new Error("Unsupported KTX2 dimensions, levels, or supercompression");
  const S = 80 + p * 24;
  if (c(80, p * 24), u(48) < S || u(60) > 0 && u(56) < S || h(64) !== 0 || h(72) !== 0)
    throw new Error("Invalid KTX2 metadata layout");
  const x = c(u(48), u(52)), b = new DataView(x.buffer, x.byteOffset, x.byteLength);
  if (x.length < 44 || b.getUint32(0, !0) !== x.length || b.getUint32(4, !0) !== 0 || b.getUint16(8, !0) !== 2 || b.getUint16(10, !0) !== x.length - 4 || (x.length - 28) % 16 !== 0 || x[12] !== d.colorModel || x[14] !== 1 || x[15] !== 0 || x[16] !== d.width - 1 || x[17] !== d.height - 1 || x[18] !== 0 || x[19] !== 0 || x[20] !== d.bytes || x.subarray(21, 28).some((_) => _ !== 0))
    throw new Error("Cubism KTX2 requires linear-transfer UNORM blocks and straight alpha");
  let M = "rd";
  const v = c(u(56), u(60));
  for (let _ = 0; _ < v.length; ) {
    if (_ + 4 > v.length) throw new Error("Invalid KTX2 metadata");
    const C = new DataView(v.buffer, v.byteOffset + _, 4).getUint32(0, !0);
    if (_ += 4, !C || _ + C > v.length) throw new Error("Invalid KTX2 metadata length");
    const E = v.subarray(_, _ + C), A = E.indexOf(0);
    if (A < 0) throw new Error("Invalid KTX2 metadata key");
    const O = new TextDecoder(), Y = O.decode(E.subarray(0, A)), k = O.decode(E.subarray(A + 1)).replace(/\0+$/u, "");
    if (Y === "KTXorientation" && (M = k), Y === "KTXswizzle" && k !== "rgba") throw new Error("Unsupported KTX2 channel swizzle");
    _ += C + 3 & -4;
  }
  if (M !== "ru" && M !== "rd") throw new Error("Unsupported KTX2 orientation");
  if (r?.width !== void 0 && r.width !== m || r?.height !== void 0 && r.height !== g || r?.mipCount !== void 0 && r.mipCount !== p || r?.orientation !== void 0 && r.orientation !== M || r?.transferFunction !== void 0 && r.transferFunction !== "linear" || r?.alphaMode !== void 0 && !["straight", "opaque"].includes(r.alphaMode) || u(12) === 147 && r?.alphaMode !== "opaque")
    throw new Error("KTX2 header does not match texture sampling metadata");
  const R = Math.max(S, u(48) + u(52), u(56) + u(60)), L = [];
  for (let _ = 0; _ < p; _++) {
    const C = 80 + _ * 24, E = h(C), A = h(C + 8);
    if (E < R || A === 0 || f === 0 && E % d.bytes !== 0)
      throw new Error("Invalid KTX2 mip layout");
    if (c(E, A), L.some((O) => E < O.offset + O.length && O.offset < E + A))
      throw new Error("KTX2 mip payloads overlap");
    L.push({ offset: E, length: A });
  }
  let D = !1;
  const z = () => {
    D = !0;
  };
  s.canvas?.addEventListener("webglcontextlost", z);
  const V = sn(s);
  let B = null;
  try {
    if (B = s.createTexture(), !B) throw new Error("Unable to allocate a Cubism texture");
    s.bindTexture(s.TEXTURE_2D, B), tn(s, t, p);
    for (let _ = 0; _ < p; _++) {
      if (Pe(a), D || s.isContextLost()) throw new Error("Cubism texture context was lost");
      const C = Math.max(1, Math.floor(m / 2 ** _)), E = Math.max(1, Math.floor(g / 2 ** _)), A = Math.ceil(C / d.width) * Math.ceil(E / d.height) * d.bytes, O = 80 + _ * 24;
      if (h(O + 16) !== A) throw new Error("Invalid KTX2 decoded block size");
      const Y = c(h(O), h(O + 8)), k = f === 3 ? Kl(Y, A) : Y;
      if (k.byteLength !== A) throw new Error("Invalid KTX2 block payload size");
      if (s.compressedTexImage2D(s.TEXTURE_2D, _, d.internalFormat, C, E, 0, k), s.getError() !== s.NO_ERROR) throw new Error("Cubism compressed texture upload failed");
    }
    if (Pe(a), D || s.isContextLost()) throw new Error("Cubism texture context was lost");
    return { texture: B, flipY: M === "ru" };
  } catch (_) {
    throw B && !D && !s.isContextLost() && s.deleteTexture(B), _;
  } finally {
    s.canvas?.removeEventListener("webglcontextlost", z), D || V();
  }
}
async function Fr(s, e, t, i, r, a = [], n = e, o = {}) {
  const l = mt(r);
  let u = !1;
  const h = () => {
    u = !0, l.abort();
  };
  s.canvas?.addEventListener("webglcontextlost", h);
  const c = () => {
    if (u || s.isContextLost()) throw new Error("Cubism texture context was lost");
    Pe(r), Pe(l.signal);
  };
  try {
    c();
    const d = { astc6x6: 0, bc7: 1, etc2: 2, basis: 3 }, m = Number(o.optionalTimeoutMilliseconds ?? 5e3), g = performance.now() + (Number.isFinite(m) ? Math.max(0, m) : 5e3), p = [...a].sort(
      (M, v) => Number(Fi(M)) - Number(Fi(v)) || d[M.format] - d[v.format]
    );
    for (const M of p) {
      if (c(), !Hl(s, M, o) || M.texture && Li(n, M.texture) !== e) continue;
      const v = g - performance.now();
      if (v <= 0) break;
      const R = mt(l.signal), L = setTimeout(R.abort, v);
      try {
        const D = await jl(
          i,
          Li(n, M.source),
          R.signal,
          g
        );
        if (c(), await $l(D, M, R.signal), c(), performance.now() >= g) break;
        return Rr(s, D, t, M.format, M, l.signal);
      } catch {
        if (c(), R.signal.aborted) break;
      } finally {
        clearTimeout(L), R.abort();
      }
    }
    if (c(), /\.ktx2(?:[?#]|$)/iu.test(e)) {
      const M = await gt(i.loadArrayBuffer(e, l.signal), l.signal);
      return c(), Rr(s, M, t, void 0, void 0, l.signal);
    }
    const f = await gt(i.loadImage(e, l.signal), l.signal);
    c();
    const y = f, S = Number(s.getParameter(s.MAX_TEXTURE_SIZE));
    if ((y.naturalWidth ?? y.width ?? 0) > S || (y.naturalHeight ?? y.height ?? 0) > S)
      throw new Error("Cubism PNG exceeds this context's maximum texture size");
    const x = sn(s, [
      s.UNPACK_FLIP_Y_WEBGL,
      s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,
      s.UNPACK_ROW_LENGTH,
      s.UNPACK_SKIP_PIXELS,
      s.UNPACK_SKIP_ROWS
    ]);
    let b = null;
    try {
      if (b = s.createTexture(), !b) throw new Error("Unable to allocate a Cubism texture");
      if (s.bindTexture(s.TEXTURE_2D, b), s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL, 0), s.pixelStorei(s.UNPACK_ROW_LENGTH, 0), s.pixelStorei(s.UNPACK_SKIP_PIXELS, 0), s.pixelStorei(s.UNPACK_SKIP_ROWS, 0), s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0), tn(s, t), s.texImage2D(s.TEXTURE_2D, 0, s.RGBA8, s.RGBA, s.UNSIGNED_BYTE, f), c(), s.getError() !== s.NO_ERROR) throw new Error("Cubism PNG texture upload failed");
      return { texture: b, flipY: !1 };
    } catch (M) {
      throw b && !u && !s.isContextLost() && s.deleteTexture(b), M;
    } finally {
      u || x();
    }
  } finally {
    s.canvas?.removeEventListener("webglcontextlost", h), l.abort();
  }
}
function rn(s) {
  return Array.isArray(s) ? s.flatMap((e) => {
    if (!e || typeof e != "object") return [];
    const { textureIndex: t, source: i, format: r, container: a, texture: n } = e;
    if (!Number.isSafeInteger(t) || t < 0 || typeof i != "string" || !i.trim() || a !== "ktx2" || !["astc6x6", "bc7", "etc2", "basis"].includes(r))
      return [];
    for (const u of ["lossyReencoded", "requiresTranscoding"])
      if (e[u] !== void 0 && typeof e[u] != "boolean") return [];
    if (r === "basis" && e.requiresTranscoding === !1) return [];
    for (const u of ["width", "height", "mipCount"])
      if (e[u] !== void 0 && (!Number.isSafeInteger(e[u]) || e[u] <= 0)) return [];
    if (e.orientation !== void 0 && !["ru", "rd"].includes(e.orientation)) return [];
    if (e.transferFunction !== void 0 && e.transferFunction !== "linear") return [];
    if (e.alphaMode !== void 0 && !["straight", "opaque"].includes(e.alphaMode)) return [];
    const o = {}, l = o;
    for (const u of ["sha256", "sourcePayloadSha256", "sourceTextureSha256"])
      if (e[u] !== void 0) {
        if (typeof e[u] != "string" || !/^[a-f0-9]{64}$/iu.test(e[u])) return [];
        l[u] = e[u].toLowerCase();
      }
    for (const u of ["cacheKey", "server", "sourceId"])
      if (e[u] !== void 0) {
        if (typeof e[u] != "string" || !e[u].trim()) return [];
        l[u] = e[u];
      }
    if (e.byteLength !== void 0) {
      if (!Number.isSafeInteger(e.byteLength) || e.byteLength <= 0) return [];
      l.byteLength = e.byteLength;
    }
    if (e.producerTextureIndex !== void 0) {
      if (!Number.isSafeInteger(e.producerTextureIndex) || e.producerTextureIndex < 0) return [];
      l.producerTextureIndex = e.producerTextureIndex;
    }
    if (e.sourceIdentity !== void 0) {
      const u = e.sourceIdentity;
      if (!u || typeof u != "object" || Array.isArray(u)) return [];
      for (const h of ["sourcePath", "serializedFile", "objectId", "type", "path"])
        if (typeof u[h] != "string" || !u[h].trim()) return [];
      for (const h of ["bundleSha256", "sha256"])
        if (typeof u[h] != "string" || !/^[a-f0-9]{64}$/iu.test(u[h])) return [];
      if (!Number.isSafeInteger(u.bytes) || u.bytes <= 0) return [];
      l.sourceIdentity = {
        sourcePath: u.sourcePath,
        serializedFile: u.serializedFile,
        objectId: u.objectId,
        type: u.type,
        path: u.path,
        bundleSha256: u.bundleSha256.toLowerCase(),
        sha256: u.sha256.toLowerCase(),
        bytes: u.bytes
      };
    }
    return [
      {
        textureIndex: t,
        source: i.trim(),
        format: r,
        container: a,
        ...o,
        ...typeof n == "string" && n.trim() ? { texture: n.trim() } : {},
        ...e.lossyReencoded !== void 0 ? { lossyReencoded: e.lossyReencoded } : {},
        ...r === "basis" ? { requiresTranscoding: !0 } : e.requiresTranscoding !== void 0 ? { requiresTranscoding: e.requiresTranscoding } : {},
        ...e.width !== void 0 ? { width: e.width } : {},
        ...e.height !== void 0 ? { height: e.height } : {},
        ...e.mipCount !== void 0 ? { mipCount: e.mipCount } : {},
        ...e.orientation !== void 0 ? { orientation: e.orientation } : {},
        ...e.transferFunction !== void 0 ? { transferFunction: e.transferFunction } : {},
        ...e.alphaMode !== void 0 ? { alphaMode: e.alphaMode } : {}
      }
    ];
  }) : [];
}
const Jl = 3;
function Te(s, e) {
  return new URL(e, new URL(s, globalThis.location?.href || "http://localhost/")).toString();
}
function Vr(s) {
  return (s.split("/").pop() || s).replace(/\.(?:motion3|exp3)\.json$/i, "");
}
function Zl(s) {
  const e = s.createTexture();
  if (!e) throw new Error("Unable to allocate the Cubism multiply fallback texture");
  const t = s.getParameter(s.TEXTURE_BINDING_2D);
  try {
    return s.bindTexture(s.TEXTURE_2D, e), s.texParameteri(s.TEXTURE_2D, s.TEXTURE_MAG_FILTER, s.LINEAR), s.texParameteri(s.TEXTURE_2D, s.TEXTURE_MIN_FILTER, s.LINEAR), s.texParameteri(s.TEXTURE_2D, s.TEXTURE_WRAP_S, s.CLAMP_TO_EDGE), s.texParameteri(s.TEXTURE_2D, s.TEXTURE_WRAP_T, s.CLAMP_TO_EDGE), s.texImage2D(s.TEXTURE_2D, 0, s.RGBA8, 1, 1, 0, s.RGBA, s.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])), e;
  } finally {
    s.isContextLost() || s.bindTexture(s.TEXTURE_2D, t);
  }
}
const Ql = Object.freeze([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
class yt extends si {
  format = "cubism3";
  modelUrl;
  textures = [];
  motions = /* @__PURE__ */ new Map();
  expressions = /* @__PURE__ */ new Map();
  motionFadeInTimes = /* @__PURE__ */ new Map();
  expressionFadeInTimes = /* @__PURE__ */ new Map();
  // Lazy motion/expression loading: model3.json's full catalog is indexed once,
  // and each motion/expression is fetched + registered on first play instead of
  // all at character placement. The rolling preload warms the URLs that will play
  // soon, so lazy loads are usually browser-cache hits.
  motionIndex = null;
  expressionIndex = null;
  loadingMotions = /* @__PURE__ */ new Map();
  loadingExpressions = /* @__PURE__ */ new Map();
  motionRetries = new Kt();
  expressionRetries = new Kt();
  motionRequestSequence = 0;
  expressionRequestSequence = 0;
  requestedMotion = null;
  activeMotionName = "";
  requestedExpression = null;
  pausedMotionRequest = new xi();
  pausedExpressionRequest = new xi();
  pixelsPerUnitValue = 1;
  framingAnchorCache;
  gl;
  resourceAbort;
  resourceSignal;
  resourceLoader;
  releaseResourceLoader;
  eyeBlinkIds = new w();
  lipSyncIds = new w();
  parameterIds = /* @__PURE__ */ new Map();
  mvp = new ee();
  unityObjectToWorld = new Fe();
  angleXId;
  angleYId;
  angleZId;
  bodyAngleXId;
  bodyAngleXAddId;
  eyeBallXId;
  eyeBallYId;
  mouthOpenYId;
  mouthFormId;
  standardBreathId;
  physicsEnabled;
  breathEnabled;
  defaultMotionName;
  setting;
  elapsedSeconds = 0;
  paused = !1;
  motionClockFrozen = !1;
  animationTimeFrozen = !1;
  frozenParameters = null;
  frozenParts = null;
  authoredParameterIndices = /* @__PURE__ */ new Map();
  authoredPartIndices = /* @__PURE__ */ new Map();
  partOpacityOverrides = /* @__PURE__ */ new Map();
  defaultMotionRestartSuppressed = !1;
  motionSpeed = 1;
  eyeBlinkBaseValues = [];
  eyeBlinkEnabled = !0;
  eyeBlinkOpening = 1;
  eyeBlinkStopped = !1;
  eyeBlinkBeforeStopEnabled = !0;
  eyeBlinkStopStartOpening = 1;
  eyeBlinkStopElapsed = 0;
  eyeBlinkStopDuration = 0;
  eyeBlinkNeutralizeTargets = [];
  defaultEyeFadeCurves = /* @__PURE__ */ new WeakMap();
  parameterLoopName = null;
  parameterLoop = new yl();
  parameterLoopRequestSequence = 0;
  activeParameterLoopSequence = 0;
  requestedParameterLoop = null;
  pausedParameterLoopRequest = new xi();
  multiplyFallbackTexture = null;
  ownedMultiplyTexture = null;
  motionSync = null;
  resourceGeneration = 0;
  released = !1;
  gpuContextInvalidated = !1;
  handleContextLost = () => {
    this.gpuContextInvalidated = !0, this.resourceAbort.abort();
  };
  updateSerialValue = 0;
  drawSerialValue = 0;
  get isOperational() {
    return !this.released && this.isInitialized() && !this.gpuContextInvalidated && !this.gl.isContextLost();
  }
  get updateSerial() {
    return this.updateSerialValue;
  }
  get drawSerial() {
    return this.drawSerialValue;
  }
  constructor(e) {
    super(), this.gl = e.gl, this.gl.canvas?.addEventListener("webglcontextlost", this.handleContextLost), this.resourceAbort = mt(e.signal), this.resourceSignal = this.resourceAbort.signal, this.resourceLoader = e.resourceLoader ?? Ya, this.releaseResourceLoader = this.resourceLoader.retain?.(), this.modelUrl = e.modelUrl, this.defaultMotionName = String(e.defaultMotionName || ""), this.physicsEnabled = e.physics !== !1, this.breathEnabled = e.breath === !0;
    const t = F.getIdManager();
    this.angleXId = t.getId(P.ParamAngleX), this.angleYId = t.getId(P.ParamAngleY), this.angleZId = t.getId(P.ParamAngleZ), this.bodyAngleXId = t.getId(P.ParamBodyAngleX), this.bodyAngleXAddId = t.getId("ParamBodyAngleXAdd"), this.eyeBallXId = t.getId(P.ParamEyeBallX), this.eyeBallYId = t.getId(P.ParamEyeBallY), this.mouthOpenYId = t.getId(P.ParamMouthOpenY), this.mouthFormId = t.getId(P.ParamMouthForm), this.standardBreathId = t.getId(P.ParamBreath);
  }
  static async create(e) {
    if (await Yi(e.signal), e.signal?.aborted) {
      const i = new Error(`Cubism model loading was aborted: ${e.modelUrl}`);
      throw i.name = "AbortError", i;
    }
    const t = new yt(e);
    try {
      return await t.initialize(e), t;
    } catch (i) {
      try {
        t.release();
      } catch {
      }
      throw i;
    }
  }
  async initialize(e) {
    const t = await this.resourceLoader.loadArrayBuffer(this.modelUrl, this.resourceSignal);
    this.setting = new sa(t, t.byteLength);
    const i = JSON.parse(new TextDecoder().decode(t)), r = rn(
      e.textureVariants ?? i.TextureVariants ?? i.FileReferences?.TextureVariants
    ), a = Te(this.modelUrl, this.setting.getModelFileName());
    if (this.loadModel(await this.resourceLoader.loadArrayBuffer(a, this.resourceSignal), !1), !this._model) throw new Error(`Cubism model could not be created from ${a}`);
    for (let d = 0; d < this._model.getParameterCount(); d += 1) {
      const m = this._model.getParameterId(d);
      this.authoredParameterIndices.set(m, d), this.parameterIds.set(m.getString().s, m);
    }
    for (let d = 0; d < this._model.getPartCount(); d += 1)
      this.authoredPartIndices.set(this._model.getPartId(d).getString().s, d);
    this.pixelsPerUnitValue = Math.max(1e-3, Number(this._model.getPixelsPerUnit()) || 1);
    const n = al(e.motionSync);
    n && (this.motionSync = new fl(n));
    for (let d = 0; d < this.setting.getEyeBlinkParameterCount(); d += 1)
      this.eyeBlinkIds.pushBack(this.setting.getEyeBlinkParameterId(d));
    const o = /* @__PURE__ */ new Set();
    for (let d = 0; d < this.eyeBlinkIds.getSize(); d += 1) o.add(this.eyeBlinkIds.at(d));
    o.add(F.getIdManager().getId("ParamEyeLOpen")), o.add(F.getIdManager().getId("ParamEyeROpen"));
    for (const d of o) {
      const m = this.realParameterIndex(d);
      m != null && this.eyeBlinkNeutralizeTargets.push({ id: d, index: m, defaultValue: this._model.getParameterDefaultValue(m) });
    }
    for (let d = 0; d < this.setting.getLipSyncParameterCount(); d += 1)
      this.lipSyncIds.pushBack(this.setting.getLipSyncParameterId(d));
    this.eyeBlinkIds.getSize() > 0 && (this._eyeBlink = Ye.create(this.setting), this._eyeBlink.setBlinkingIntervalRange(0.5, 4.5), this._eyeBlink.setBlinkingSetting(0.1, 0.05, 0.15)), this.configureBreath(), await Promise.all([this.loadOptionalDynamics(), this.motionSync?.prepare()]), this.createRenderer(1);
    const l = this.getRenderer();
    l.startUp(this.gl), l.setIsPremultipliedAlpha(!0), l.useHighPrecisionMask(!1), l.setClippingMaskBufferSize(Math.max(256, Math.min(2048, e.maskBufferSize ?? 1024))), l.setAnisotropy(Math.max(1, e.anisotropy ?? 1)), this.multiplyFallbackTexture = Zl(this.gl), l.setUnityAdvLightingState(e.lighting ?? qt), l.setUnityAdvMultiplyTexture(this.multiplyFallbackTexture, Ii);
    const u = this.resourceGeneration, h = e.anisotropy ?? 1, c = [];
    for (let d = 0; d < this.setting.getTextureCount(); d += 1) {
      const m = this.setting.getTextureFileName(d);
      if (!m) continue;
      const g = Te(this.modelUrl, m);
      c.push(
        Fr(
          this.gl,
          g,
          h,
          this.resourceLoader,
          this.resourceSignal,
          r.filter(
            (p) => p.texture ? Li(this.modelUrl, p.texture) === g : p.textureIndex === d
          ),
          this.modelUrl,
          { allowLossyReencoded: e.allowLossyTextureVariants === !0 }
        ).then(({ texture: p, flipY: f }) => {
          if (this.released || u !== this.resourceGeneration) {
            this.deleteGpuTexture(p);
            return;
          }
          this.textures.push(p), l.bindTexture(d, p, f);
        })
      );
    }
    await Promise.all(c), this._model.saveParameters(), this.setInitialized(!0), this.setUpdating(!1);
  }
  configureBreath() {
    if (!this.breathEnabled) return;
    this._breath = pt.create();
    const e = new w();
    e.pushBack(new Rt(this.angleXId, 0, 15, 6.5345, 0.5)), e.pushBack(new Rt(this.bodyAngleXId, 0, 4, 15.5345, 0.5)), e.pushBack(
      new Rt(
        F.getIdManager().getId(P.ParamBreath),
        0.5,
        0.5,
        3.2345,
        1
      )
    ), this._breath.setParameters(e);
  }
  async loadOptionalDynamics() {
    const e = this.resourceGeneration, t = () => !this.released && e === this.resourceGeneration, i = this.setting.getPhysicsFileName(), r = this.setting.getPoseFileName(), a = this.setting.getUserDataFile();
    await Promise.all([
      i && this.physicsEnabled ? this.resourceLoader.loadArrayBuffer(Te(this.modelUrl, i), this.resourceSignal).then((n) => {
        t() && this.loadPhysics(n, n.byteLength);
      }) : Promise.resolve(),
      r ? this.resourceLoader.loadArrayBuffer(Te(this.modelUrl, r), this.resourceSignal).then((n) => {
        t() && this.loadPose(n, n.byteLength);
      }) : Promise.resolve(),
      a ? this.resourceLoader.loadArrayBuffer(Te(this.modelUrl, a), this.resourceSignal).then((n) => {
        t() && this.loadUserData(n, n.byteLength);
      }) : Promise.resolve()
    ]);
  }
  /** Build (once) a motion-name -> catalog location index from model3.json. */
  buildMotionIndex() {
    if (this.motionIndex) return this.motionIndex;
    const e = /* @__PURE__ */ new Map();
    for (let t = 0; t < this.setting.getMotionGroupCount(); t += 1) {
      const i = this.setting.getMotionGroupName(t);
      for (let r = 0; r < this.setting.getMotionCount(i); r += 1) {
        const a = this.setting.getMotionFileName(i, r);
        a && e.set(Vr(a), { group: i, index: r, file: a });
      }
    }
    return this.motionIndex = e, e;
  }
  /** Build (once) an expression-name -> catalog location index from model3.json. */
  buildExpressionIndex() {
    if (this.expressionIndex) return this.expressionIndex;
    const e = /* @__PURE__ */ new Map();
    for (let t = 0; t < this.setting.getExpressionCount(); t += 1) {
      const i = this.setting.getExpressionName(t), r = this.setting.getExpressionFileName(t);
      i && r && e.set(i, { index: t, file: r });
    }
    return this.expressionIndex = e, e;
  }
  /**
   * Lazily fetch + register a motion on first play, then start it. Cached in
   * `this.motions` so replays are instant. Deduped so concurrent plays load once.
   * Any failure (unknown name, fetch error, model released mid-load) is silent:
   * the character holds its current pose rather than breaking the scene.
   */
  ensureMotion(e) {
    if (this.released) return Promise.resolve(null);
    const t = this.motions.get(e);
    if (t) return Promise.resolve(t);
    const i = this.loadingMotions.get(e);
    if (i) return i;
    const r = this.buildMotionIndex().get(e);
    if (!r || !this.motionRetries.isDue(e)) return Promise.resolve(null);
    const a = this.resourceGeneration, n = (async () => {
      try {
        const o = await this.resourceLoader.loadArrayBuffer(
          Te(this.modelUrl, r.file),
          this.resourceSignal
        );
        if (this.released || a !== this.resourceGeneration) return null;
        const l = this.loadMotion(
          o,
          o.byteLength,
          Vr(r.file),
          void 0,
          void 0,
          this.setting,
          r.group,
          r.index
        );
        if (!l) throw new Error(`Cubism motion ${e} could not be decoded`);
        if (l.setEffectIds(this.eyeBlinkIds, this.lipSyncIds), this.motionFadeInTimes.set(e, l.getFadeInTime()), this.motions.set(e, l), this.motionRetries.succeed(e), this.released || a !== this.resourceGeneration) return null;
        const u = this.requestedMotion;
        u?.name === e && this.startMotionRequestWithRecovery(u);
        const h = this.requestedParameterLoop;
        return h?.name === e && this.startParameterLoopRequest(h), l;
      } catch (o) {
        return this.recordResourceFailure("motion", e, o), null;
      } finally {
        this.loadingMotions.delete(e);
      }
    })();
    return this.loadingMotions.set(e, n), n;
  }
  /** Lazily fetch + register an expression on first play, then start it. See ensureMotion. */
  ensureExpression(e) {
    if (this.released) return Promise.resolve(null);
    const t = this.expressions.get(e);
    if (t) return Promise.resolve(t);
    const i = this.loadingExpressions.get(e);
    if (i) return i;
    const r = this.buildExpressionIndex().get(e);
    if (!r || !this.expressionRetries.isDue(e)) return Promise.resolve(null);
    const a = this.resourceGeneration, n = (async () => {
      try {
        const o = await this.resourceLoader.loadArrayBuffer(
          Te(this.modelUrl, r.file),
          this.resourceSignal
        );
        if (this.released || a !== this.resourceGeneration) return null;
        const l = this.loadExpression(o, o.byteLength, e);
        if (!l) throw new Error(`Cubism expression ${e} could not be decoded`);
        if (this.expressionFadeInTimes.set(e, l.getFadeInTime()), this.expressions.set(e, l), this.expressionRetries.succeed(e), this.released || a !== this.resourceGeneration) return null;
        const u = this.requestedExpression;
        return u?.name === e && this.startExpressionRequestWithRecovery(u), l;
      } catch (o) {
        return this.recordResourceFailure("expression", e, o), null;
      } finally {
        this.loadingExpressions.delete(e);
      }
    })();
    return this.loadingExpressions.set(e, n), n;
  }
  setPaused(e) {
    const t = !!e, i = this.paused && !t;
    if (this.paused = t, !t && this.isInitialized() && this.resetExpressionParametersToDefault(), !i) return;
    const r = this.pausedMotionRequest.take();
    r && this.requestedMotion?.sequence === r.sequence && (this.motions.has(r.name) ? this.startMotionRequestWithRecovery(r) : this.ensureMotion(r.name));
    const a = this.pausedExpressionRequest.take();
    a && this.requestedExpression?.sequence === a.sequence && (this.expressions.has(a.name) ? this.startExpressionRequestWithRecovery(a) : this.ensureExpression(a.name));
    const n = this.pausedParameterLoopRequest.take();
    n && this.requestedParameterLoop?.sequence === n.sequence && this.startParameterLoopRequest(n);
  }
  /** Show/Hide discard deferred requests while Resume consumes them. */
  clearPausedRequests() {
    const e = this.pausedMotionRequest.take();
    e && this.requestedMotion?.sequence === e.sequence && (this.requestedMotion = null, this.motionRequestSequence++);
    const t = this.pausedExpressionRequest.take();
    t && this.requestedExpression?.sequence === t.sequence && (this.requestedExpression = null, this.expressionRequestSequence++);
    const i = this.pausedParameterLoopRequest.take();
    i && this.requestedParameterLoop?.sequence === i.sequence && (this.requestedParameterLoop = null, this.parameterLoopRequestSequence++);
    const r = this.parameterLoop.capture();
    this.parameterLoopName = r && !r.stopping ? r.name : null;
  }
  /**
   * Reset loaded expression parameters on the saved motion baseline, then
   * refresh Core. Restoring the baseline first keeps repeated Resume calls
   * from accumulating late additive inputs in subsequent rendered frames.
   */
  resetExpressionParametersToDefault() {
    if (!this.isInitialized()) return;
    const e = /* @__PURE__ */ new Set();
    for (const t of this.expressions.values()) {
      const i = t.getExpressionParameters();
      for (let r = 0; r < i.getSize(); r += 1) {
        const a = this.realParameterIndex(i.at(r).parameterId);
        a != null && e.add(a);
      }
    }
    Ll(this._model, e);
  }
  setEyeBlinkEnabled(e) {
    this.eyeBlinkEnabled = e;
  }
  /**
   * Freeze authored motion/expression clocks and procedural animation without
   * touching the pause-time request slots. The standalone viewer combines this
   * with setAnimationTimeFrozen() when it needs a complete temporal snapshot.
   */
  setMotionClockFrozen(e) {
    this.motionClockFrozen = !!e;
  }
  /** Freeze every time-based effect for the standalone viewer's pose mode. */
  setAnimationTimeFrozen(e, t) {
    const i = !!e;
    if (!(this.animationTimeFrozen === i && !t) && (this.animationTimeFrozen = i, this.frozenParameters = i && this.isInitialized() ? Float32Array.from(this.parameterValues(), (r) => r.value) : null, this.frozenParts = i && this.isInitialized() ? Float32Array.from(this.partValues(), (r) => r.opacity) : null, i && t && this.frozenParameters && this.frozenParts)) {
      for (const r of t.parameters) {
        const a = this.parameterIds.get(r.id), n = a ? this.realParameterIndex(a) : null;
        n != null && Number.isFinite(r.value) && (this.frozenParameters[n] = r.value);
      }
      for (const r of t.parts) {
        const a = this.authoredPartIndices.get(r.id);
        a != null && Number.isFinite(r.opacity) && (this.frozenParts[a] = Math.max(0, Math.min(1, r.opacity)));
      }
    }
  }
  /** Suppress only the controller's automatic default-idle restart. */
  setDefaultMotionRestartSuppressed(e) {
    this.defaultMotionRestartSuppressed = !!e;
  }
  /** Live2DCharacter.SetMotionSpeed: motion and auto-blink, not expression. */
  setMotionSpeed(e) {
    this.motionSpeed = Math.max(1e-3, Number(e) || 1);
  }
  get isMotionPlaying() {
    return !this._motionManager.isFinished();
  }
  /** True while the requested motion is still loading or playing. */
  get isMotionBusy() {
    return this.requestedMotion ? this.loadingMotions.has(this.requestedMotion.name) ? !0 : !this._motionManager.isFinished() : !1;
  }
  hasMotion(e) {
    return !!e && (this.motions.has(e) || this.buildMotionIndex().has(e));
  }
  stopMotions() {
    this.requestedMotion && this.motionRetries.succeed(this.requestedMotion.name), this.requestedMotion = null, this.activeMotionName = "", this.pausedMotionRequest.clear(), this.motionRequestSequence += 1, this._motionManager.stopAllMotions();
  }
  parameterValues() {
    const e = [];
    for (let t = 0; t < this._model.getParameterCount(); t += 1)
      e.push({
        index: t,
        id: this._model.getParameterId(t).getString().s,
        value: this._model.getParameterValueByIndex(t),
        minimum: this._model.getParameterMinimumValue(t),
        maximum: this._model.getParameterMaximumValue(t),
        defaultValue: this._model.getParameterDefaultValue(t)
      });
    return e;
  }
  viewerChannelMetadata() {
    const e = [], t = /* @__PURE__ */ new Set();
    for (let r = 0; r < this.eyeBlinkIds.getSize(); r += 1) {
      const a = this.realParameterIndex(this.eyeBlinkIds.at(r));
      if (a == null) continue;
      const n = this._model.getParameterId(a).getString().s;
      t.has(n) || (t.add(n), e.push(n));
    }
    const i = this.realParameterIndex(this.standardBreathId);
    return {
      eyeBlinkParameterIds: e,
      standardBreathParameterId: i == null ? null : this._model.getParameterId(i).getString().s
    };
  }
  partValues() {
    const e = [];
    for (let t = 0; t < this._model.getPartCount(); t += 1)
      e.push({
        index: t,
        id: this._model.getPartId(t).getString().s,
        opacity: this._model.getPartOpacityByIndex(t)
      });
    return e;
  }
  setPartOpacity(e, t) {
    if (this.released || !Number.isFinite(t)) return;
    const i = this.authoredPartIndices.get(e);
    if (i == null) return;
    const r = Math.max(0, Math.min(1, t));
    this.partOpacityOverrides.set(i, r), this._model.setPartOpacityByIndex(i, r), this.frozenParts && (this.frozenParts[i] = r);
  }
  drawableBounds(e = !0) {
    let t = 1 / 0, i = 1 / 0, r = -1 / 0, a = -1 / 0, n = 0;
    for (let u = 0; u < this._model.getDrawableCount(); u += 1) {
      if (e && (!this._model.getDrawableDynamicFlagIsVisible(u) || this._model.getDrawableOpacity(u) <= 1e-3))
        continue;
      const h = this._model.getDrawableVertices(u);
      for (let c = 0; c + 1 < h.length; c += 2) {
        const d = h[c], m = h[c + 1];
        !Number.isFinite(d) || !Number.isFinite(m) || (t = Math.min(t, d), i = Math.min(i, m), r = Math.max(r, d), a = Math.max(a, m), n += 1);
      }
    }
    const o = r - t, l = a - i;
    return n === 0 || o <= 0 || l <= 0 ? null : { x: t, y: i, width: o, height: l };
  }
  canvasBounds() {
    const e = Math.max(1e-3, this._model.getCanvasWidth()), t = Math.max(1e-3, this._model.getCanvasHeight());
    return { x: -e * 0.5, y: -t * 0.5, width: e, height: t };
  }
  framingAnchors() {
    if (this.framingAnchorCache) return this.framingAnchorCache;
    const e = this._model.getModel(), t = (a) => {
      const n = new Set(e.parts.ids.flatMap((c, d) => a.test(c) ? [d] : []));
      let o = 1 / 0, l = -1 / 0, u = 1 / 0, h = -1 / 0;
      for (let c = 0; c < e.drawables.count; c++) {
        let d = e.drawables.parentPartIndices[c];
        for (; d >= 0 && !n.has(d); ) d = e.parts.parentIndices?.[d] ?? -1;
        if (d < 0 || e.drawables.opacities[c] <= 1e-3) continue;
        const m = e.drawables.vertexPositions[c];
        for (let g = 0; g < m.length; g += 2)
          o = Math.min(o, m[g]), l = Math.max(l, m[g]), u = Math.min(u, m[g + 1]), h = Math.max(h, m[g + 1]);
      }
      return Number.isFinite(o) ? { x: (o + l) / 2, y: (u + h) / 2 } : void 0;
    }, i = t(/^(?:part)?eye_?l\d*$/iu), r = t(/^(?:part)?eye_?r\d*$/iu);
    return this.framingAnchorCache = {
      ...i && r ? {
        eyeSpan: Math.abs(i.x - r.x),
        head: { x: (i.x + r.x) / 2, y: (i.y + r.y) / 2 }
      } : { head: t(/^(?:part)?face\d*$/iu) ?? t(/^(?:part)?head\d*$/iu) },
      stomach: t(/^(?:part)?(?:body1|body|torso|bust)$/iu)
    }, this.framingAnchorCache;
  }
  get pixelsPerUnit() {
    return this.pixelsPerUnitValue;
  }
  get motionSyncStatus() {
    return this.motionSync?.status ?? "unconfigured";
  }
  resetMotionSync() {
    this.motionSync?.reset();
  }
  playMotion(e, t) {
    return this.requestMotion(e, t);
  }
  playParameterLoopMotion(e, t) {
    if (!this.hasMotion(e)) return !1;
    this.parameterLoopName = e;
    const i = {
      name: e,
      fadeInSeconds: t,
      sequence: ++this.parameterLoopRequestSequence
    };
    return this.requestedParameterLoop = i, this.startParameterLoopRequest(i);
  }
  /** Stop retires only the independent parameter channel. */
  stopParameterLoopMotion(e) {
    this.parameterLoopName = null;
    const t = {
      name: "",
      fadeInSeconds: e,
      sequence: ++this.parameterLoopRequestSequence
    };
    this.requestedParameterLoop = t, this.startParameterLoopRequest(t);
  }
  startParameterLoopRequest(e) {
    if (this.released || this.requestedParameterLoop?.sequence !== e.sequence) return !1;
    if (this.paused)
      return this.pausedParameterLoopRequest.retain(e), e.name && !this.motions.has(e.name) && this.ensureMotion(e.name), !1;
    if (this.activeParameterLoopSequence === e.sequence) return !0;
    if (!e.name)
      return this.parameterLoop.stop(this._model, e.fadeInSeconds), this.activeParameterLoopSequence = e.sequence, !0;
    const t = this.motions.get(e.name);
    return t ? this.parameterLoop.play(this._model, e.name, t, e.fadeInSeconds) ? (this.activeParameterLoopSequence = e.sequence, !0) : !1 : (this.ensureMotion(e.name), !1);
  }
  createSnapshot() {
    const e = this.pausedParameterLoopRequest.peek(), t = this.requestedParameterLoop;
    return {
      kind: "cubism3-parameter-loop-v1",
      loop: this.parameterLoop.capture(),
      pending: e ? { name: e.name, fadeInSeconds: e.fadeInSeconds } : null,
      request: !e && t && t.sequence !== this.activeParameterLoopSequence ? { name: t.name, fadeInSeconds: t.fadeInSeconds } : null
    };
  }
  async restoreSnapshot(e) {
    const t = e;
    if (t?.kind !== "cubism3-parameter-loop-v1") throw new TypeError("cubism_parameter_loop_snapshot");
    this.requestedParameterLoop = null, this.pausedParameterLoopRequest.clear();
    const i = ++this.parameterLoopRequestSequence;
    if (t.loop) {
      for (const a of ["phase", "weight", "fadeStart", "fadeTarget", "fadeElapsed", "fadeDuration"])
        if (!Number.isFinite(t.loop[a])) throw new TypeError("cubism_parameter_loop_snapshot_clock");
      const r = await this.ensureMotion(t.loop.name);
      if (this.released || i !== this.parameterLoopRequestSequence) return;
      if (!r) throw new Error(`cubism_parameter_loop_resource:${t.loop.name}`);
      this.parameterLoop.restore(this._model, r, t.loop), this.parameterLoopName = t.loop.stopping ? null : t.loop.name;
    } else
      this.parameterLoop.stopImmediately(this._model), this.parameterLoopName = null;
    t.pending ? (this.requestedParameterLoop = { ...t.pending, sequence: i }, this.pausedParameterLoopRequest.retain(this.requestedParameterLoop)) : t.request && (this.requestedParameterLoop = { ...t.request, sequence: i }, this.startParameterLoopRequest(this.requestedParameterLoop)), this._model.update(), this.updateSerialValue++;
  }
  restoreParameterLoopTimeline(e) {
    const t = ++this.parameterLoopRequestSequence;
    this.requestedParameterLoop = null, this.pausedParameterLoopRequest.clear();
    const i = new Set(
      e.events.flatMap((r) => r.kind === "loop" && r.name ? [r.name] : [])
    );
    if ([...i].every((r) => this.motions.has(r))) {
      this.projectParameterLoopTimeline(e, t);
      return;
    }
    return Promise.all([...i].map((r) => this.ensureMotion(r))).then(
      () => this.projectParameterLoopTimeline(e, t)
    );
  }
  projectParameterLoopTimeline(e, t) {
    if (this.released || t !== this.parameterLoopRequestSequence) return;
    const i = new Float32Array(this._model.getParameterCount());
    for (let h = 0; h < i.length; h++) i[h] = this._model.getParameterValueByIndex(h);
    this.parameterLoop.stopImmediately(this._model);
    let r = e.events[0]?.atSeconds ?? e.atSeconds, a = !1, n = 1, o = null;
    const l = (h) => {
      if (!h.name) this.parameterLoop.stop(this._model, h.fadeSeconds);
      else {
        const c = this.motions.get(h.name);
        if (!c) throw new Error(`cubism_parameter_loop_resource:${h.name}`);
        this.parameterLoop.play(this._model, h.name, c, h.fadeSeconds);
      }
    };
    for (const h of e.events)
      a || this.parameterLoop.advance(this._model, Math.max(0, h.atSeconds - r) * n), r = h.atSeconds, h.kind === "loop" ? a ? o = h : l(h) : h.kind === "pause" ? (a = h.paused, !a && o && (l(o), o = null)) : h.kind === "speed" ? n = h.rate : (a = !1, o = null);
    a || this.parameterLoop.advance(this._model, Math.max(0, e.atSeconds - r) * n);
    const u = this.parameterLoop.capture();
    this.parameterLoopName = u && !u.stopping ? u.name : null, o && (this.requestedParameterLoop = { name: o.name, fadeInSeconds: o.fadeSeconds, sequence: t }, this.pausedParameterLoopRequest.retain(this.requestedParameterLoop));
    for (let h = 0; h < i.length; h++) this._model.setParameterValueByIndex(h, i[h]);
    this.parameterLoop.apply(this._model), this._model.update(), this.updateSerialValue++;
  }
  /** AdvCharacterController.SetEyeBlinkStopped(stopped, transition = 0.2 s). */
  setEyeBlinkStopped(e, t = 0) {
    if (!e) {
      if (!this.eyeBlinkStopped) return;
      this.eyeBlinkStopped = !1, this.eyeBlinkEnabled = this.eyeBlinkBeforeStopEnabled, this.eyeBlinkStopElapsed = this.eyeBlinkStopDuration = 0;
      return;
    }
    const i = Math.max(0, Number.isFinite(t) ? t : 0);
    if (this.eyeBlinkStopped) {
      i === 0 && (this.eyeBlinkStopElapsed = this.eyeBlinkStopDuration = 0);
      return;
    }
    this.eyeBlinkBeforeStopEnabled = this.eyeBlinkEnabled, this.eyeBlinkEnabled = !1, this.eyeBlinkStopped = !0, this.eyeBlinkStopStartOpening = this.eyeBlinkOpening, this.eyeBlinkStopElapsed = 0, this.eyeBlinkStopDuration = i;
  }
  /** Restore an authored motion at an absolute clip-local transport phase. */
  playMotionAt(e, t, i, r = {}) {
    return this.requestMotion(e, i, t, r);
  }
  requestMotion(e, t, i, r) {
    if (!e || !this.motions.has(e) && !this.buildMotionIndex().has(e)) return !1;
    this.requestedMotion?.name && this.requestedMotion.name !== e && this.motionRetries.succeed(this.requestedMotion.name);
    const a = {
      sequence: ++this.motionRequestSequence,
      name: e,
      fadeInSeconds: t,
      positionSeconds: i,
      positionOptions: r
    };
    return this.requestedMotion = a, this.paused ? (this.pausedMotionRequest.retain(a), this.motions.has(e) || this.ensureMotion(e), !1) : this.motions.get(e) ? this.startMotionRequestWithRecovery(a) : (this.ensureMotion(e), !1);
  }
  playExpression(e, t) {
    if (!e || !this.expressions.has(e) && !this.buildExpressionIndex().has(e)) return !1;
    this.requestedExpression?.name && this.requestedExpression.name !== e && this.expressionRetries.succeed(this.requestedExpression.name);
    const i = {
      sequence: ++this.expressionRequestSequence,
      name: e,
      fadeInSeconds: t
    };
    return this.requestedExpression = i, this.paused ? (this.pausedExpressionRequest.retain(i), this.expressions.has(e) || this.ensureExpression(e), !1) : this.expressions.get(e) ? this.startExpressionRequestWithRecovery(i) : (this.ensureExpression(e), !1);
  }
  isCurrentExpression(e) {
    return !!(e && this.requestedExpression?.name === e);
  }
  /** Refresh the controller field used by a duplicate expression request. */
  refreshCurrentExpressionFadeIn(e, t) {
    !e || this.requestedExpression?.name !== e || (this.requestedExpression = { ...this.requestedExpression, fadeInSeconds: t });
  }
  /** Parse a lazy motion before a character becomes render-visible. */
  async prepareMotion(e) {
    return e ? !!await this.ensureMotion(e) : !1;
  }
  /** Parse a lazy expression before a character becomes render-visible. */
  async prepareExpression(e) {
    return e ? !!await this.ensureExpression(e) : !1;
  }
  startMotionRequest(e) {
    if (this.released || this.requestedMotion?.sequence !== e.sequence) return !1;
    if (this.paused)
      return this.pausedMotionRequest.retain(e), !1;
    const t = this.motions.get(e.name);
    if (!t) return !1;
    t.setFadeInTime(Tr(e.fadeInSeconds, this.motionFadeInTimes.get(e.name))), t.setLoop(!1), t.setLoopFadeIn(!0);
    const i = this._motionManager.startMotionPriority(t, !1, Jl);
    if (this.activeMotionName = e.name, e.positionSeconds != null) {
      const r = this._motionManager.getCubismMotionQueueEntry(i);
      if (!r) return !1;
      _l(
        r,
        t,
        this._motionManager._userTimeSeconds,
        e.positionSeconds,
        e.positionOptions
      );
    }
    return !0;
  }
  startMotionRequestWithRecovery(e) {
    try {
      const t = this.startMotionRequest(e);
      return t && this.motionRetries.succeed(e.name), t;
    } catch (t) {
      return this.recordResourceFailure("motion", e.name, t), !1;
    }
  }
  startExpressionRequest(e) {
    if (this.released || this.requestedExpression?.sequence !== e.sequence) return !1;
    if (this.paused)
      return this.pausedExpressionRequest.retain(e), !1;
    const t = this.expressions.get(e.name);
    return t ? (t.setFadeInTime(Tr(e.fadeInSeconds, this.expressionFadeInTimes.get(e.name))), this._expressionManager.startMotion(t, !1), !0) : !1;
  }
  startExpressionRequestWithRecovery(e) {
    try {
      const t = this.startExpressionRequest(e);
      return t && this.expressionRetries.succeed(e.name), t;
    } catch (t) {
      return this.recordResourceFailure("expression", e.name, t), !1;
    }
  }
  recordResourceFailure(e, t, i) {
    if (this.released || this.resourceSignal?.aborted) return;
    const a = (e === "motion" ? this.motionRetries : this.expressionRetries).fail(t);
    (a === 1 || (a & a - 1) === 0) && console.warn(`[AdvCubismModel] ${e} ${t} failed (attempt ${a}); retrying`, i);
  }
  /** Unscaled resource housekeeping, independent of authored pose evaluation. */
  pollResourceReadiness() {
    this.isInitialized() && this.retryRequestedResources();
  }
  retryRequestedResources() {
    if (this.motionRetries.empty && this.expressionRetries.empty) return;
    const e = $t(), t = this.requestedMotion;
    t && this.motionRetries.has(t.name) && this.motionRetries.isDue(t.name, e) && !this.loadingMotions.has(t.name) && (this.motions.has(t.name) ? this.startMotionRequestWithRecovery(t) : this.ensureMotion(t.name));
    const i = this.requestedExpression;
    i && this.expressionRetries.has(i.name) && this.expressionRetries.isDue(i.name, e) && !this.loadingExpressions.has(i.name) && (this.expressions.has(i.name) ? this.startExpressionRequestWithRecovery(i) : this.ensureExpression(i.name));
    const r = this.requestedParameterLoop;
    r?.name && this.motionRetries.has(r.name) && this.motionRetries.isDue(r.name, e) && !this.loadingMotions.has(r.name) && this.startParameterLoopRequest(r);
  }
  /**
   * Evaluate motion/expression time zero before a newly loaded character can
   * enter the render list. Unity exposes the same immediate lifecycle escape
   * hatch as Live2DCharacter.ForceUpdateNow. Passing the complete frame also
   * prevents default mouth/breath values from becoming visible.
   */
  primeInitialFrame(e) {
    this.update(0, e);
  }
  setParameter(e, t, i = 1) {
    if (this.released || !Number.isFinite(t) || !Number.isFinite(i)) return;
    const r = this.parameterIds.get(e), a = r ? this.realParameterIndex(r) : null;
    a != null && this._model.setParameterValueByIndex(a, t, i);
  }
  eyeBallPosition() {
    return {
      x: this._model.getParameterValueById(this.eyeBallXId),
      y: this._model.getParameterValueById(this.eyeBallYId)
    };
  }
  setEyeBallPosition(e, t) {
    this._model.setParameterValueById(this.eyeBallXId, e), this._model.setParameterValueById(this.eyeBallYId, t);
  }
  /** SmoothChangeToLook(duration <= 0) calls ForceUpdateNow immediately. */
  forceEyeBallPosition(e, t) {
    this.setEyeBallPosition(e, t), this._model.update();
  }
  parameterRange(e) {
    if (this.released) return null;
    const t = this.parameterIds.get(e), i = t ? this.realParameterIndex(t) : null;
    return i == null ? null : {
      minimum: this._model.getParameterMinimumValue(i),
      maximum: this._model.getParameterMaximumValue(i)
    };
  }
  realParameterIndex(e) {
    return this.authoredParameterIndices.get(e) ?? null;
  }
  applyMotionSync(e, t, i) {
    const r = this.motionSync;
    if (!r || r.status !== "ready") return;
    const a = r.updateReusable(this._model, e, t);
    if (a)
      for (const n in a.values) {
        if (!Object.hasOwn(a.values, n)) continue;
        const o = a.values[n];
        let l = this.parameterIds.get(n);
        l || (l = F.getIdManager().getId(n), this.parameterIds.set(n, l));
        const u = this.realParameterIndex(l);
        if (u == null) continue;
        const h = this._model.getParameterValueByIndex(u);
        this._model.setParameterValueByIndex(
          u,
          ol(
            h,
            o,
            r.neutralValue(n),
            this._model.getParameterMinimumValue(u),
            this._model.getParameterMaximumValue(u),
            i
          )
        );
      }
  }
  update(e, t) {
    if (!this.isOperational) return;
    if (this.retryRequestedResources(), this.animationTimeFrozen && this.frozenParameters) {
      for (let u = 0; u < this.frozenParameters.length; u += 1)
        this._model.setParameterValueByIndex(u, this.frozenParameters[u]);
      for (let u = 0; u < (this.frozenParts?.length ?? 0); u += 1)
        this._model.setPartOpacityByIndex(u, this.frozenParts[u]);
      for (const u in t.overrides)
        Object.hasOwn(t.overrides, u) && this.setParameter(u, t.overrides[u]);
      this._model.update(), this.updateSerialValue += 1;
      return;
    }
    if (this.paused) return;
    const i = Math.max(0, Math.min(0.1, Number(e) || 0)), r = this.animationTimeFrozen ? 0 : i;
    this.elapsedSeconds += r, this.eyeBlinkStopped && this.eyeBlinkStopElapsed < this.eyeBlinkStopDuration && (this.eyeBlinkStopElapsed += r * this.motionSpeed);
    const a = this.motionClockFrozen || this.animationTimeFrozen ? 0 : i * this.motionSpeed;
    this.parameterLoop.advance(this._model, a), this._model.loadParameters();
    const n = this._motionManager.updateMotion(this._model, a);
    this.neutralizeDefaultMotionEyeBlink(), this._model.saveParameters(), this._pose?.updateParameters(this._model, r), this._expressionManager.updateMotion(
      this._model,
      this.paused || this.motionClockFrozen || this.animationTimeFrozen ? 0 : i
    ), this.parameterLoop.apply(this._model);
    const o = !!this.defaultMotionName && this.activeMotionName === this.defaultMotionName;
    if (this.applyMultiplicativeEyeBlink(
      r,
      this.eyeBlinkEnabled && !this.motionClockFrozen && !this.animationTimeFrozen && (!this.defaultMotionName && !n || o)
    ), t.focusX != null || t.focusY != null) {
      const u = Math.max(-1, Math.min(1, Number(t.focusX) || 0)), h = Math.max(-1, Math.min(1, Number(t.focusY) || 0));
      this._model.addParameterValueById(this.eyeBallXId, u), this._model.addParameterValueById(this.eyeBallYId, h), this._model.addParameterValueById(this.angleXId, u * 30), this._model.addParameterValueById(this.angleYId, h * 30), this._model.addParameterValueById(this.angleZId, u * h * -30), this._model.addParameterValueById(this.bodyAngleXId, u * 10);
    }
    if (t.motionSyncPcm && this.motionSync?.status === "ready") {
      const u = Number(t.motionSyncWeight);
      this.applyMotionSync(
        t.motionSyncPcm,
        r,
        Math.max(0, Number.isFinite(u) ? u : 1)
      );
    } else
      t.mouthOpenY != null && this._model.setParameterValueById(this.mouthOpenYId, t.mouthOpenY), t.mouthForm != null && this._model.setParameterValueById(this.mouthFormId, t.mouthForm);
    const l = t.overrides;
    for (const u of t.blends || []) {
      let h = this.parameterIds.get(u.id);
      h || (h = F.getIdManager().getId(u.id), this.parameterIds.set(u.id, h)), u.mode === 1 ? this._model.addParameterValueById(h, u.value, 1) : u.mode === 2 ? this._model.multiplyParameterValueById(h, u.value, 1) : this._model.setParameterValueById(h, u.value, 1);
    }
    if (this._breath?.updateParameters(this._model, r), this._physics?.evaluate(this._model, r), l)
      for (const u in l)
        Object.hasOwn(l, u) && this.setParameter(u, l[u]);
    this.applyLateAdvOverrides(t);
    for (const [u, h] of this.partOpacityOverrides)
      this._model.setPartOpacityByIndex(u, h);
    this._model.update(), this.updateSerialValue += 1, !this.paused && !this.motionClockFrozen && !this.animationTimeFrozen && !this.defaultMotionRestartSuppressed && this.defaultMotionName && this.motions.has(this.defaultMotionName) && this.requestedMotion?.name === this.defaultMotionName && this._motionManager.isFinished() && this.playMotion(this.defaultMotionName, 0);
  }
  get eyeBlinkStopWeight() {
    return this.eyeBlinkStopDuration > 0 ? Math.max(0, Math.min(1, this.eyeBlinkStopElapsed / this.eyeBlinkStopDuration)) : 1;
  }
  defaultMotionOverridesEyeTargets(e, t) {
    if (t.getStateWeight() < 1) return !1;
    let i = this.defaultEyeFadeCurves.get(e);
    i || (i = this.eyeBlinkNeutralizeTargets.map(({ id: a }) => {
      for (let n = 0; n < e._motionData.curveCount; n += 1) {
        const o = e._motionData.curves.at(n);
        if (o.type === ie.CubismMotionCurveTarget_Parameter && o.id === a)
          return { fadeIn: o.fadeInTime, fadeOut: o.fadeOutTime };
      }
      return null;
    }), this.defaultEyeFadeCurves.set(e, i));
    const r = this._motionManager._userTimeSeconds - t.getFadeInStartTime();
    for (const a of i) {
      if (!a || a.fadeIn >= 0 && r < a.fadeIn) return !1;
      const n = t.getEndTime() - r;
      if (a.fadeOut >= 0 && n >= 0 && n < a.fadeOut) return !1;
    }
    return !0;
  }
  /** EyeBlinkStopNeutralizer runs immediately before ParameterStore.Save. */
  neutralizeDefaultMotionEyeBlink() {
    if (!this.eyeBlinkStopped || !this.defaultMotionName || this.activeMotionName !== this.defaultMotionName || this.eyeBlinkNeutralizeTargets.length === 0)
      return;
    const e = this.motions.get(this.defaultMotionName);
    if (!e) return;
    const t = this._motionManager.getCubismMotionQueueEntries();
    let i = !1, r = null;
    for (let n = 0; n < t.getSize(); n += 1) {
      const o = t.at(n);
      !o || !o.isAvailable() || o.isFinished() || (o._motion === e ? r = o : i = !0);
    }
    if (i && (!r || !this.defaultMotionOverridesEyeTargets(e, r)))
      return;
    const a = this.eyeBlinkStopWeight;
    for (const n of this.eyeBlinkNeutralizeTargets) {
      const o = this._model.getParameterValueByIndex(n.index);
      this._model.setParameterValueByIndex(n.index, o + (n.defaultValue - o) * a);
    }
  }
  applyMultiplicativeEyeBlink(e, t) {
    if (!this._eyeBlink) return;
    const i = this._eyeBlink._blinkingState, r = i === rt.EyeState_Closing || i === rt.EyeState_Closed || i === rt.EyeState_Opening;
    if (!this.eyeBlinkStopped && !t && !r) return;
    const a = this.eyeBlinkIds.getSize();
    this.eyeBlinkBaseValues.length = a;
    for (let n = 0; n < a; n += 1)
      this.eyeBlinkBaseValues[n] = this._model.getParameterValueById(this.eyeBlinkIds.at(n));
    this.eyeBlinkStopped ? this.eyeBlinkOpening = this.eyeBlinkStopStartOpening + this.eyeBlinkStopWeight * (1 - this.eyeBlinkStopStartOpening) : (this._eyeBlink.updateParameters(this._model, e, this.motionSpeed), this.eyeBlinkOpening = a > 0 ? this._model.getParameterValueById(this.eyeBlinkIds.at(0)) : 1);
    for (let n = 0; n < a; n += 1) {
      const o = this.eyeBlinkIds.at(n);
      this._model.setParameterValueById(o, this.eyeBlinkBaseValues[n] * this.eyeBlinkOpening);
    }
  }
  applyLateAdvOverrides(e) {
    const t = this.realParameterIndex(this.angleXId);
    if (e.angleX != null && t != null && this._model.addParameterValueByIndex(t, e.angleX), e.angleY != null) {
      const a = this.realParameterIndex(this.angleYId);
      a != null && this._model.addParameterValueByIndex(a, e.angleY);
    }
    if (e.bodyAngleX != null) {
      const a = this.realParameterIndex(this.bodyAngleXAddId);
      if (a != null)
        this._model.setParameterValueByIndex(a, e.bodyAngleX);
      else {
        const n = this.realParameterIndex(this.bodyAngleXId);
        n != null && this._model.addParameterValueByIndex(n, e.bodyAngleX);
      }
    }
    const i = this.realParameterIndex(this.eyeBallXId), r = this.realParameterIndex(this.eyeBallYId);
    e.lookX != null && i != null && this._model.setParameterValueByIndex(i, e.lookX), e.lookY != null && r != null && this._model.setParameterValueByIndex(r, e.lookY);
  }
  draw(e, t, i, r, a = {}) {
    if (!this.isOperational) return;
    this.mvp.getArray().set(e.elements);
    const n = this.getRenderer();
    n.setMvpMatrix(this.mvp), n.setModelColor(r[0], r[1], r[2], r[3]);
    const o = a.objectToWorld ? El(a.objectToWorld, this.unityObjectToWorld).elements : Ql;
    n.setUnityAdvDrawState(o, a.timeSeconds ?? this.elapsedSeconds), n.setRenderState(t, i), n.drawModelWithoutStatePreservation(), this.drawSerialValue += 1;
  }
  setUnityLighting(e) {
    this.released || this.getRenderer().setUnityAdvLightingState(e);
  }
  setUnityMultiplyTexture(e, t = {}) {
    if (this.released) return;
    const i = this.getRenderer(), r = i.getUnityAdvMultiplyTextureParameters(), a = {
      enabled: t.enabled ?? !0,
      uv: t.uv ?? r.uv,
      intensity: t.intensity ?? r.intensity,
      amplitude: t.amplitude ?? r.amplitude,
      frequency: t.frequency ?? r.frequency
    };
    i.setUnityAdvMultiplyTexture(e ?? this.multiplyFallbackTexture, a);
  }
  clearUnityMultiplyTexture() {
    this.released || this.getRenderer().setUnityAdvMultiplyTexture(this.multiplyFallbackTexture, Ii);
  }
  async loadUnityMultiplyTexture(e, t = {}) {
    const i = this.resourceGeneration, { texture: r, flipY: a } = await Fr(this.gl, e, 1, this.resourceLoader, this.resourceSignal);
    if (a)
      throw this.deleteGpuTexture(r), new Error("Multiply textures require top-left texture orientation");
    if (this.released || i !== this.resourceGeneration) {
      this.deleteGpuTexture(r);
      return;
    }
    this.deleteGpuTexture(this.ownedMultiplyTexture), this.ownedMultiplyTexture = r, this.setUnityMultiplyTexture(r, t);
  }
  deleteGpuTexture(e) {
    e && !this.gpuContextInvalidated && !this.gl.isContextLost() && this.gl.deleteTexture(e);
  }
  release() {
    if (this.released) return;
    this.released = !0;
    const e = [], t = (i) => {
      try {
        i();
      } catch (r) {
        e.push(r);
      }
    };
    try {
      t(() => this.gl.canvas?.removeEventListener("webglcontextlost", this.handleContextLost)), t(() => this.resourceAbort.abort()), this.resourceGeneration += 1, t(() => this._motionManager?.stopAllMotions()), t(() => this.motionSync?.release()), this.motionSync = null;
      for (const i of this.textures) t(() => this.deleteGpuTexture(i));
      this.textures.length = 0, t(() => this.deleteGpuTexture(this.ownedMultiplyTexture)), t(() => this.deleteGpuTexture(this.multiplyFallbackTexture)), this.ownedMultiplyTexture = null, this.multiplyFallbackTexture = null, this.motions.clear(), this.expressions.clear(), this.motionFadeInTimes.clear(), this.expressionFadeInTimes.clear(), this.motionIndex = null, this.expressionIndex = null, this.loadingMotions.clear(), this.loadingExpressions.clear(), this.motionRetries.clear(), this.expressionRetries.clear(), this.requestedMotion = null, this.requestedExpression = null, this.pausedMotionRequest.clear(), this.pausedExpressionRequest.clear(), this.motionRequestSequence += 1, this.expressionRequestSequence += 1, t(() => this.setting?.release()), this.frozenParameters = null, this.frozenParts = null, this.authoredParameterIndices.clear(), this.authoredPartIndices.clear(), this.partOpacityOverrides.clear(), this.parameterIds.clear(), this.setInitialized(!1);
    } catch (i) {
      e.push(i);
    } finally {
      t(() => {
        const i = this._motionManager;
        this._motionManager = null, i?.release();
      }), t(() => {
        const i = this._expressionManager;
        this._expressionManager = null, i?.release();
      }), t(() => super.release()), t(() => {
        this.getRenderer() && this.deleteRenderer();
      }), t(() => this.releaseResourceLoader?.());
    }
    if (e.length === 1) throw e[0];
    if (e.length > 1) throw new AggregateError(e, "Cubism model release failed");
  }
}
const Ze = () => {
  const { AMotion: s, Live2D: e, Live2DModelWebGL: t, Live2DMotion: i, MotionQueueManager: r } = globalThis;
  if (!e || !t || !i || !r || !s)
    throw new Error("Live2D (Cubism 2) core is unavailable or incomplete");
  return { Live2D: e, Live2DModelWebGL: t, Live2DMotion: i, MotionQueueManager: r, AMotion: s };
}, Jt = /* @__PURE__ */ new WeakMap();
let kt = 0, an = 0;
const eu = (s, e) => {
  let t = Jt.get(e);
  return (!t || t.invalidated) && (t = { gl: e, id: an++, references: 0, invalidated: !1 }, Jt.set(e, t)), t.references += 1, kt += 1, s.Live2D.setGL(e, t.id), t;
}, tu = (s, e) => {
  if (!(e.references <= 0)) {
    if (e.references -= 1, kt = Math.max(0, kt - 1), e.references === 0) {
      Jt.get(e.gl) === e && Jt.delete(e.gl);
      try {
        e.invalidated || e.gl.isContextLost() ? (delete s.Live2D.frameBuffers?.[e.id], delete s.Live2D.glContext?.[e.id], delete s.Live2D.fTexture?.[e.id]) : s.Live2D.deleteBuffer?.(e.id);
      } catch {
      }
    }
    kt === 0 && (s.Live2D.dispose?.(), an = 0);
  }
}, iu = ["PARAM_EYE_L_OPEN", "PARAM_EYE_R_OPEN"], su = "PARAM_MOUTH_OPEN_Y", ru = "PARAM_MOUTH_FORM", Dr = "PARAM_ANGLE_X", kr = "PARAM_ANGLE_Y", au = "PARAM_ANGLE_Z", Or = "PARAM_BODY_ANGLE_X", Ur = "PARAM_EYE_BALL_X", Nr = "PARAM_EYE_BALL_Y", nu = "PARAM_BREATH", zr = 0.5, ou = 4.5, lu = 0.1, uu = 0.05, hu = 0.15, W = (s, e) => {
  const t = typeof s == "number" ? s : typeof s == "string" ? Number.parseFloat(s) : Number.NaN;
  return Number.isFinite(t) ? t : e;
}, Ue = (s) => typeof s == "string" ? s.trim() : "", Xr = (s) => Number.parseInt(typeof s == "string" || typeof s == "number" ? String(s) : "", 10) || 1e3, cu = (s, e) => {
  const t = Number(s);
  return Number.isFinite(t) && t >= 0 ? t * 1e3 : e;
}, du = (s, e, t) => {
  const i = s.createTexture();
  if (!i) throw new Error("Unable to allocate a Cubism 2 texture");
  const r = s.getParameter(s.ACTIVE_TEXTURE);
  s.activeTexture(s.TEXTURE0);
  const a = s.getParameter(s.TEXTURE_BINDING_2D), n = !!s.getParameter(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL), o = !!s.getParameter(s.UNPACK_FLIP_Y_WEBGL);
  try {
    return s.bindTexture(s.TEXTURE_2D, i), s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL, t ? 0 : 1), s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL, 1), s.texImage2D(s.TEXTURE_2D, 0, s.RGBA, s.RGBA, s.UNSIGNED_BYTE, e), s.texParameteri(s.TEXTURE_2D, s.TEXTURE_MAG_FILTER, s.LINEAR), s.texParameteri(s.TEXTURE_2D, s.TEXTURE_MIN_FILTER, s.LINEAR_MIPMAP_NEAREST), s.texParameteri(s.TEXTURE_2D, s.TEXTURE_WRAP_S, s.CLAMP_TO_EDGE), s.texParameteri(s.TEXTURE_2D, s.TEXTURE_WRAP_T, s.CLAMP_TO_EDGE), s.generateMipmap(s.TEXTURE_2D), i;
  } catch (l) {
    throw s.deleteTexture(i), l;
  } finally {
    s.bindTexture(s.TEXTURE_2D, a), s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL, n ? 1 : 0), s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL, o ? 1 : 0), s.activeTexture(r);
  }
}, mu = 100;
class Ki {
  format = "cubism2";
  modelUrl;
  motionSyncStatus = "unconfigured";
  get pixelsPerUnit() {
    return this.pixelsPerUnitValue;
  }
  get isOperational() {
    return !this.released && this.initialized && !!this.liveModel && !this.gpuContextInvalidated && !this.gl.isContextLost();
  }
  get updateSerial() {
    return this.updateSerialValue;
  }
  get drawSerial() {
    return this.drawSerialValue;
  }
  get isMotionPlaying() {
    return !!(this.motionManager && !this.motionManager.isFinished());
  }
  gl;
  resourceAbort;
  resourceSignal;
  resourceLoader;
  releaseResourceLoader;
  glContextLease = null;
  liveModel = null;
  motionManager = null;
  expressionManager = null;
  textures = [];
  motionIndex = /* @__PURE__ */ new Map();
  drawScale = new Fe();
  drawMvp = new Fe();
  /** Stable upload storage; Cubism consumes this synchronously during draw. */
  drawMatrix = new Float32Array(16);
  drawViewport = [0, 0, 1, 1];
  drawFramebuffer = null;
  expressionIndex = /* @__PURE__ */ new Map();
  motionCache = /* @__PURE__ */ new Map();
  expressionCache = /* @__PURE__ */ new Map();
  loadingMotions = /* @__PURE__ */ new Map();
  loadingExpressions = /* @__PURE__ */ new Map();
  motionRetries = new Kt();
  expressionRetries = new Kt();
  physicsHairs = [];
  requestedMotion = null;
  requestedExpression = null;
  motionRequestSequence = 0;
  expressionRequestSequence = 0;
  resourceGeneration = 0;
  physicsEnabled = !0;
  eyeBlinkEnabled = !0;
  eyeBlinkPhase = "interval";
  eyeBlinkPhaseElapsedSeconds = 0;
  eyeBlinkIntervalRemainingSeconds = this.nextEyeBlinkIntervalSeconds();
  paused = !1;
  motionSpeed = 1;
  elapsedSeconds = 0;
  // PhysicsHair treats zero as its uninitialized-time sentinel, so start the
  // per-model monotonic clock above zero even when priming at delta=0.
  physicsTimeMilliseconds = 1;
  updateSerialValue = 0;
  drawSerialValue = 0;
  released = !1;
  gpuContextInvalidated = !1;
  handleContextLost = () => {
    this.gpuContextInvalidated = !0, this.glContextLease && (this.glContextLease.invalidated = !0), this.resourceAbort.abort();
  };
  initialized = !1;
  pixelsPerUnitValue;
  hasExplicitPixelsPerUnit;
  framingAnchorCache;
  canvasWorldHeight;
  constructor(e) {
    this.gl = e.gl, this.gl.canvas?.addEventListener("webglcontextlost", this.handleContextLost), this.resourceAbort = mt(e.signal), this.resourceSignal = this.resourceAbort.signal, this.resourceLoader = e.resourceLoader ?? Ya, this.releaseResourceLoader = this.resourceLoader.retain?.(), this.modelUrl = e.mocUrl;
    const t = W(e.pixelsPerUnit, Number.NaN);
    this.hasExplicitPixelsPerUnit = Number.isFinite(t) && t > 0, this.pixelsPerUnitValue = this.hasExplicitPixelsPerUnit ? t : mu;
    const i = W(e.canvasWorldHeight, Number.NaN);
    this.canvasWorldHeight = Number.isFinite(i) && i > 0 ? i : null, this.physicsEnabled = e.physicsEnabled !== !1;
  }
  static async create(e) {
    if (await Wi(), e.signal?.aborted) return null;
    const t = new Ki(e);
    try {
      return await t.initialize(e), t;
    } catch (i) {
      try {
        t.release();
      } catch {
      }
      return i?.name !== "AbortError" && console.warn("[Cubism2Model] failed to load model:", i), null;
    }
  }
  async initialize(e) {
    const t = Ze(), i = await this.resourceLoader.loadArrayBuffer(e.mocUrl, this.resourceSignal);
    this.glContextLease = eu(t, this.gl), this.motionManager = new t.MotionQueueManager(), this.expressionManager = new t.MotionQueueManager();
    const r = t.Live2DModelWebGL.loadModel(i, this.glContextLease.id);
    if (this.installModelGlGuards(r, this.glContextLease.id), r.saveParam(), r.update(), this.liveModel = r, !this.hasExplicitPixelsPerUnit && this.canvasWorldHeight) {
      const n = Math.max(0, W(r.getCanvasHeight(), 0));
      n > 0 && (this.pixelsPerUnitValue = n / this.canvasWorldHeight);
    }
    const a = r.isPremultipliedAlpha();
    for (let n = 0; n < e.textureUrls.length; n += 1) {
      const o = String(e.textureUrls[n] || "").trim();
      if (!o) continue;
      const l = await this.resourceLoader.loadImage(o, this.resourceSignal), u = du(this.gl, l, a);
      this.textures.push(u), r.setTexture(n, u);
    }
    this.physicsEnabled && e.physicsUrl && await this.loadPhysics(e.physicsUrl), this.initialized = !0;
  }
  installModelGlGuards(e, t) {
    const i = e.getDrawParam();
    i.glno = t;
    let r = !!i.culling;
    try {
      Object.defineProperty(i, "culling", {
        configurable: !0,
        enumerable: !0,
        get: () => !1,
        set: (o) => {
          r = !!o;
        }
      });
    } catch {
      i.culling = !1;
    }
    const a = e.getModelContext()?.clipManager;
    if (!a?.setupClip) return;
    a.curFrameNo = t;
    const n = a.setupClip.bind(a);
    a.setupClip = (o, l) => {
      n(o, l);
      const u = l.gl || this.gl;
      u.bindFramebuffer(u.FRAMEBUFFER, this.drawFramebuffer), u.viewport(...this.drawViewport);
    };
  }
  /** Register host-resolved motion and expression descriptors. */
  registerCatalog(e, t) {
    if (!this.released) {
      for (const i of e) {
        const r = i.name.trim();
        r && i.url && this.motionIndex.set(r, i.url);
      }
      for (const i of t) {
        const r = i.name.trim();
        r && i.url && this.expressionIndex.set(r, { name: r, url: i.url });
      }
    }
  }
  setPaused(e) {
    const t = !!e;
    this.paused && !t && this.resetExpressionParametersToDefault(), this.paused = t;
  }
  /**
   * Cubism 2's MotionQueueManager reads its own SDK wall clock, so authored
   * `.mtn` playback cannot safely be rate-scaled per model. This rate still
   * controls local blink and physics elapsed time; it intentionally does not
   * pretend to change the global manager's motion speed.
   */
  setMotionSpeed(e) {
    this.motionSpeed = Math.max(1e-3, Number(e) || 1);
  }
  setEyeBlinkEnabled(e) {
    this.eyeBlinkEnabled = e;
  }
  // Opcode 68/69 hooks. Cubism 2 models in Our Notes ADV never receive these
  // commands (misc_ parameter loops and eye-blink controls are moc3-era), so
  // the loop hooks stay unsupported instead of approximating moc3 behaviour.
  playParameterLoopMotion(e, t) {
    return !1;
  }
  stopParameterLoopMotion(e) {
  }
  setEyeBlinkStopped(e, t = 0) {
    this.eyeBlinkEnabled = !e;
  }
  resetExpressionParametersToDefault() {
    this.expressionRequestSequence += 1, this.requestedExpression = null, this.expressionManager?.stopAllMotions(), this.liveModel && (this.liveModel.loadParam(), this.liveModel.saveParam(), this.liveModel.update());
  }
  hasMotion(e) {
    return !!(e && this.motionIndex.has(e));
  }
  stopMotions() {
    this.requestedMotion && this.motionRetries.succeed(this.requestedMotion.name), this.motionRequestSequence += 1, this.requestedMotion = null, this.motionManager?.stopAllMotions();
  }
  resetMotionSync() {
  }
  meshBounds(e, t) {
    const i = this.liveModel;
    if (!i) return null;
    const r = i.getModelContext(), a = i.getCanvasWidth() / 2, n = i.getCanvasHeight() / 2;
    let o = 1 / 0, l = -1 / 0, u = 1 / 0, h = -1 / 0;
    for (let c = 0; i.getDrawData(c); c++) {
      const d = r._$C2?.(c);
      if (t && (!d || !t.has(d._$IP)) || e && d && i.getPartsOpacity(d._$IP) * (d._$7s ?? 1) <= 1e-3) continue;
      const m = i.getTransformedPoints(c);
      if (m)
        for (let g = 0; g + 1 < m.length; g += 2) {
          const p = (m[g] - a) / this.pixelsPerUnitValue, f = (n - m[g + 1]) / this.pixelsPerUnitValue;
          o = Math.min(o, p), l = Math.max(l, p), u = Math.min(u, f), h = Math.max(h, f);
        }
    }
    return Number.isFinite(o) && l > o && h > u ? { x: o, y: u, width: l - o, height: h - u } : null;
  }
  drawableBounds(e = !0) {
    return this.meshBounds(e);
  }
  framingAnchors() {
    if (this.framingAnchorCache) return this.framingAnchorCache;
    const e = this.liveModel?.getModelContext()._$F2 ?? [], t = (a) => {
      const n = new Set(e.flatMap((l, u) => a.test(String(l._$p2())) ? [u] : [])), o = this.meshBounds(!0, n);
      return o ? { x: o.x + o.width / 2, y: o.y + o.height / 2 } : void 0;
    }, i = t(/(?:^|_)EYE_L(?:_|$)/iu), r = t(/(?:^|_)EYE_R(?:_|$)/iu);
    return this.framingAnchorCache = {
      ...i && r ? {
        eyeSpan: Math.abs(i.x - r.x),
        head: { x: (i.x + r.x) / 2, y: (i.y + r.y) / 2 }
      } : { head: t(/(?:^|_)FACE(?:_|$)/iu) },
      stomach: t(/(?:^|_)(?:BODY|TORSO)(?:_|$)/iu)
    }, this.framingAnchorCache;
  }
  canvasBounds() {
    if (!this.liveModel) return { x: 0, y: 0, width: 0, height: 0 };
    const e = Math.max(0, W(this.liveModel.getCanvasWidth(), 0)) / this.pixelsPerUnitValue, t = Math.max(0, W(this.liveModel.getCanvasHeight(), 0)) / this.pixelsPerUnitValue;
    return { x: -e / 2, y: -t / 2, width: e, height: t };
  }
  async prepareMotion(e) {
    return !!await this.ensureMotion(e);
  }
  async prepareExpression(e) {
    return !!await this.ensureExpression(e);
  }
  async ensureMotion(e) {
    const t = this.motionIndex.get(e);
    if (!t || !this.liveModel || this.released) return null;
    const i = this.motionCache.get(e);
    if (i) return i;
    const r = this.loadingMotions.get(e);
    if (r) return r;
    if (!this.motionRetries.isDue(e)) return null;
    const a = this.resourceGeneration, n = (async () => {
      try {
        const o = await this.resourceLoader.loadArrayBuffer(t, this.resourceSignal);
        if (this.released || a !== this.resourceGeneration) return null;
        const l = { bytes: o };
        return !this.released && a === this.resourceGeneration && this.motionCache.set(e, l), this.motionRetries.succeed(e), l;
      } catch (o) {
        return this.recordResourceFailure("motion", e, o), null;
      } finally {
        this.loadingMotions.delete(e);
      }
    })();
    return this.loadingMotions.set(e, n), n;
  }
  async ensureExpression(e) {
    const t = this.expressionIndex.get(e);
    if (!t || this.released) return null;
    const i = this.expressionCache.get(e);
    if (i) return i;
    const r = this.loadingExpressions.get(e);
    if (r) return r;
    if (!this.expressionRetries.isDue(e)) return null;
    const a = this.resourceGeneration, n = (async () => {
      try {
        const o = await this.resourceLoader.loadArrayBuffer(t.url, this.resourceSignal);
        if (this.released || a !== this.resourceGeneration) return null;
        const l = JSON.parse(new TextDecoder().decode(o)), u = this.createExpressionRecipe(l);
        return !this.released && a === this.resourceGeneration && this.expressionCache.set(e, u), this.expressionRetries.succeed(e), u;
      } catch (o) {
        return this.recordResourceFailure("expression", e, o), null;
      } finally {
        this.loadingExpressions.delete(e);
      }
    })();
    return this.loadingExpressions.set(e, n), n;
  }
  /** Parse the legacy lowercase `params` expression descriptor once. */
  createExpressionRecipe(e) {
    const t = [];
    for (const i of Array.isArray(e.params) ? e.params : []) {
      const r = Ue(i?.id), a = W(i?.val, Number.NaN);
      if (!r || !Number.isFinite(a)) continue;
      const n = W(i?.def, 0), o = Ue(i?.calc);
      o === "set" ? t.push({ id: r, type: "set", value: a }) : o === "mult" ? t.push({ id: r, type: "mult", value: a / (n || 1) }) : t.push({ id: r, type: "add", value: a - n });
    }
    return {
      operations: t,
      defaultFadeInMilliseconds: Xr(e.fade_in),
      defaultFadeOutMilliseconds: Xr(e.fade_out)
    };
  }
  /** Build the AMotion subclass shape used by the legacy C2 expression API. */
  createExpressionMotion(e, t) {
    const i = Ze(), r = new i.AMotion();
    return r.setFadeIn(cu(t, e.defaultFadeInMilliseconds)), r.setFadeOut(e.defaultFadeOutMilliseconds), r.updateParamExe = (a, n, o) => {
      for (const l of e.operations)
        l.type === "set" ? a.setParamFloat(l.id, l.value, o) : l.type === "mult" ? a.multParamFloat(l.id, l.value, o) : a.addToParamFloat(l.id, l.value, o);
    }, r;
  }
  startMotionRequest(e) {
    if (this.released || this.requestedMotion?.sequence !== e.sequence) return !1;
    const t = this.motionCache.get(e.name);
    if (!t || !this.motionManager) return !1;
    try {
      const i = Ze().Live2DMotion.loadMotion(t.bytes), r = Number(e.fadeInSeconds);
      return Number.isFinite(r) && r >= 0 && i.setFadeIn(r * 1e3), this.motionManager.startMotion(i), this.motionRetries.succeed(e.name), !0;
    } catch (i) {
      return this.recordResourceFailure("motion", e.name, i), !1;
    }
  }
  startExpressionRequest(e) {
    if (this.released || this.requestedExpression?.sequence !== e.sequence) return !1;
    const t = this.expressionCache.get(e.name);
    if (!t || !this.expressionManager) return !1;
    try {
      return this.expressionManager.startMotion(this.createExpressionMotion(t, e.fadeInSeconds)), this.expressionRetries.succeed(e.name), !0;
    } catch (i) {
      return this.recordResourceFailure("expression", e.name, i), !1;
    }
  }
  playMotion(e, t) {
    if (!this.hasMotion(e) || this.released) return !1;
    this.requestedMotion?.name && this.requestedMotion.name !== e && this.motionRetries.succeed(this.requestedMotion.name);
    const i = { sequence: ++this.motionRequestSequence, name: e, fadeInSeconds: t };
    return this.requestedMotion = i, this.motionCache.has(e) ? this.startMotionRequest(i) : (this.ensureMotion(e).then((r) => {
      r && this.startMotionRequest(i);
    }), !1);
  }
  /** Cubism 2's wall-clock MotionQueueManager exposes no reliable seekable queue timestamp. */
  playMotionAt(e, t, i) {
    return !1;
  }
  playExpression(e, t) {
    if (!e || !this.expressionIndex.has(e) || this.released) return !1;
    this.requestedExpression?.name && this.requestedExpression.name !== e && this.expressionRetries.succeed(this.requestedExpression.name);
    const i = { sequence: ++this.expressionRequestSequence, name: e, fadeInSeconds: t };
    return this.requestedExpression = i, this.expressionCache.has(e) ? this.startExpressionRequest(i) : (this.ensureExpression(e).then((r) => {
      r && this.startExpressionRequest(i);
    }), !1);
  }
  recordResourceFailure(e, t, i) {
    if (this.released || this.resourceSignal?.aborted) return;
    const a = (e === "motion" ? this.motionRetries : this.expressionRetries).fail(t);
    (a === 1 || (a & a - 1) === 0) && console.warn(`[Cubism2Model] ${e} ${t} failed (attempt ${a}); retrying`, i);
  }
  retryRequestedResources() {
    if (this.motionRetries.empty && this.expressionRetries.empty) return;
    const e = $t(), t = this.requestedMotion;
    t && this.motionRetries.has(t.name) && this.motionRetries.isDue(t.name, e) && !this.loadingMotions.has(t.name) && (this.motionCache.has(t.name) ? this.startMotionRequest(t) : this.ensureMotion(t.name).then((r) => {
      r && this.startMotionRequest(t);
    }));
    const i = this.requestedExpression;
    i && this.expressionRetries.has(i.name) && this.expressionRetries.isDue(i.name, e) && !this.loadingExpressions.has(i.name) && (this.expressionCache.has(i.name) ? this.startExpressionRequest(i) : this.ensureExpression(i.name).then((r) => {
      r && this.startExpressionRequest(i);
    }));
  }
  isCurrentExpression(e) {
    return !!(e && this.requestedExpression?.name === e);
  }
  refreshCurrentExpressionFadeIn(e, t) {
    !e || this.requestedExpression?.name !== e || (this.requestedExpression = { ...this.requestedExpression, fadeInSeconds: t });
  }
  primeInitialFrame(e) {
    this.update(0, e);
  }
  setParameter(e, t, i = 1) {
    this.liveModel?.setParamFloat(e, t, i);
  }
  parameterRange() {
    return null;
  }
  eyeBallPosition() {
    return this.liveModel ? { x: this.liveModel.getParamFloat("PARAM_EYE_BALL_X"), y: this.liveModel.getParamFloat("PARAM_EYE_BALL_Y") } : { x: 0, y: 0 };
  }
  setEyeBallPosition(e, t) {
    this.liveModel?.setParamFloat("PARAM_EYE_BALL_X", e), this.liveModel?.setParamFloat("PARAM_EYE_BALL_Y", t);
  }
  forceEyeBallPosition(e, t) {
    this.setEyeBallPosition(e, t), this.liveModel?.update();
  }
  async loadPhysics(e) {
    try {
      const t = await this.resourceLoader.loadArrayBuffer(e, this.resourceSignal);
      if (this.released) return;
      const i = JSON.parse(new TextDecoder().decode(t));
      this.physicsHairs = this.createPhysicsHairs(i);
    } catch (t) {
      console.warn("[Cubism2Model] physics failed to load:", t), this.physicsHairs = [];
    }
  }
  createPhysicsHairs(e) {
    const t = globalThis.PhysicsHair;
    if (!t || !Array.isArray(e.physics_hair)) return [];
    const i = [];
    for (const r of e.physics_hair) {
      const a = new t(), n = r?.setup;
      a.setup(W(n?.length, 0.3), W(n?.regist, 0.5), W(n?.mass, 0.1));
      let o = !1;
      for (const l of Array.isArray(r?.src) ? r.src : []) {
        const u = Ue(l?.id);
        u && a.addSrcParam(
          this.physicsSourceType(Ue(l?.ptype), t),
          u,
          W(l?.scale, 1),
          W(l?.weight, 1)
        );
      }
      for (const l of Array.isArray(r?.targets) ? r.targets : []) {
        const u = Ue(l?.id);
        u && (a.addTargetParam(
          this.physicsTargetType(Ue(l?.ptype), t),
          u,
          W(l?.scale, 1),
          W(l?.weight, 1)
        ), o = !0);
      }
      o && i.push(a);
    }
    return i;
  }
  physicsSourceType(e, t) {
    switch (e.toLowerCase()) {
      case "x":
        return t.Src.SRC_TO_X;
      case "y":
        return t.Src.SRC_TO_Y;
      default:
        return t.Src.SRC_TO_G_ANGLE;
    }
  }
  physicsTargetType(e, t) {
    return e.toLowerCase() === "angle_v" ? t.Target.TARGET_FROM_ANGLE_V : t.Target.TARGET_FROM_ANGLE;
  }
  nextEyeBlinkIntervalSeconds() {
    return zr + Math.random() * (ou - zr);
  }
  applyAutoBlink(e, t, i) {
    let r = 1;
    if (this.eyeBlinkPhase === "interval")
      i && (this.eyeBlinkIntervalRemainingSeconds -= t, this.eyeBlinkIntervalRemainingSeconds < 0 && (this.eyeBlinkPhase = "closing", this.eyeBlinkPhaseElapsedSeconds = 0));
    else if (this.eyeBlinkPhaseElapsedSeconds += t * this.motionSpeed, this.eyeBlinkPhase === "closing") {
      const a = Math.min(1, this.eyeBlinkPhaseElapsedSeconds / lu);
      r = 1 - a, a >= 1 && (this.eyeBlinkPhase = "closed", this.eyeBlinkPhaseElapsedSeconds = 0);
    } else if (this.eyeBlinkPhase === "closed")
      r = 0, this.eyeBlinkPhaseElapsedSeconds / uu >= 1 && (this.eyeBlinkPhase = "opening", this.eyeBlinkPhaseElapsedSeconds = 0);
    else {
      const a = Math.min(1, this.eyeBlinkPhaseElapsedSeconds / hu);
      r = a, a >= 1 && (this.eyeBlinkPhase = "interval", this.eyeBlinkPhaseElapsedSeconds = 0, this.eyeBlinkIntervalRemainingSeconds = this.nextEyeBlinkIntervalSeconds());
    }
    for (const a of iu) e.multParamFloat(a, r, 1);
  }
  applyAutoBreath(e) {
    const t = this.elapsedSeconds * Math.PI * 2;
    e.setParamFloat(nu, 0.5 + 0.5 * Math.sin(t / 3.2345), 1);
  }
  /**
   * Apply the story engine's pre-physics input in the same order used by the
   * Cubism 3 adapter: focus/lip/explicit overrides/harmonic blends. The C2
   * SDK accepts the standard PARAM_* identifiers used by Cubism 2 assets.
   */
  applyStoryParameters(e, t) {
    if (t.focusX != null || t.focusY != null) {
      const i = Math.max(-1, Math.min(1, Number(t.focusX) || 0)), r = Math.max(-1, Math.min(1, Number(t.focusY) || 0));
      e.addToParamFloat(Ur, i), e.addToParamFloat(Nr, r), e.addToParamFloat(Dr, i * 30), e.addToParamFloat(kr, r * 30), e.addToParamFloat(au, i * r * -30), e.addToParamFloat(Or, i * 10);
    }
    t.mouthOpenY != null && e.addToParamFloat(su, t.mouthOpenY), t.mouthForm != null && e.setParamFloat(ru, t.mouthForm);
    for (const [i, r] of Object.entries(t.overrides || {}))
      i && Number.isFinite(r) && e.setParamFloat(i, r);
    for (const i of t.blends || [])
      !i.id || !Number.isFinite(i.value) || (i.mode === 1 ? e.addToParamFloat(i.id, i.value) : i.mode === 2 ? e.multParamFloat(i.id, i.value) : e.setParamFloat(i.id, i.value));
  }
  /** ADV Angle/Look are late controller overrides, after C2 physics. */
  applyLateStoryParameters(e, t) {
    t.angleX != null && e.addToParamFloat(Dr, t.angleX), t.angleY != null && e.addToParamFloat(kr, t.angleY), t.bodyAngleX != null && e.addToParamFloat(Or, t.bodyAngleX), t.lookX != null && e.setParamFloat(Ur, t.lookX), t.lookY != null && e.setParamFloat(Nr, t.lookY);
  }
  update(e, t) {
    const i = this.liveModel;
    if (!i || !this.isOperational) return;
    if (this.retryRequestedResources(), this.paused) {
      for (const [o, l] of Object.entries(t.overrides || {}))
        o && Number.isFinite(l) && i.setParamFloat(o, l);
      this.applyLateStoryParameters(i, t), i.update(), this.updateSerialValue += 1;
      return;
    }
    const r = Math.max(0, Math.min(0.1, Number(e) || 0)), a = r * this.motionSpeed;
    this.elapsedSeconds += a, this.physicsTimeMilliseconds += a * 1e3, i.loadParam();
    const n = this.motionManager?.updateParam(i) ?? !1;
    if (i.saveParam(), this.expressionManager?.updateParam(i), this.applyAutoBlink(i, r, this.eyeBlinkEnabled && !n), this.applyAutoBreath(i), this.applyStoryParameters(i, t), this.physicsEnabled)
      for (const o of this.physicsHairs) o.update(i, this.physicsTimeMilliseconds);
    this.applyLateStoryParameters(i, t), i.update(), this.updateSerialValue += 1;
  }
  /**
   * Cubism 2 exposes vertices in top-left-origin canvas pixels. Convert them to
   * centered, Y-up story world units before applying the ordinary character and
   * camera MVP. This fixed authoring transform keeps camera framing independent
   * from model size and lets legacy models share the Cubism 3 scene pipeline.
   */
  composeDrawMatrix(e) {
    const t = this.liveModel;
    if (!t)
      return this.drawMatrix.set(e.elements), this.drawMatrix;
    const i = Math.max(Number(t.getCanvasWidth()) || 0, 0), r = Math.max(Number(t.getCanvasHeight()) || 0, 0), a = 1 / this.pixelsPerUnitValue;
    return this.drawScale.set(
      a,
      0,
      0,
      -i * 0.5 * a,
      0,
      -a,
      0,
      r * 0.5 * a,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    ), this.drawMvp.copy(e).multiply(this.drawScale), this.drawMatrix.set(this.drawMvp.elements), this.drawMatrix;
  }
  draw(e, t, i, r, a) {
    if (!this.isOperational || !this.liveModel) return;
    const n = this.gl, o = Ze(), l = this.glContextLease?.id;
    if (l == null) return;
    o.Live2D.setGL(n, l), this.drawFramebuffer = t, this.drawViewport[0] = i[0], this.drawViewport[1] = i[1], this.drawViewport[2] = i[2], this.drawViewport[3] = i[3];
    const u = n.getParameter(n.COLOR_CLEAR_VALUE);
    try {
      n.bindFramebuffer(n.FRAMEBUFFER, t), n.viewport(...this.drawViewport), n.disable(n.DEPTH_TEST), n.disable(n.SCISSOR_TEST), n.disable(n.STENCIL_TEST), n.disable(n.CULL_FACE), n.colorMask(!0, !0, !0, !0), n.depthMask(!1), n.frontFace(n.CCW), n.enable(n.BLEND), n.blendEquationSeparate(n.FUNC_ADD, n.FUNC_ADD), n.blendFuncSeparate(n.ONE, n.ONE_MINUS_SRC_ALPHA, n.ONE, n.ONE_MINUS_SRC_ALPHA), n.bindVertexArray(null), this.liveModel.setMatrix(this.composeDrawMatrix(e));
      const h = Math.max(0, Math.min(1, W(r[3], 1))), c = Math.max(0, Math.min(1, W(r[0], 1))) * h, d = Math.max(0, Math.min(1, W(r[1], 1))) * h, m = Math.max(0, Math.min(1, W(r[2], 1))) * h;
      this.liveModel.getDrawParam().setBaseColor(h, c, d, m), this.liveModel.update(), this.liveModel.draw(), this.drawSerialValue += 1;
    } finally {
      n.bindFramebuffer(n.FRAMEBUFFER, t), n.viewport(...this.drawViewport), n.clearColor(u[0], u[1], u[2], u[3]), n.colorMask(!0, !0, !0, !0), n.depthMask(!0), n.disable(n.CULL_FACE), n.activeTexture(n.TEXTURE0), n.bindVertexArray(null);
    }
  }
  release() {
    if (this.released) return;
    this.released = !0;
    const e = [], t = (i) => {
      try {
        i();
      } catch (r) {
        e.push(r);
      }
    };
    try {
      if (t(() => this.gl.canvas?.removeEventListener("webglcontextlost", this.handleContextLost)), t(() => this.resourceAbort.abort()), this.resourceGeneration += 1, t(() => this.motionManager?.stopAllMotions()), t(() => this.expressionManager?.stopAllMotions()), !this.gpuContextInvalidated && !this.gl.isContextLost())
        for (const i of this.textures) t(() => this.gl.deleteTexture(i));
      this.textures.length = 0, this.motionCache.clear(), this.expressionCache.clear(), this.loadingMotions.clear(), this.loadingExpressions.clear(), this.motionRetries.clear(), this.expressionRetries.clear();
    } catch (i) {
      e.push(i);
    } finally {
      t(() => {
        this.physicsHairs = [], this.motionManager = null, this.expressionManager = null, this.liveModel = null, this.initialized = !1;
      }), t(() => {
        const i = this.glContextLease;
        this.glContextLease = null, i && tu(Ze(), i);
      }), t(() => this.releaseResourceLoader?.());
    }
    if (e.length === 1) throw e[0];
    if (e.length > 1) throw new AggregateError(e, "Cubism 2 model release failed");
  }
}
const gu = 1e-3, pu = 1 / 30;
function nn(s) {
  const e = Number(s);
  return Number.isFinite(e) && e > 0 ? Math.max(gu, e) : 1;
}
class on {
  currentRate = 1;
  get rate() {
    return this.currentRate;
  }
  set(e, t) {
    const i = nn(e);
    return this.currentRate === i ? !1 : (this.currentRate = i, t?.setMotionSpeed(this.currentRate), !0);
  }
  apply(e) {
    e.setMotionSpeed(this.currentRate);
  }
}
function ln(s, e) {
  const t = Math.max(0, Number.isFinite(s) ? s : 0);
  if (t === 0) return [0];
  const i = nn(e), r = Math.max(1, Math.ceil(t * i / pu)), a = t / r;
  return Array.from({ length: r }, () => a);
}
const un = (s) => s.reason ?? new DOMException("The Cubism model request was aborted", "AbortError"), Re = (s) => {
  if (s.aborted) throw un(s);
}, qr = (s, e = 0) => {
  const t = Number(s);
  return Number.isFinite(t) ? t : e;
}, Qe = (s, e) => {
  const t = String(e ?? "").trim();
  if (!t) return "";
  try {
    return new URL(t, new URL(s, globalThis.location?.href || "http://localhost/")).toString();
  } catch {
    return t;
  }
}, fu = (s) => (s.split(/[?#]/u, 1)[0]?.split("/").pop() || s).replace(/\.(?:motion3|exp3|mtn|exp)\.json$/iu, "").replace(/\.mtn$/iu, ""), _u = async (s, e) => {
  const t = s.resources, i = t.canLoad(e) ? await (t.loadSharedBytes ? t.loadSharedBytes(e, s.signal) : t.load(e, s.signal)) : new Uint8Array(await (await fetch(e, { signal: s.signal })).arrayBuffer()), r = JSON.parse(new TextDecoder().decode(i));
  if (!r || typeof r != "object" || Array.isArray(r))
    throw new TypeError(`Cubism manifest is not an object: ${e}`);
  return r;
}, yu = async (s) => {
  const { descriptor: e } = s;
  if (e.sourceKind === "moc")
    return {
      mocUrl: e.modelSource,
      textureUrls: e.textures ?? [],
      ...e.physicsSource ? { physicsUrl: e.physicsSource } : {},
      motions: (e.motions ?? []).map(({ name: u, source: h }) => ({ name: u, url: h })),
      expressions: (e.expressions ?? []).map(({ name: u, source: h }) => ({ name: u, url: h }))
    };
  const t = await _u(s, e.modelSource), i = Array.isArray(t.textures) ? t.textures : [], r = [], a = t.motions;
  if (a && typeof a == "object" && !Array.isArray(a))
    for (const [u, h] of Object.entries(a))
      Array.isArray(h) && h.forEach((c, d) => {
        if (!c || typeof c != "object") return;
        const m = Qe(e.modelSource, c.file);
        m && r.push({ name: d === 0 ? u : `${u}_${d}`, url: m });
      });
  const n = [];
  if (Array.isArray(t.expressions))
    for (const u of t.expressions) {
      if (!u || typeof u != "object") continue;
      const h = u, c = Qe(e.modelSource, h.file), d = String(h.name ?? "") || fu(c);
      d && c && n.push({ name: d, url: c });
    }
  const o = Qe(e.modelSource, t.model ?? t.moc);
  if (!o) throw new TypeError(`Cubism 2 manifest has no model: ${e.modelSource}`);
  const l = Qe(e.modelSource, t.physics);
  return {
    mocUrl: o,
    textureUrls: i.map((u) => Qe(e.modelSource, u)).filter(Boolean),
    ...l ? { physicsUrl: l } : {},
    motions: r,
    expressions: n
  };
}, Et = /* @__PURE__ */ new WeakMap(), xu = (s) => {
  let e = Et.get(s);
  (!e || e.shader.isContextInvalidated) && (e = { references: 0, shader: ti(s) }, Et.set(s, e)), e.references += 1;
  const t = e;
  let i = !1;
  return () => {
    i || (i = !0, t.references -= 1, !(t.references > 0) && (Et.get(s) === t && Et.delete(s), ct(s, t.shader)));
  };
}, Gr = (s, e) => {
  const t = s.release.bind(s), i = s instanceof yt ? {
    setRendererLighting: s.setUnityLighting.bind(s),
    loadRendererMultiplyTexture: s.loadUnityMultiplyTexture.bind(s),
    clearRendererMultiplyTexture: s.clearUnityMultiplyTexture.bind(s)
  } : null;
  let r = !1;
  const a = /* @__PURE__ */ new Map();
  return new Proxy(s, {
    get(n, o) {
      if (i && Object.hasOwn(i, o)) return Reflect.get(i, o);
      if (o === "release" || o === "dispose")
        return () => {
          if (!r) {
            r = !0;
            try {
              t();
            } finally {
              e?.();
            }
          }
        };
      const l = Reflect.get(n, o, n);
      if (typeof l != "function") return l;
      const u = a.get(o);
      if (u?.original === l) return u.bound;
      const h = l.bind(n);
      return a.set(o, { original: l, bound: h }), h;
    }
  });
}, hn = async (s) => {
  Re(s.signal);
  const e = Tl(s.resources);
  if (s.descriptor.version === 2) {
    await Wi(s.signal);
    const r = await yu(s), a = await Ki.create({
      gl: s.gl,
      signal: s.signal,
      mocUrl: r.mocUrl,
      textureUrls: [...r.textureUrls],
      ...r.physicsUrl ? { physicsUrl: r.physicsUrl } : {},
      ...s.descriptor.pixelsPerUnit ? { pixelsPerUnit: s.descriptor.pixelsPerUnit } : {},
      ...s.descriptor.canvasWorldHeight ? { canvasWorldHeight: s.descriptor.canvasWorldHeight } : {},
      physicsEnabled: s.descriptor.physicsEnabled !== !1,
      resourceLoader: e
    });
    if (!a) throw new Error(`Cubism 2 model could not be created for ${s.target}`);
    try {
      return Re(s.signal), a.registerCatalog([...r.motions], [...r.expressions]), Gr(a);
    } catch (n) {
      throw a.release(), n;
    }
  }
  await Yi(s.signal);
  const t = xu(s.gl);
  let i;
  try {
    return i = await yt.create({
      gl: s.gl,
      modelUrl: s.descriptor.modelSource,
      textureVariants: s.descriptor.textureVariants,
      allowLossyTextureVariants: s.allowLossyTextureVariants === !0,
      signal: s.signal,
      ...s.descriptor.defaultMotionName ? { defaultMotionName: s.descriptor.defaultMotionName } : {},
      maskBufferSize: s.descriptor.maskBufferSize ?? 1024,
      anisotropy: s.descriptor.anisotropy ?? 1,
      physics: s.descriptor.physicsEnabled !== !1,
      breath: s.descriptor.breathEnabled === !0,
      motionSync: s.descriptor.motionSync,
      resourceLoader: e
    }), Re(s.signal), Gr(i, t);
  } catch (r) {
    try {
      i?.release();
    } finally {
      t();
    }
    throw r;
  }
}, bu = (s) => typeof requestAnimationFrame == "function" ? requestAnimationFrame(s) : Number(setTimeout(() => s(performance.now()), 16)), Yr = (s) => {
  typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(s) : clearTimeout(s);
}, Su = (s) => {
  const e = s.getContext("webgl2", {
    alpha: !0,
    antialias: !0,
    depth: !1,
    premultipliedAlpha: !0,
    powerPreference: "high-performance",
    stencil: !1
  });
  if (!e) throw new Error("Cubism canvas rendering requires WebGL2");
  return e;
}, Cu = (s) => {
  const e = s.getContext("2d", { alpha: !0 });
  if (!e) throw new Error("Cubism canvas rendering requires a 2D presentation context");
  return e;
}, Mu = (s, e, t = 2e3) => {
  if (Re(e), s.isContextLost())
    return Promise.reject(new Error("Cubism WebGL context was lost during first-frame preparation"));
  let i = null;
  try {
    i = s.fenceSync(s.SYNC_GPU_COMMANDS_COMPLETE, 0);
  } catch {
  }
  if (s.flush(), !i)
    return Re(e), s.finish(), Promise.resolve();
  const r = performance.now();
  return new Promise((a, n) => {
    let o = null, l = !1;
    const u = () => {
      o !== null && clearTimeout(o), e.removeEventListener("abort", c), s.deleteSync(i);
    }, h = (m) => {
      l || (l = !0, u(), m === void 0 ? a() : n(m));
    }, c = () => h(un(e)), d = () => {
      if (e.aborted) {
        c();
        return;
      }
      if (s.isContextLost()) {
        h(new Error("Cubism WebGL context was lost during first-frame preparation"));
        return;
      }
      const m = s.clientWaitSync(i, 0, 0);
      if (m === s.ALREADY_SIGNALED || m === s.CONDITION_SATISFIED) {
        h();
        return;
      }
      if (m === s.WAIT_FAILED || performance.now() - r >= t) {
        try {
          s.finish(), h();
        } catch (g) {
          h(g);
        }
        return;
      }
      o = setTimeout(d, 4);
    };
    e.addEventListener("abort", c, { once: !0 }), d();
  });
};
class vu {
  canvas = null;
  gl = null;
  references = 0;
  pendingPreparations = 0;
  preparing = !1;
  preparationQueue = Promise.resolve();
  acquire() {
    if (!this.gl || this.gl.isContextLost() || !this.canvas) {
      const i = document.createElement("canvas");
      i.width = 1, i.height = 1, this.canvas = i, this.gl = Su(i);
    }
    this.references += 1;
    const e = this.gl;
    let t = !1;
    return {
      gl: e,
      release: () => {
        t || (t = !0, this.references = Math.max(0, this.references - 1), this.teardownIfIdle());
      }
    };
  }
  get canDrawSynchronously() {
    return !this.preparing;
  }
  drawingCanvas(e, t, i) {
    if (e !== this.gl || !this.canvas || e.isContextLost())
      throw new Error("Cubism shared WebGL context is unavailable");
    return this.canvas.width < t && (this.canvas.width = t), this.canvas.height < i && (this.canvas.height = i), this.canvas;
  }
  prepareFirstFrame(e, t, i, r) {
    this.pendingPreparations += 1;
    const a = this.preparationQueue.catch(() => {
    }).then(async () => {
      if (Re(t), e !== this.gl || e.isContextLost())
        throw new Error("Cubism shared WebGL context is unavailable");
      this.preparing = !0;
      try {
        i(), r(), await Mu(e, t), Re(t);
      } finally {
        this.preparing = !1;
      }
    });
    return this.preparationQueue = a.catch(() => {
    }).then(() => {
    }), a.finally(() => {
      this.pendingPreparations = Math.max(0, this.pendingPreparations - 1), this.teardownIfIdle();
    });
  }
  teardownIfIdle() {
    if (!(this.references > 0 || this.pendingPreparations > 0 || this.preparing)) {
      try {
        this.gl?.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {
      }
      this.canvas = null, this.gl = null;
    }
  }
}
class Ji {
  constructor(e, t, i, r, a, n, o, l, u) {
    this.pool = e, this.gl = t, this.display = i, this.model = r, this.signal = o, this.releaseContext = l, this.targetFrameInterval = u, this.element = a, this.format = n.version === 2 ? "cubism2" : "cubism3", this.source = n.modelSource, a.style.width = "100%", a.style.height = "100%", a.style.display = "block", this.resize(), r.primeInitialFrame(this.frame), r.setPaused(!0), this.resizeObserver = typeof ResizeObserver == "function" ? new ResizeObserver(() => {
      this.disposed || !this.isOperational || (this.resize(), this.draw());
    }) : null, this.resizeObserver?.observe(a);
  }
  pool;
  gl;
  display;
  model;
  signal;
  releaseContext;
  targetFrameInterval;
  format;
  source;
  element;
  mvp = new Fe();
  frame = { overrides: {} };
  previousTime = performance.now();
  accumulatedTime = 0;
  playback = new on();
  frameHandle = null;
  paused = !0;
  disposed = !1;
  selectedMotionName = "";
  selectedExpressionName = "";
  resizeObserver;
  static async create(e, t, i) {
    const r = t.createCanvas?.() ?? document.createElement("canvas"), a = Cu(r), n = i.acquire();
    let o;
    try {
      return o = await hn({
        ...e,
        gl: n.gl,
        allowLossyTextureVariants: t.allowLossyTextureVariants === !0
      }), new Ji(
        i,
        n.gl,
        a,
        o,
        r,
        e.descriptor,
        e.signal,
        n.release,
        1 / Math.max(1, t.targetFrameRate ?? 60)
      );
    } catch (l) {
      try {
        o?.release();
      } finally {
        n.release();
      }
      throw l;
    }
  }
  get isOperational() {
    return !this.disposed && !this.gl.isContextLost() && this.model.isOperational;
  }
  setPaused(e) {
    const t = !!e;
    this.paused !== t && (this.paused = t, this.model.setPaused(this.paused), this.previousTime = performance.now(), this.accumulatedTime = 0, this.paused ? (this.frameHandle !== null && Yr(this.frameHandle), this.frameHandle = null) : this.scheduleFrame());
  }
  setPlaybackSpeed(e) {
    this.playback.set(e, this.model);
  }
  prepareMotion(e) {
    return this.model.prepareMotion(e);
  }
  prepareExpression(e) {
    return this.model.prepareExpression(e);
  }
  async prepareFirstFrame() {
    this.resize(), await this.pool.prepareFirstFrame(
      this.gl,
      this.signal,
      () => this.draw(!1, !0),
      () => this.present()
    );
  }
  playMotion(e, t) {
    return this.selectedMotionName = e, this.model.playMotion(e, t);
  }
  /** Restore an authored motion after host transport seek/retry. */
  playMotionAt(e, t, i, r) {
    return this.selectedMotionName = e, this.model.playMotionAt(e, t, i, r);
  }
  playExpression(e, t) {
    return this.selectedExpressionName = e, this.model.playExpression(e, t);
  }
  playParameterLoopMotion(e, t) {
    return this.model.playParameterLoopMotion?.(e, t) ?? !1;
  }
  stopParameterLoopMotion(e) {
    this.model.stopParameterLoopMotion?.(e);
  }
  createSnapshot() {
    return "createSnapshot" in this.model ? this.model.createSnapshot() : void 0;
  }
  clearPausedRequests() {
    "clearPausedRequests" in this.model && this.model.clearPausedRequests();
  }
  restoreSnapshot(e) {
    if ("restoreSnapshot" in this.model) return this.model.restoreSnapshot(e);
  }
  restoreParameterLoopTimeline(e) {
    if ("restoreParameterLoopTimeline" in this.model) return this.model.restoreParameterLoopTimeline(e);
  }
  setEyeBlinkStopped(e, t = 0) {
    this.model.setEyeBlinkStopped?.(e, t);
  }
  applyPresentation(e) {
    this.frame.angleX = e.angle, this.frame.bodyAngleX = e.bodyAngle, this.frame.lookX = e.lookX, this.frame.lookY = e.lookY, this.element.style.opacity = String(Math.max(0, Math.min(1, qr(e.alpha, 1)))), this.setPaused(e.paused), this.setPlaybackSpeed(e.playbackSpeed);
    const t = e.motionName, i = e.expressionName;
    t && t !== this.selectedMotionName ? this.playMotion(t) : t || (this.selectedMotionName = ""), i && i !== this.selectedExpressionName ? this.playExpression(i) : i || (this.selectedExpressionName = "");
  }
  resetExpressionParameters() {
    this.model.resetExpressionParametersToDefault();
  }
  dispose() {
    if (!this.disposed) {
      this.disposed = !0, this.resizeObserver?.disconnect(), this.frameHandle !== null && Yr(this.frameHandle), this.frameHandle = null;
      try {
        this.model.release();
      } finally {
        this.releaseContext();
      }
    }
  }
  animate = (e) => {
    if (this.frameHandle = null, !this.isOperational || this.paused) return;
    const t = Math.max(0, Math.min(0.1, (e - this.previousTime) / 1e3));
    if (this.previousTime = e, this.accumulatedTime += t, !this.paused && this.accumulatedTime >= this.targetFrameInterval) {
      const i = this.accumulatedTime;
      this.accumulatedTime %= this.targetFrameInterval;
      for (const r of ln(i, this.playback.rate))
        this.model.update(r, this.frame);
      this.draw();
    }
    this.scheduleFrame();
  };
  scheduleFrame() {
    this.disposed || this.paused || this.frameHandle !== null || (this.frameHandle = bu(this.animate));
  }
  resize() {
    const e = Math.max(1, qr(globalThis.devicePixelRatio, 1)), t = Math.max(1, Math.round(this.element.clientWidth > 0 ? this.element.clientWidth * e : 300)), i = Math.max(1, Math.round(this.element.clientHeight > 0 ? this.element.clientHeight * e : 150));
    this.element.width !== t && (this.element.width = t), this.element.height !== i && (this.element.height = i);
    const r = this.model.drawableBounds(!0) ?? this.model.drawableBounds(!1) ?? this.model.canvasBounds(), a = Math.min(
      this.element.width / Math.max(1e-3, r.width),
      this.element.height / Math.max(1e-3, r.height)
    ), n = 2 * a / this.element.width, o = 2 * a / this.element.height, l = r.x + r.width / 2, u = r.y + r.height / 2;
    this.mvp.set(n, 0, 0, -l * n, 0, o, 0, -u * o, 0, 0, 1, 0, 0, 0, 0, 1);
  }
  draw(e = !0, t = !1) {
    !this.isOperational || !t && !this.pool.canDrawSynchronously || (this.pool.drawingCanvas(this.gl, this.element.width, this.element.height), this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null), this.gl.viewport(0, 0, this.element.width, this.element.height), this.gl.disable(this.gl.DEPTH_TEST), this.gl.disable(this.gl.SCISSOR_TEST), this.gl.disable(this.gl.STENCIL_TEST), this.gl.disable(this.gl.CULL_FACE), this.gl.colorMask(!0, !0, !0, !0), this.gl.depthMask(!1), this.gl.activeTexture(this.gl.TEXTURE0), this.gl.clearColor(0, 0, 0, 0), this.gl.clear(this.gl.COLOR_BUFFER_BIT), this.gl.bindVertexArray(null), this.model.draw(this.mvp, null, [0, 0, this.element.width, this.element.height], [1, 1, 1, 1]), e && this.present());
  }
  present() {
    if (this.disposed || this.gl.isContextLost()) return;
    const e = this.pool.drawingCanvas(this.gl, this.element.width, this.element.height);
    this.display.clearRect(0, 0, this.element.width, this.element.height), this.display.drawImage(
      e,
      0,
      0,
      this.element.width,
      this.element.height,
      0,
      0,
      this.element.width,
      this.element.height
    );
  }
}
const Pu = (s) => {
  const e = s?.gl;
  if (!e || typeof e.createTexture != "function")
    throw new TypeError("Cubism renderer integration requires rendererContext.gl (WebGL2)");
  return e;
}, Du = (s = {}) => {
  const e = new vu();
  return br(s.runtime ?? {}), s.resourceCache && xl(s.resourceCache), {
    id: s.id?.trim() || "vega.cubism-web-runtime",
    async prepare(t, i) {
      br(s.runtime ?? {}), t === 2 ? await Wi(i) : await Yi(i);
    },
    create(t) {
      return Ji.create(t, s, e);
    },
    createForRenderer(t) {
      return hn({
        ...t,
        gl: Pu(t.rendererContext),
        allowLossyTextureVariants: s.allowLossyTextureVariants === !0,
        rendererContext: t.rendererContext
      });
    },
    disposeRendererModel(t) {
      const i = t;
      i.release ? i.release() : i.dispose?.();
    },
    getMouthParameterProfile(t) {
      const i = t.model, r = t.descriptor.version === 2 ? { open: "PARAM_MOUTH_OPEN_Y", form: "PARAM_MOUTH_FORM" } : { open: "ParamMouthOpenY", form: "ParamMouthForm" }, a = i.parameterRange?.(r.open);
      if (!a) return null;
      const n = i.parameterRange?.(r.form);
      return {
        mouthOpen: { id: r.open, ...a },
        ...n ? { mouthForm: { id: r.form, ...n } } : {}
      };
    }
  };
}, wu = Math.PI * 2;
function ve(s, e = 0) {
  const t = Number(s);
  return Number.isFinite(t) ? t : e;
}
function Wr(s, e = 0, t = 1) {
  return Math.max(e, Math.min(t, ve(s)));
}
function Hr(s, e, t, i = []) {
  const r = Array.isArray(s?.parameters) ? s.parameters : [], a = Array.isArray(s?.channelTimescales) ? s.channelTimescales : [1], n = Math.trunc(ve(s?.blendMode)), o = n === 1 || n === 2 ? n : 0;
  let l = 0;
  for (const u of r) {
    const h = String(u?.id || ""), c = ve(u?.duration);
    if (!h || c <= 0) continue;
    const d = t.parameterRange(h);
    if (!d) continue;
    const m = Math.max(0, Math.trunc(ve(u?.channel))), g = ve(a[m], 1), p = Math.trunc(ve(u?.direction, 2)), f = d.maximum - d.minimum;
    let y = d.minimum + Wr(u?.normalizedOrigin) * f, S = Wr(u?.normalizedRange) * f;
    p === 0 ? y - S < d.minimum ? (S = (y - d.minimum) * 0.5, y = d.minimum + S) : (S *= 0.5, y -= S) : p === 1 && (y + S > d.maximum ? (S = (d.maximum - y) * 0.5, y = d.maximum - S) : (S *= 0.5, y += S)), y - S < d.minimum ? S = y - d.minimum : y + S > d.maximum && (S = d.maximum - y);
    const x = Math.max(0, ve(e)) * g % c / c, b = y + S * Math.sin(x * wu), M = i[l];
    M ? (M.id = h, M.mode = o, M.value = b) : i.push({ id: h, mode: o, value: b }), l += 1;
  }
  return i.length = l, i;
}
class Bu {
  elapsedSeconds = 0;
  data;
  paused = !1;
  constructor(e = null) {
    this.data = e;
  }
  configure(e) {
    this.data = e ?? null, this.elapsedSeconds = 0;
  }
  reset() {
    this.elapsedSeconds = 0;
  }
  /** Mirrors CubismHarmonicMotionController Stop(0) / Play(0). */
  setPaused(e) {
    this.paused = !!e;
  }
  advance(e, t) {
    return this.paused || (this.elapsedSeconds += Math.max(0, ve(e))), Hr(this.data, this.elapsedSeconds, t);
  }
  current(e) {
    return Hr(this.data, this.elapsedSeconds, e);
  }
}
const Iu = 0.1, Tu = 1e-8;
function jr(s, e) {
  return Number.isFinite(s) ? s : e;
}
class Eu {
  scheduleRemainderSeconds = 0;
  updateElapsedSeconds = 0;
  reset() {
    this.scheduleRemainderSeconds = 0, this.updateElapsedSeconds = 0;
  }
  advance(e, t) {
    const i = Math.max(0, Math.min(Iu, jr(e, 0))), r = 1 / Math.max(1, jr(t, 45));
    if (this.scheduleRemainderSeconds += i, this.updateElapsedSeconds += i, this.scheduleRemainderSeconds + Tu < r) return null;
    this.scheduleRemainderSeconds = this.scheduleRemainderSeconds >= r ? this.scheduleRemainderSeconds % r : 0;
    const a = this.updateElapsedSeconds;
    return this.updateElapsedSeconds = 0, a;
  }
}
const le = (s, e = 0) => {
  const t = Number(s);
  return Number.isFinite(t) ? t : e;
}, $r = (s) => Math.max(1, Math.round(le(s, 1)));
function Lu(s, e, t) {
  const i = $r(s), r = $r(e), a = le(t.halfHeight), n = le(t.nearClip), o = le(t.farClip), l = le(t.modelScale);
  if (!(a > 0) || !(n > 0) || !(o > n) || !(l > 0))
    throw new RangeError("Cubism orthographic capture dimensions must be positive and finite");
  const u = i / r, h = le(t.cameraPosition[0]), c = le(t.cameraPosition[1]), d = le(t.cameraPosition[2]), m = le(t.modelPosition[0]), g = le(t.modelPosition[1]), p = le(t.modelPosition[2]), f = o - n;
  return {
    scaleX: l / (a * u),
    scaleY: l / a,
    // The capture view flips Z after worldToLocal. Cubism is explicitly
    // sorted and rendered without a depth buffer, but retain the authored
    // orthographic depth row for hosts that inspect the complete MVP.
    scaleZ: 2 * l / f,
    offsetX: (m - h) / (a * u),
    offsetY: (g - c) / a,
    offsetZ: (-2 * (d - p) - (o + n)) / f
  };
}
const Kr = 60, Au = 0.93, Lt = 40 / 7.5, Mi = 0.15, Ru = 1e-5, Fu = 0.75;
function Z(s, e = 0) {
  const t = Number(s);
  return Number.isFinite(t) ? t : e;
}
function Jr(s) {
  return Math.max(1, Math.round(Z(s, 1)));
}
function Vu(s) {
  const e = new Error(`Cubism model loading was aborted: ${s}`);
  return e.name = "AbortError", e;
}
class ku {
  canvas;
  gl;
  targetFrameRate;
  orthographicCapture;
  automaticFrameControl;
  frameClock = new Eu();
  harmonicMotion = new Bu();
  mvp = new Fe();
  onFrame;
  onContextLostCallback;
  onContextRestoredCallback;
  onError;
  model = null;
  loadOptions = null;
  currentModelBounds = null;
  partOpacityOverrides = /* @__PURE__ */ new Map();
  parameterOverrides = {};
  effectiveParameterOverrides = {};
  viewerParameterDefaults = /* @__PURE__ */ new Map();
  eyeBlinkParameterIds = [];
  standardBreathParameterId = null;
  focusTargetX = 0;
  focusTargetY = 0;
  focusX = 0;
  focusY = 0;
  loopMotionName = "";
  width = 1;
  height = 1;
  offsetX = 0;
  offsetY = 0;
  modelScale = 1;
  breathEnabled = !0;
  eyeBlinkEnabled = !0;
  poseFrozen = !1;
  clearColor = [0, 0, 0, 0];
  playback = new on();
  paused = !1;
  contextLost = !1;
  shaderContext = null;
  renderFaulted = !1;
  destroyed = !1;
  animationFrame = 0;
  previousFrameTime = 0;
  loadGeneration = 0;
  loadAbort = null;
  oneShotMotionPreview = null;
  autoIdleMotion = !0;
  recoveryState = null;
  constructor(e) {
    this.canvas = e.canvas, this.targetFrameRate = Math.max(1, Z(e.targetFrameRate, Kr)), this.orthographicCapture = e.orthographicCapture, this.automaticFrameControl = e.frameControl !== "manual", this.onFrame = e.onFrame, this.onContextLostCallback = e.onContextLost, this.onContextRestoredCallback = e.onContextRestored, this.onError = e.onError;
    const t = this.canvas.getContext("webgl2", {
      alpha: !0,
      antialias: !0,
      depth: !1,
      premultipliedAlpha: !0,
      powerPreference: "high-performance",
      preserveDrawingBuffer: !1,
      stencil: !1
    });
    if (!t) throw new Error("The Live2D model viewer requires WebGL2");
    this.gl = t, this.gl.clearColor(0, 0, 0, 0), this.acquireShaderContext(), this.canvas.addEventListener("webglcontextlost", this.handleContextLost, !1), this.canvas.addEventListener("webglcontextrestored", this.handleContextRestored, !1), this.previousFrameTime = performance.now(), this.automaticFrameControl && (this.animationFrame = requestAnimationFrame(this.animate));
  }
  get ready() {
    return !!this.model && !this.contextLost && !this.renderFaulted && !this.destroyed;
  }
  get isMotionPlaying() {
    return this.model?.isMotionPlaying ?? !1;
  }
  /** True while the requested motion is still loading or playing. */
  get isMotionBusy() {
    return this.model?.isMotionBusy ?? !1;
  }
  get motionNames() {
    return this.model ? [...this.model.motions.keys()] : [];
  }
  get expressionNames() {
    return this.model ? [...this.model.expressions.keys()] : [];
  }
  /** Stable load-time bounds used by hosts to compose a multi-model stage. */
  get modelBounds() {
    return this.currentModelBounds;
  }
  async load(e) {
    if (this.destroyed) throw new Error("A destroyed Cubism model viewer cannot load a model");
    if (e.signal?.aborted) throw Vu(e.modelUrl);
    const t = ++this.loadGeneration;
    this.loadAbort?.abort();
    const i = mt(e.signal);
    this.loadAbort = i, this.recoveryState = null, this.loadOptions = {
      ...e,
      ...e.textureVariants ? { textureVariants: rn(e.textureVariants) } : {}
    }, this.autoIdleMotion = e.autoIdleMotion ?? !0, this.renderFaulted = !1, this.releaseModel(), this.harmonicMotion.configure(e.harmonicMotion), this.frameClock.reset(), this.loopMotionName = "";
    const r = await yt.create({
      gl: this.gl,
      modelUrl: e.modelUrl,
      textureVariants: this.loadOptions.textureVariants,
      allowLossyTextureVariants: e.allowLossyTextureVariants === !0,
      defaultMotionName: e.defaultMotionName,
      maskBufferSize: e.maskBufferSize,
      anisotropy: e.anisotropy,
      physics: e.physics ?? !0,
      breath: !1,
      lighting: e.lighting ?? qt,
      signal: i.signal
    });
    if (this.destroyed || t !== this.loadGeneration || this.contextLost || e.signal?.aborted) {
      r.release();
      return;
    }
    this.model = r, this.cacheViewerChannelDefaults(r), r.setDefaultMotionRestartSuppressed(!this.autoIdleMotion), this.playback.apply(r), r.setEyeBlinkEnabled(this.eyeBlinkEnabled), r.setMotionClockFrozen(this.poseFrozen), r.setAnimationTimeFrozen(this.poseFrozen || this.paused), r.setPaused(this.paused), this.harmonicMotion.setPaused(this.paused || this.poseFrozen), this.autoIdleMotion && e.defaultMotionName && r.playMotion(e.defaultMotionName), e.defaultExpressionName && r.playExpression(e.defaultExpressionName), r.primeInitialFrame({
      overrides: this.effectiveParameterOverrides,
      blends: this.breathEnabled ? this.harmonicMotion.current(r) : []
    }), this.currentModelBounds = r.drawableBounds(!0) ?? r.drawableBounds(!1) ?? r.canvasBounds(), this.updateProjection(), this.render();
  }
  unload() {
    this.loadGeneration += 1, this.loadAbort?.abort(), this.loadAbort = null, this.loadOptions = null, this.recoveryState = null, this.releaseModel(), this.clear();
  }
  setSize(e, t) {
    const i = Jr(e), r = Jr(t);
    this.width === i && this.height === r || (this.width = i, this.height = r, this.canvas.width !== i && (this.canvas.width = i), this.canvas.height !== r && (this.canvas.height = r), this.gl.viewport(0, 0, i, r), this.updateProjection(), this.render());
  }
  setTransform(e) {
    this.offsetX = Z(e.offsetX, this.offsetX), this.offsetY = Z(e.offsetY, this.offsetY), this.modelScale = Math.max(1e-3, Z(e.scale, this.modelScale)), this.updateProjection(), this.render();
  }
  setPaused(e) {
    const t = !!e;
    this.paused !== t && (this.paused = t, t ? (this.model?.setAnimationTimeFrozen(!0), this.model?.setPaused(!0), this.harmonicMotion.setPaused(!0)) : (this.poseFrozen || this.harmonicMotion.setPaused(!1), this.model?.setPaused(!1), this.model?.setAnimationTimeFrozen(this.poseFrozen)), this.frameClock.reset(), this.previousFrameTime = performance.now());
  }
  /** Change the Unity-equivalent model update cadence without rebuilding it. */
  setTargetFrameRate(e) {
    const t = Math.max(1, Z(e, Kr));
    this.targetFrameRate !== t && (this.targetFrameRate = t, this.frameClock.reset(), this.previousFrameTime = performance.now());
  }
  /** Set authored motion and auto-blink speed without changing render cadence. */
  setPlaybackSpeed(e) {
    this.playback.set(e, this.model) && (this.frameClock.reset(), this.previousFrameTime = performance.now());
  }
  setBreathEnabled(e) {
    this.breathEnabled = !!e, this.refreshEffectiveParameterOverrides(), this.evaluateWithoutAdvancing();
  }
  setEyeBlinkEnabled(e) {
    this.eyeBlinkEnabled = !!e, this.model?.setEyeBlinkEnabled(this.eyeBlinkEnabled), this.refreshEffectiveParameterOverrides(), this.evaluateWithoutAdvancing();
  }
  /**
   * Pose mode: hold every authored and procedural animation channel still,
   * including physics, Cubism pose fades, blink, harmonic sway, and focus
   * integration. The stage continues drawing the same frozen frame.
   */
  setPoseFrozen(e) {
    const t = !!e;
    this.poseFrozen !== t && (this.poseFrozen = t, this.harmonicMotion.setPaused(t || this.paused), this.model?.setMotionClockFrozen(t), this.model?.setAnimationTimeFrozen(t || this.paused), t || (this.frameClock.reset(), this.previousFrameTime = performance.now()), this.evaluateWithoutAdvancing());
  }
  /** Opaque flat backdrop; null restores the transparent stage. */
  setBackgroundColor(e) {
    e ? this.clearColor = [e.r, e.g, e.b, 1] : this.clearColor = [0, 0, 0, 0], this.render();
  }
  setParameterOverrides(e) {
    this.parameterOverrides = { ...e }, this.refreshEffectiveParameterOverrides(), this.evaluateWithoutAdvancing();
  }
  setLookPosition(e, t = e) {
    this.focusTargetX = e == null ? 0 : Math.max(-1, Math.min(1, Z(e))), this.focusTargetY = t == null ? 0 : Math.max(-1, Math.min(1, Z(t)));
  }
  /**
   * Points the model from its projected head anchor towards a viewport client
   * position. The cached load-time drawable bounds keep the normalization
   * stable while motions deform individual drawables.
   */
  setLookAtClientPosition(e, t, i = null) {
    const r = this.modelBounds, a = this.canvas.getBoundingClientRect();
    if (!r || !Number.isFinite(e) || !Number.isFinite(t) || a.width <= 0 || a.height <= 0) {
      this.setLookPosition(null);
      return;
    }
    const n = Z(i?.x, r.x + r.width * 0.5), o = Z(i?.y, r.y + r.height * Fu), l = this.mvp.elements, u = l[0] * n + l[4] * o + l[12], h = l[1] * n + l[5] * o + l[13], c = a.left + (u + 1) * a.width / 2, d = a.top + (1 - h) * a.height / 2, m = Math.max(1, Math.abs(l[0]) * r.width * a.width / 4), g = Math.max(1, Math.abs(l[5]) * r.height * a.height / 4);
    let p = (e - c) / m, f = (d - t) / g;
    const y = Math.hypot(p, f);
    y > 1 && (p /= y, f /= y), this.setLookPosition(p, f);
  }
  parameters() {
    return this.model?.parameterValues() ?? [];
  }
  parts() {
    return this.model?.partValues() ?? [];
  }
  setPartOpacity(e, t) {
    if (!(!this.model || this.contextLost || this.renderFaulted))
      try {
        if (!Number.isFinite(t) || !this.parts().some((i) => i.id === e)) return;
        this.partOpacityOverrides.set(e, Math.max(0, Math.min(1, t))), this.model.setPartOpacity(e, t), this.evaluateWithoutAdvancing();
      } catch (i) {
        this.renderFaulted = !0, this.onError?.(i);
      }
  }
  /**
   * Re-render the stage at an integer supersampling factor, let the caller copy
   * the enlarged drawing buffer synchronously, then restore the live size. The
   * WebGL buffer is only readable inside the callback.
   */
  captureSupersampled(e, t) {
    if (!this.model || this.contextLost || this.renderFaulted || this.destroyed) return !1;
    const i = this.width, r = this.height, a = Math.max(1, Z(e, 1)), n = Math.max(1, Number(this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE)) || 4096), o = Math.min(a, n / Math.max(i, r));
    try {
      this.setSize(Math.round(i * o), Math.round(r * o));
      try {
        t(this.canvas);
      } catch {
        return !1;
      }
      return !0;
    } catch (l) {
      return this.renderFaulted = !0, this.onError?.(l), !1;
    } finally {
      try {
        this.setSize(i, r);
      } catch (l) {
        this.renderFaulted = !0, this.onError?.(l);
      }
    }
  }
  playMotion(e, t, i = {}) {
    const r = typeof t == "number" ? t : void 0;
    return (typeof t == "object" && t ? t : i).oneShot && (this.oneShotMotionPreview || (this.oneShotMotionPreview = {
      loopMotionName: this.loopMotionName
    }), this.parameterOverrides = {}, this.refreshEffectiveParameterOverrides(), this.loopMotionName = "", this.model?.setDefaultMotionRestartSuppressed(!0)), this.model?.playMotion(e, r) ?? !1;
  }
  /** Complete a scoped one-shot after its final frame has been observed. */
  finishMotionPreview() {
    const e = this.oneShotMotionPreview;
    e && (this.oneShotMotionPreview = null, this.model?.setDefaultMotionRestartSuppressed(!this.autoIdleMotion), this.loopMotionName = e.loopMotionName);
  }
  /** Restore an authored motion after host transport seek/retry. */
  playMotionAt(e, t, i, r) {
    return this.model?.playMotionAt(e, t, i, {
      loop: r?.loop ?? this.loopMotionName === e
    }) ?? !1;
  }
  prepareMotion(e) {
    return this.model?.prepareMotion(e) ?? Promise.resolve(!1);
  }
  stopMotions() {
    this.oneShotMotionPreview && this.finishMotionPreview(), this.loopMotionName = "", this.model?.stopMotions();
  }
  setLoopMotion(e) {
    this.loopMotionName = e && this.model?.hasMotion(e) ? e : "";
  }
  playExpression(e) {
    return this.model?.playExpression(e) ?? !1;
  }
  /** Advance model state without drawing, allowing a host to batch several viewers. */
  advanceFrame(e) {
    if (this.destroyed) return !1;
    const t = Math.max(0, Z(e)), i = this.poseFrozen ? !1 : this.advanceFocus(t), r = this.frameClock.advance(t, this.targetFrameRate);
    if (this.contextLost || this.renderFaulted) return !1;
    try {
      if (this.model && r != null)
        return this.updateModel(r), !this.paused && !this.poseFrozen && !this.oneShotMotionPreview && this.loopMotionName && !this.model.isMotionPlaying && this.model.playMotion(this.loopMotionName), !0;
      if (this.model && i)
        return this.updateModel(0), !0;
    } catch (a) {
      this.renderFaulted = !0, this.onError?.(a);
    }
    return !1;
  }
  /** Draw the current model state after a host-controlled batch update. */
  captureFrame(e = !0) {
    if (!this.model || this.contextLost || this.renderFaulted || this.destroyed) return !1;
    try {
      return this.render(), e && this.onFrame?.(), !0;
    } catch (t) {
      return this.renderFaulted = !0, this.onError?.(t), !1;
    }
  }
  renderNow() {
    this.evaluateWithoutAdvancing();
  }
  destroy() {
    this.destroyed || (this.destroyed = !0, this.loadGeneration += 1, this.loadAbort?.abort(), this.loadAbort = null, this.recoveryState = null, this.animationFrame && cancelAnimationFrame(this.animationFrame), this.animationFrame = 0, this.canvas.removeEventListener("webglcontextlost", this.handleContextLost, !1), this.canvas.removeEventListener("webglcontextrestored", this.handleContextRestored, !1), this.releaseModel(), this.releaseShaderContext(), this.gl.getExtension("WEBGL_lose_context")?.loseContext());
  }
  animate = (e) => {
    if (this.destroyed) return;
    const t = Math.max(0, (e - this.previousFrameTime) / 1e3);
    this.previousFrameTime = e, this.advanceFrame(t) && this.captureFrame(), this.animationFrame = requestAnimationFrame(this.animate);
  };
  updateModel(e) {
    const t = this.model;
    if (!t) return;
    const i = this.effectiveParameterOverrides;
    for (const r of ln(e, this.playback.rate)) {
      const a = this.poseFrozen ? 0 : r, n = this.breathEnabled && !this.poseFrozen ? this.harmonicMotion.advance(a, t) : [];
      t.update(a, {
        focusX: this.focusX,
        focusY: this.focusY,
        overrides: i,
        blends: n
      });
    }
  }
  evaluateWithoutAdvancing() {
    const e = this.model;
    if (!e || this.contextLost || this.renderFaulted) return;
    const t = this.breathEnabled && !this.poseFrozen ? this.harmonicMotion.current(e) : [];
    e.update(0, {
      focusX: this.focusX,
      focusY: this.focusY,
      overrides: this.effectiveParameterOverrides,
      blends: t
    }), this.render(), this.onFrame?.();
  }
  /** Analytic monotone smoothing with the existing focus speed and elapsed cap. */
  advanceFocus(e) {
    const t = this.focusX, i = this.focusY, r = Math.max(0, Math.min(0.1, Z(e)));
    if (r === 0) return !1;
    const a = this.focusTargetX - this.focusX, n = this.focusTargetY - this.focusY, o = Math.hypot(a, n);
    if (o === 0) return !1;
    const l = Lt * Mi, u = (o - l) / Lt;
    let h = o <= l ? o * Math.exp(-r / Mi) : r <= u ? o - Lt * r : l * Math.exp(-(r - u) / Mi);
    if (h <= Ru && (h = Math.max(0, o - Lt * r)), h === 0)
      return this.focusX = this.focusTargetX, this.focusY = this.focusTargetY, t !== this.focusX || i !== this.focusY;
    const d = Math.max(0, Math.min(o, o - h)) / o;
    return this.focusX = t + a * d, this.focusY = i + n * d, t !== this.focusX || i !== this.focusY;
  }
  updateProjection() {
    if (this.orthographicCapture) {
      const l = Lu(this.width, this.height, this.orthographicCapture);
      this.mvp.set(
        l.scaleX,
        0,
        0,
        l.offsetX,
        0,
        l.scaleY,
        0,
        l.offsetY,
        0,
        0,
        l.scaleZ,
        l.offsetZ,
        0,
        0,
        0,
        1
      );
      return;
    }
    const e = this.currentModelBounds;
    if (!e) return;
    const i = Math.min(this.width / e.width, this.height / e.height) * Au * this.modelScale, r = 2 * i / this.width, a = 2 * i / this.height, n = e.x + e.width * 0.5, o = e.y + e.height * 0.5;
    this.mvp.set(
      r,
      0,
      0,
      -n * r + this.offsetX,
      0,
      a,
      0,
      -o * a - this.offsetY,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    );
  }
  render() {
    const e = this.model;
    !e || this.contextLost || this.gl.isContextLost() || (this.clear(), this.gl.bindVertexArray(null), e.draw(this.mvp, null, [0, 0, this.width, this.height], [1, 1, 1, 1]));
  }
  clear() {
    if (this.contextLost || this.gl.isContextLost()) return;
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null), this.gl.disable(this.gl.SCISSOR_TEST), this.gl.colorMask(!0, !0, !0, !0);
    const [e, t, i, r] = this.clearColor;
    this.gl.clearColor(e, t, i, r), this.gl.clear(this.gl.COLOR_BUFFER_BIT);
  }
  releaseModel() {
    this.model?.release(), this.model = null, this.currentModelBounds = null, this.parameterOverrides = {}, this.partOpacityOverrides.clear(), this.effectiveParameterOverrides = {}, this.viewerParameterDefaults.clear(), this.eyeBlinkParameterIds = [], this.standardBreathParameterId = null, this.oneShotMotionPreview = null;
  }
  cacheViewerChannelDefaults(e) {
    const t = e.viewerChannelMetadata();
    this.eyeBlinkParameterIds = t.eyeBlinkParameterIds, this.standardBreathParameterId = t.standardBreathParameterId, this.viewerParameterDefaults.clear();
    const i = new Set(this.eyeBlinkParameterIds);
    this.standardBreathParameterId && i.add(this.standardBreathParameterId);
    for (const r of e.parameterValues()) {
      if (!i.has(r.id)) continue;
      const a = Math.min(r.minimum, r.maximum), n = Math.max(r.minimum, r.maximum), o = Math.max(a, Math.min(n, Z(r.defaultValue, a)));
      this.viewerParameterDefaults.set(r.id, { defaultValue: o, minimum: a, maximum: n });
    }
    this.refreshEffectiveParameterOverrides();
  }
  refreshEffectiveParameterOverrides() {
    const e = {};
    if (!this.eyeBlinkEnabled)
      for (const t of this.eyeBlinkParameterIds) {
        const i = this.viewerParameterDefaults.get(t);
        i && (e[t] = i.defaultValue);
      }
    if (!this.breathEnabled && this.standardBreathParameterId) {
      const t = this.viewerParameterDefaults.get(this.standardBreathParameterId);
      t && (e[this.standardBreathParameterId] = t.defaultValue);
    }
    this.effectiveParameterOverrides = Object.keys(e).length ? { ...e, ...this.parameterOverrides } : this.parameterOverrides;
  }
  acquireShaderContext() {
    this.shaderContext && !this.shaderContext.isContextInvalidated || (this.shaderContext = ti(this.gl));
  }
  releaseShaderContext() {
    this.shaderContext && (ct(this.gl, this.shaderContext), this.shaderContext = null);
  }
  handleContextLost = (e) => {
    e.preventDefault(), this.recoveryState = {
      parameters: { ...this.parameterOverrides },
      parts: this.parts().filter((t) => this.partOpacityOverrides.has(t.id)),
      loopMotionName: this.loopMotionName,
      pose: this.poseFrozen || this.paused ? { parameters: this.parameters(), parts: this.parts() } : null
    }, this.contextLost = !0, this.renderFaulted = !1, this.loadGeneration += 1, this.loadAbort?.abort(), this.loadAbort = null, this.releaseModel(), this.releaseShaderContext(), this.frameClock.reset(), this.onContextLostCallback?.();
  };
  handleContextRestored = () => {
    if (this.destroyed) return;
    this.acquireShaderContext(), this.contextLost = !1, this.renderFaulted = !1, this.previousFrameTime = performance.now(), this.frameClock.reset();
    const e = this.loadOptions;
    if (!e) return;
    const t = this.recoveryState;
    this.recoveryState = null;
    const i = this.load(e), r = this.loadGeneration;
    i.then(() => {
      if (!(this.destroyed || this.contextLost || r !== this.loadGeneration)) {
        if (t && this.model) {
          (this.poseFrozen || this.paused) && t.pose && this.model.setAnimationTimeFrozen(!0, t.pose), this.setParameterOverrides(t.parameters);
          for (const a of t.parts)
            this.partOpacityOverrides.set(a.id, a.opacity), this.model.setPartOpacity(a.id, a.opacity);
          this.setLoopMotion(t.loopMotionName), this.evaluateWithoutAdvancing();
        }
        this.onContextRestoredCallback?.();
      }
    }).catch((a) => {
      !this.destroyed && r === this.loadGeneration && this.onError?.(a);
    });
  };
}
export {
  yt as AdvCubismModel,
  Bu as AdvHarmonicMotionController,
  ku as CubismModelViewer,
  on as CubismViewerPlaybackState,
  qt as DEFAULT_UNITY_CUBISM_LIGHTING,
  Fe as Matrix4,
  Eu as UnityTargetFrameClock,
  ti as acquireCubismShaderContext,
  hn as createCubismWebGlModel,
  Du as createCubismWebRuntimeAdapter,
  ln as cubismPlaybackSteps,
  ct as releaseCubismShaderContext,
  Hl as supportsCubismTextureVariant
};
