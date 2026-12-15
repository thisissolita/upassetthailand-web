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
      if ((l.name || '').trim().length < 2) err = 'အမည်အပြည့်အစုံ ထည့်ပါ။';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((l.email || '').trim())) err = 'မှန်ကန်သော အီးမေးလ် ထည့်ပါ။';
      else if (d.length < 8 || d.length > 15) err = 'နိုင်ငံကုဒ်ပါ ဖုန်းနံပါတ် ထည့်ပါ။';
      else if (!l.ok) err = 'ကျွန်ုပ်တို့ ဆက်သွယ်နိုင်ရန် အမှန်ခြစ်ပါ။';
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
        ['ဘုံကြေး', n('cam') * size * 12], ['အကျိုးဆောင်ခ', r * n('agent')], ['စီမံခန့်ခွဲခ', got * n('mgmt') / 100],
        ['ပြုပြင်ခ၊ အာမခံ', got * n('repair') / 100], ['ဝင်ငွေခွန်', tax(got)]];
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
    var loanSummary = st.useLoan ? 'ချေးငွေ ' + thb(loan) + '၊ ကာလ ' + termY + ' နှစ်' + (termY < n('term') ? ' (' + n('term') + ' နှစ်မှ အသက်ကန့်သတ်ချက်ကြောင့် လျှော့ထားသည်)' : '') + '။ လစဉ်ပေးငွေ ခန့်မှန်း ' + thb(pmt1) + ' (1–3 နှစ်)' + (pmt2 ? '၊ ထို့နောက် ခန့်မှန်း ' + thb(pmt2) + '.' : '.') : '';
    var dsrLine = st.useLoan && isFinite(share) ? 'ဤသည်မှာ ' + (share * 100).toFixed(0) + '% သင့်ဝင်ငွေ၏ အစပိုင်း' + (isFinite(share2) && pmt2 ? ', ' + (share2 * 100).toFixed(0) + '% နောက်ပိုင်း' : '') + '။ ဘဏ်များက သင့်ဝင်ငွေ၊ အခြားအကြွေးနှင့် ၎င်းတို့၏ ကန့်သတ်ချက်အပေါ် မူတည်၍ ချေးငွေဆုံးဖြတ်သဖြင့် ပိုနည်းစွာ ကမ်းလှမ်းနိုင်သည်။' : (st.useLoan ? 'ပေးငွေက သင့်ဝင်ငွေ မည်မျှယူသည်ကို ကြည့်ရန် ဝင်ငွေထည့်ပါ။' : '');
    var dsrCss = { color: isFinite(share2) && Math.max(share, share2) > 0.4 ? '#E58A9E' : '#B9B7B2' };
    var max = Math.max(y1.got, 1);
    var costs = y1.items.map(function (c) { return { label: c[0], val: thb(c[1]), vcss: {}, bar: { display: 'block', height: '8px', width: Math.min(100, c[1] / max * 100).toFixed(1) + '%', background: '#B9B7B2', borderRadius: '8px' } }; });
    costs.push({ label: 'သင်ရရှိသည်', val: thb(y1.noi), vcss: hide, bar: { display: 'block', height: '8px', width: Math.max(0, Math.min(100, y1.noi / max * 100)).toFixed(1) + '%', background: '#8C1730', borderRadius: '8px' } });
    var bl = [['thai', 'ထိုင်းဝယ်သူ'], ['foreign', 'နိုင်ငံခြားသား၊ ထိုင်းတွင်နေထိုင်'], ['nonres', 'နိုင်ငံခြားသား၊ ပြည်ပတွင်နေထိုင်']];
    var buyers = bl.map(function (b) { var a = st.buyer === b[0]; return { label: b[1], pick: function () { self.setState({ buyer: b[0] }); }, css: { border: 0, borderRadius: '999px', height: '38px', padding: '0 16px', font: 'inherit', fontSize: '13px', cursor: 'pointer', background: a ? '#F4F1EC' : 'transparent', color: a ? '#0A0A0B' : '#B9B7B2' } }; });
    var notes = { thai: '30% နုတ်ယူပြီး ထိုင်းနှုန်းဖြင့် ဝင်ငွေခွန်။ ထိုင်းဝယ်သူများသည် 2027 ဇွန် 30 အထိ ฿7M အောက်အိမ်များအတွက် အပေါင်ခံမှတ်ပုံတင်ခ 0.01% ပေးရသည်။', foreign: '30% နုတ်ယူပြီး ထိုင်းနှုန်းဖြင့် ဝင်ငွေခွန်။ ဝယ်ယူရန်ငွေကို နိုင်ငံခြားမှ နိုင်ငံခြားငွေဖြင့် လွှဲရမည်ဖြစ်ပြီး ဘဏ်များက နိုင်ငံခြားသားများကို ချေးငွေ ခဲခဲယဉ်းယဉ်းသာ ပေးသည်။', nonres: 'ငှားရမ်းခမှ 15% အခွန်နုတ်ယူသည်။ ဘဏ်များက ပြည်ပတွင်နေသော ဝယ်သူများကို ချေးငွေ ခဲခဲယဉ်းယဉ်းသာ ပေးသည်။' };
    return {
      v: v, on: on, locked: locked, hide: hide, showForm: st.showForm, lead: st.lead, onLead: onLead, submitLead: submitLead, err: st.err, hasErr: !!st.err,
      openForm: function () { self.setState({ showForm: true }); }, closeForm: function () { self.setState({ showForm: false, err: '' }); },
      loanSummary: loanSummary, dsrLine: dsrLine, dsrCss: dsrCss, termHint: '' + termY + ' နှစ်ဖြင့် တွက်သည် (အသက်ကန့်သတ်ချက်အရ)',
      buyers: buyers, buyerNote: notes[st.buyer], useLoan: st.useLoan,
      noSubmit: function (e) { e.preventDefault(); },
      toggleLoan: function () { self.setState({ useLoan: !self.state.useLoan }); },
      loanLabel: st.useLoan ? 'ချေးငွေဖြင့်' : 'ငွေသားဖြင့်',
      loanBtn: { border: '1px solid #3A3A40', borderRadius: '999px', height: '36px', padding: '0 16px', font: 'inherit', fontSize: '13px', cursor: 'pointer', background: st.useLoan ? '#F4F1EC' : 'transparent', color: st.useLoan ? '#0A0A0B' : '#F4F1EC' },
      ltvHint: st.buyer === 'thai' ? 'ထိုင်းဗဟိုဘဏ်က 2027 ဇွန် 30 အထိ 100% အထိ ခွင့်ပြုသည်၊ သင့်ဘဏ်က ဆုံးဖြတ်သည်' : 'နိုင်ငံခြားသားများ- ဘဏ်အများစု မချေးပါ၊ အချို့က 50–60% ခန့် ချေးသည်',
      feeHint: 'XIM တွင် 0 (ဆောက်လုပ်ရေးကုမ္ပဏီက ပေးသည်)။ ပြန်ရောင်းအခန်း- များသောအားဖြင့် 1%' + (thaiCheap ? '၊ ထိုင်းဝယ်သူ ฿7M အောက်- 0.005%' : ''),
      gross: pct(gross), net: pct(net), coc: st.useLoan ? pct(coc) : pct(net),
      cash: thb(cf1 / 12), cashSub: st.useLoan ? 'ပထမနှစ်၊ လစဉ် ချေးငွေပေးငွေ ခန့်မှန်း ' + thb(pmt1) + ' ပေးပြီးနောက်' : 'ပထမနှစ်၊ 12 လ ပျမ်းမျှ',
      holdTxt: hold + (hold === 1 ? ' နှစ်' : ' နှစ်'),
      roi: isFinite(roi) ? (roi >= 0 ? '+' : '') + (roi * 100).toFixed(0) + '%' : '–',
      roiSub: (isFinite(ann) ? (ann * 100).toFixed(1) + '% တစ်နှစ် · ' : '') + 'အမြတ် ' + thb(profit) + '၊ ထည့်ဝင်ငွေ ' + thb(cashIn) + ' (ကိုယ်ပိုင်ငွေ)',
      costs: costs,
      footnote: 'ငှားရမ်းထားသည် ' + months + ' လ (12 လအနက်)။ ရောင်းချကုန်ကျစရိတ်- ' + (hold < 5 ? '3.3% လုပ်ငန်းအထူးခွန် (5 နှစ်အတွင်းရောင်း)' : '0.5% တံဆိပ်ခေါင်းခွန် (5 နှစ်နှင့်အထက်ထိန်း)') + '၊ 1% ခန့် နုတ်ယူခွန်နှင့် 3% အကျိုးဆောင်ခ။ ကိန်းဂဏန်းအားလုံး ခန့်မှန်းချက်ဖြစ်သည်။'
    };
  }
}

export default Component;
