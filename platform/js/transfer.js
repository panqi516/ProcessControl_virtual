/** Polynomial transfer functions; coefficients are in descending powers. */
export function parseCoefficients(value) {
  if (Array.isArray(value)) return value.slice();
  let text = String(value).trim().replace(/;\s*$/, "");
  if (text.startsWith("[") && text.endsWith("]")) text = text.slice(1, -1).trim();
  if (!text) throw new Error("系数数组不能为空");
  const parts = text.split(/[\s,]+/);
  if (parts.some(x => !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(x))) throw new Error("请按 [2 3] 或 [2, 3] 输入有限数值");
  return parts.map(Number);
}
export function validateTransfer(num, den) {
  num = parseCoefficients(num); den = parseCoefficients(den);
  if (![...num, ...den].every(Number.isFinite)) throw new Error("系数必须是有限数值");
  while (num.length > 1 && num[0] === 0) num.shift();
  if (!den.length || den[0] === 0) throw new Error("分母首项系数不能为零");
  if (den.length < 2 || den.length > 9) throw new Error("分母阶数须为 1–8 阶");
  if (num.length > den.length) throw new Error("分子阶数不能高于分母阶数");
  if (num.every(x => x === 0)) throw new Error("分子不能全为零");
  return { num, den };
}
export function legacyTransfer(config) {
  let den = [1];
  for (let i=0; i<config.order; i++) {
    const next = Array(den.length+1).fill(0);
    den.forEach((x,j) => { next[j] += x*config.tau; next[j+1] += x; });
    den=next;
  }
  return {num:[config.K], den};
}
export function dcGain(config) {
  return config.num.at(-1) / config.den.at(-1);
}
function realization(config) {
  const n=config.den.length-1, lead=config.den[0];
  const a=config.den.slice(1).map(x=>x/lead).reverse();
  const b=Array(n+1-config.num.length).fill(0).concat(config.num).map(x=>x/lead).reverse();
  const D=b[n];
  const C=a.map((x,i)=>b[i]-D*x);
  const M=Array.from({length:n+1},()=>Array(n+1).fill(0));
  for(let i=0;i<n-1;i++) M[i][i+1]=1;
  a.forEach((x,i)=>M[n-1][i]=-x); M[n-1][n]=1;
  return {n,a,C,D,M};
}
function multiply(A,B) {
  return A.map(row=>B[0].map((_,j)=>row.reduce((sum,x,k)=>sum+x*B[k][j],0)));
}
function exponential(M,dt) {
  const n=M.length, norm=Math.max(...M.map(r=>r.reduce((s,x)=>s+Math.abs(x*dt),0)));
  const scaling=Math.max(0,Math.ceil(Math.log2(norm || 1)));
  const A=M.map(r=>r.map(x=>x*dt/2**scaling));
  let term=A.map((r,i)=>r.map((_,j)=>+(i===j))), sum=term.map(r=>r.slice());
  for(let k=1;k<=80;k++) {
    term=multiply(term,A).map(r=>r.map(x=>x/k));
    sum=sum.map((r,i)=>r.map((x,j)=>x+term[i][j]));
    if(Math.max(...term.flat().map(Math.abs))<1e-16) break;
  }
  for(let k=0;k<scaling;k++) sum=multiply(sum,sum);
  return sum;
}
const cache=new WeakMap();
export function initialTransferState(config) {
  const {n,a,C,D}=realization(config), x=Array(n).fill(0);
  if(a[0] && C[0]) x[0]=(config.y0-D*config.qi)/C[0];
  else {
    const i=C.findIndex(v=>v!==0);
    if(i>=0) x[i]=(config.y0-D*config.qi)/C[i];
  }
  return [...x,config.y0];
}
export function stepTransfer(config,state,u,dt) {
  let model=cache.get(config);
  if(!model || model.dt!==dt) {
    model={...realization(config),dt}; model.E=exponential(model.M,dt); cache.set(config,model);
  }
  const {n,E,C,D}=model, x=state.slice(0,n);
  const next=E.slice(0,n).map(row=>row.slice(0,n).reduce((sum,v,i)=>sum+v*x[i],row[n]*u));
  const y=C.reduce((sum,v,i)=>sum+v*next[i],D*u);
  if(![...next,y].every(Number.isFinite) || Math.abs(y)>1e12) throw new Error("对象响应发散，请检查模型系数或控制参数并重置");
  return [...next,y];
}
function polynomial(values) {
  const degree=values.length-1;
  const terms=[];
  values.forEach((value,i)=>{
    if(!value) return;
    const power=degree-i, magnitude=Math.abs(value);
    const number=power && magnitude===1 ? "" : String(Number(magnitude.toPrecision(8)));
    const variable=power ? `s${power>1?`<sup>${power}</sup>`:""}` : "";
    terms.push(`${terms.length?(value<0?" − ":" + "):(value<0?"−":"")}${number}${variable}`);
  });
  return terms.join("") || "0";
}
export function transferFormula(config) {
  return `<span>G(s) =</span><span class="tf-fraction"><span>${polynomial(config.num)}</span><span>${polynomial(config.den)}</span></span>${config.theta?`<span>e<sup>−${Number(config.theta)}s</sup></span>`:""}`;
}
