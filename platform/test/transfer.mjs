import assert from "node:assert/strict";
import { createExperiment } from "../js/experiment.js";
import { normalizeConfig } from "../js/models.js";
import { parseCoefficients, validateTransfer, transferFormula } from "../js/transfer.js";

assert.deepEqual(parseCoefficients("[2 3];"),[2,3]);
assert.deepEqual(parseCoefficients("[2e-2, -3, .5]"),[.02,-3,.5]);
for(const [num,den] of [[[],[1,1]],[[1],[0,1]],[[1,2,3],[1,1]],[[0],[1,1]],[[1],[1,Infinity]],[[1],[]]]) {
  assert.throws(()=>validateTransfer(num,den));
}
assert.throws(()=>parseCoefficients("[2 garbage]"));
const legacy=normalizeConfig("bath-temp",{order:3,K:.8,tau:40}).config;
assert.deepEqual(legacy.num,[.8]);
assert.deepEqual(legacy.den,[64000,4800,120,1]);
function response(num,den,time=1) {
  const exp=createExperiment("bath-temp",{num,den,theta:0,y0:0,qi:0});
  exp.setManualQi(1);
  for(let i=0;i<time/.02;i++) exp.step();
  return exp.snapshot().pv;
}
assert.ok(Math.abs(response([2,3],[1,4,5])-(.6+Math.exp(-2)*(-.6*Math.cos(1)+.8*Math.sin(1))))<1e-10);
assert.ok(Math.abs(response([1,1],[1,2])-(.5+.5*Math.exp(-2)))<1e-10);
assert.ok(Math.abs(response([1],[.0001,1])-1)<1e-10);
assert.ok(Math.abs(response([1],[1,0])-1)<1e-10);
const exp=createExperiment("bath-temp");
for(let i=0;i<1000;i++) exp.step();
assert.ok(Math.abs(exp.snapshot().pv-42)<1e-9);
assert.ok(exp.setBathTransfer("[2 3]","[1 4 5]").ok);
assert.equal(exp.time,0);
for(let i=0;i<1000;i++) exp.step();
assert.ok(Math.abs(exp.snapshot().pv-42)<1e-9);
exp.start();
assert.equal(exp.setBathTransfer([1],[1,1]).ok,false);
exp.pause();
const prior=exp.config;
assert.equal(exp.setBathTransfer([1],[0,1]).ok,false);
assert.deepEqual(exp.config,prior);
const html=transferFormula({num:[2,3],den:[1,4,5],theta:8});
assert.ok(html.includes("2s + 3") && html.includes("s<sup>2</sup> + 4s + 5") && html.includes("−8s"));
console.log("Polynomial model tests passed: parsing, rejection, migration, analytical step responses, direct term, stiff pole, integrator, equilibrium, reset and formula.");
