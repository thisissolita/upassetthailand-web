// Minimal stand-in for the design canvas's DCLogic base class.
export class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; this._update = null; }
  setState(patch, cb) {
    const p = typeof patch === 'function' ? patch(this.state, this.props) : patch;
    this.state = Object.assign({}, this.state, p);
    if (this._update) this._update();
    if (cb) cb();
  }
  forceUpdate() { if (this._update) this._update(); }
}
