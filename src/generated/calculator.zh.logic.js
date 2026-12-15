/* generated from Calculator.dc.html — do not edit by hand */
import { DCLogic } from '../dc/base';

class Component extends DCLogic {
  constructor(p) {
    super(p);
    this.state = { unlocked: false, showForm: false, err: '', lead: { name: '', email: '', phone: '', ok: false }, buyer: 'thai', useLoan: true, v: { price: 2500000, size: 30, rent: 11000, months: 11, cam: 40, agent: 1, mgmt: 0, repair: 5, sink: 600, furn: 0, buyfee: 0, ltv: 80, rate1: 3, rate2: 5.75, term: 30, age: 35, maxage: 65, income: 60000, bankfee: 3500, hold: 5, grow: 2, rentgrow: 2 } };
  }
  renderVals() {
    var self = this, st = this.state, v = st.v;
    var n = function (k) { var x = parseFloat(v[k]); return isFinite(x) ? x : 0; };
    var on = {};
    Object.keys(v).forEach(function (k) { on[k] = function (e) { var nv = Object.assign({}, self.state.v); nv[k] = e.target.value; self.setState({ v: nv }); }; });
    var locked = !st.unlocked, hide = { display: 'inline-block', filter: locked ? 'blur(10px)' : 'none', userSelect: locked ? 'none' : 'auto', transition: 'filter .6s' };
    var onLead = {};
    ['name', 'email', 'phone'].forEach(function (k) { onLead[k] = function (e) { var l = Object.assign({}, self.state.lead); l[k] = e.target.value; self.setState({ lead: l }); }; });
    onLead.ok = function (e) { var l = Object.assign({}, self.state.lead); l.ok = e.target.checked; self.setState({ lead: l }); };
    var submitLead = function (e) {
      e.preventDefault();
      var l = self.state.lead, err = '', d = (l.phone || '').replace(/\D/g, '');
      if ((l.name || '').trim().length < 2) err = '请填写您的姓名。';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((l.email || '').trim())) err = '请填写有效的邮箱地址。';
      else if (d.length < 8 || d.length > 15) err = '请填写带国家区号的电话号码。';
      else if (!l.ok) err = '请勾选同意，以便我们与您联系。';
      if (err) { self.setState({ err: err }); return; } if (self.state.checking) return; if (typeof window === 'undefined' || !window.upLeadCheck) { self.setState({ unlocked: true, showForm: false, err: '' }); return; } self.setState({ err: '', checking: true }); var hp = e && e.target && e.target.querySelector ? e.target.querySelector('input[name=website]') : null; window.upLeadCheck({ form: 'Calculator unlock', name: l.name, email: l.email, phone: l.phone, consent: !!l.ok, website: hp ? hp.value : '', details: JSON.stringify(self.state.v) }).then(function (r) { if (r.ok) self.setState({ unlocked: true, showForm: false, err: '', checking: false }); else self.setState({ err: r.message, checking: false }); });
    };
    var thb = function (x) { var s = Math.round(Math.abs(x)).toLocaleString('en-US'); return (x < 0 ? '−฿' : '฿') + s; };
    var pct = function (x) { return isFinite(x) ? (x * 100).toFixed(1) + '%' : '–'; };
    var price = n('price'), size = n('size'), rent = n('rent'), months = Math.min(12, Math.max(0, n('months')));
    var thaiCheap = st.buyer === 'thai' && price <= 7000000;
    // income tax on a year's rent
    var tax = function (gross) {
      if (gross <= 0) return 0;
      if (st.buyer === 'nonres') return gross * 0.15;
      var t = Math.max(0, gross * 0.7 - 60000), b = [[150000, 0], [300000, .05], [500000, .10], [750000, .15], [1000000, .20], [2000000, .25], [5000000, .30], [Infinity, .35]], prev = 0, sum = 0;
      for (var i = 0; i < b.length; i++) { var cap = b[i][0]; if (t > prev) sum += (Math.min(t, cap) - prev) * b[i][1]; prev = cap; }
      return sum;
    };
    var year = function (r) {
      var got = r * months, items = [
        ['物业费', n('cam') * size * 12], ['中介费', r * n('agent')], ['托管费', got * n('mgmt') / 100],
        ['维修、保险', got * n('repair') / 100], ['所得税', tax(got)]];
      var cost = items.reduce(function (a, c) { return a + c[1]; }, 0);
      return { got: got, items: items, cost: cost, noi: got - cost };
    };
    var y1 = year(rent);
    var loan = st.useLoan ? price * Math.min(100, n('ltv')) / 100 : 0;
    var mortFee = st.useLoan ? loan * (thaiCheap ? 0.0001 : 0.01) : 0;
    var oneOff = price * n('buyfee') / 100 + n('sink') * size + n('furn') + mortFee;
    var allIn = price + oneOff;
    var termY = Math.max(1, Math.min(n('term'), n('maxage') - n('age'))), m = Math.round(termY * 12);
    var annuity = function (P, rr, k) { return P <= 0 ? 0 : (rr > 0 ? P * rr / (1 - Math.pow(1 + rr, -k)) : P / k); };
    var r1 = n('rate1') / 100 / 12, r2 = n('rate2') / 100 / 12, promo = Math.min(36, m);
    var pmt1 = annuity(loan, r1, m);
    var balAt = function (P, rr, p, k) { return rr > 0 ? P * Math.pow(1 + rr, k) - p * (Math.pow(1 + rr, k) - 1) / rr : P - p * k; };
    var bal36 = Math.max(0, balAt(loan, r1, pmt1, promo));
    var pmt2 = m > promo ? annuity(bal36, r2, m - promo) : 0;
    var payYear = function (yi) { var s0 = yi * 12, t = 0; for (var mm = s0; mm < s0 + 12; mm++) { if (mm < promo) t += pmt1; else if (mm < m) t += pmt2; } return t; };
    var stamp = st.useLoan ? Math.min(10000, loan * 0.0005) : 0;
    oneOff += stamp + (st.useLoan ? n('bankfee') : 0);
    allIn = price + oneOff;
    var pmt = pmt1;
    var cashIn = price - loan + oneOff;
    var gross = price > 0 ? rent * 12 / price : NaN, net = allIn > 0 ? y1.noi / allIn : NaN;
    var cf1 = y1.noi - payYear(0), coc = cashIn > 0 ? cf1 / cashIn : NaN;
    var hold = Math.max(1, Math.round(n('hold'))), cum = 0;
    for (var k = 0; k < hold; k++) { cum += year(rent * Math.pow(1 + n('rentgrow') / 100, k)).noi - payYear(k); }
    var sale = price * Math.pow(1 + n('grow') / 100, hold);
    var sellCost = sale * ((hold < 5 ? 0.033 : 0.005) + 0.01 + 0.03);
    var km = Math.min(m, hold * 12), bal = loan > 0 ? (km <= promo ? balAt(loan, r1, pmt1, km) : (m > promo ? balAt(bal36, r2, pmt2, km - promo) : 0)) : 0;
    var profit = cum + (sale - sellCost - Math.max(0, bal)) - cashIn;
    var roi = cashIn > 0 ? profit / cashIn : NaN;
    var ann = isFinite(roi) && roi > -1 ? Math.pow(1 + roi, 1 / hold) - 1 : NaN;
    var inc = n('income'), share = inc > 0 ? pmt1 / inc : NaN, share2 = inc > 0 ? pmt2 / inc : NaN;
    var loanSummary = st.useLoan ? '贷款 ' + thb(loan) + '，期限 ' + termY + ' 年' + (termY < n('term') ? '（按年龄上限从 ' + n('term') + ' 年缩短）' : '') + '。月供约 ' + thb(pmt1) + '（第 1–3 年）' + (pmt2 ? '，之后约 ' + thb(pmt2) + '.' : '.') : '';
    var dsrLine = st.useLoan && isFinite(share) ? '约占您收入的 ' + (share * 100).toFixed(0) + '%（初期）' + (isFinite(share2) && pmt2 ? ', ' + (share2 * 100).toFixed(0) + '%（后期）' : '') + '。银行会根据您的收入、其他负债和自身标准决定贷款额度，实际可能更少。' : (st.useLoan ? '填写收入，即可查看月供占收入的比例。' : '');
    var dsrCss = { color: isFinite(share2) && Math.max(share, share2) > 0.4 ? '#E58A9E' : '#B9B7B2' };
    var max = Math.max(y1.got, 1);
    var costs = y1.items.map(function (c) { return { label: c[0], val: thb(c[1]), vcss: {}, bar: { display: 'block', height: '8px', width: Math.min(100, c[1] / max * 100).toFixed(1) + '%', background: '#B9B7B2', borderRadius: '8px' } }; });
    costs.push({ label: '到手收入', val: thb(y1.noi), vcss: hide, bar: { display: 'block', height: '8px', width: Math.max(0, Math.min(100, y1.noi / max * 100)).toFixed(1) + '%', background: '#8C1730', borderRadius: '8px' } });
    var bl = [['thai', '泰国买家'], ['foreign', '外国人，居住在泰国'], ['nonres', '外国人，居住在海外']];
    var buyers = bl.map(function (b) { var a = st.buyer === b[0]; return { label: b[1], pick: function () { self.setState({ buyer: b[0] }); }, css: { border: 0, borderRadius: '999px', height: '38px', padding: '0 16px', font: 'inherit', fontSize: '13px', cursor: 'pointer', background: a ? '#F4F1EC' : 'transparent', color: a ? '#0A0A0B' : '#B9B7B2' } }; });
    var notes = { thai: '按泰国税率计税，可扣除 30% 费用。泰国买家购买 700 万泰铢以下住房，至 2027 年 6 月 30 日抵押登记费为 0.01%。', foreign: '按泰国税率计税，可扣除 30% 费用。购房款须以外币从海外汇入，银行很少向外国人放贷。', nonres: '租金预扣 15% 税款。银行很少向居住在海外的买家放贷。' };
    return {
      v: v, on: on, locked: locked, hide: hide, showForm: st.showForm, lead: st.lead, onLead: onLead, submitLead: submitLead, err: st.err, hasErr: !!st.err,
      openForm: function () { self.setState({ showForm: true }); }, closeForm: function () { self.setState({ showForm: false, err: '' }); },
      loanSummary: loanSummary, dsrLine: dsrLine, dsrCss: dsrCss, termHint: '按 ' + termY + ' 年计算（已按年龄上限调整）',
      buyers: buyers, buyerNote: notes[st.buyer], useLoan: st.useLoan,
      noSubmit: function (e) { e.preventDefault(); },
      toggleLoan: function () { self.setState({ useLoan: !self.state.useLoan }); },
      loanLabel: st.useLoan ? '贷款购买' : '全款购买',
      loanBtn: { border: '1px solid #3A3A40', borderRadius: '999px', height: '36px', padding: '0 16px', font: 'inherit', fontSize: '13px', cursor: 'pointer', background: st.useLoan ? '#F4F1EC' : 'transparent', color: st.useLoan ? '#0A0A0B' : '#F4F1EC' },
      ltvHint: st.buyer === 'thai' ? '泰国央行允许最高 100%，有效期至 2027 年 6 月 30 日；具体由银行决定' : '外国人：多数银行不放贷，少数可贷约 50–60%',
      feeHint: 'XIM 填 0（开发商承担）。二手房：通常 1%' + (thaiCheap ? '，泰国买家且 700 万泰铢以下：0.005%' : ''),
      gross: pct(gross), net: pct(net), coc: st.useLoan ? pct(coc) : pct(net),
      cash: thb(cf1 / 12), cashSub: st.useLoan ? '第 1 年，扣除月供约 ' + thb(pmt1) + ' 后' : '第 1 年，按 12 个月平均',
      holdTxt: hold + (hold === 1 ? ' 年' : ' 年'),
      roi: isFinite(roi) ? (roi >= 0 ? '+' : '') + (roi * 100).toFixed(0) + '%' : '–',
      roiSub: (isFinite(ann) ? (ann * 100).toFixed(1) + '% 年化 · ' : '') + '盈利 ' + thb(profit) + '，投入 ' + thb(cashIn) + ' 自有资金',
      costs: costs,
      footnote: '全年出租 ' + months + ' 个月（共 12 个月）。卖出成本按 ' + (hold < 5 ? '3.3% 特别营业税（5 年内卖出）' : '0.5% 印花税（持有满 5 年）') + '、约 1% 预扣税和 3% 中介费计算。所有数字均为估算。'
    };
  }
}

export default Component;
