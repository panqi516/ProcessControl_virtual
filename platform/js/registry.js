/** 实验注册表：大厅和路由只根据这里生成入口。 */
export const BASIC_EXPERIMENTS = [
  {
    id: "single",
    kind: "single",
    name: "单容水槽 PID 控制",
    summary: "调节进水，控制槽内液位。",
    detail: "线性水阻模型，出流为 H/R，液位变化率为 (Qi − H/R) / A。",
    available: true,
  },
  {
    id: "series",
    kind: "series",
    name: "串联多容水槽 PID 控制",
    summary: "支持 2–10 槽，调节首槽进水，控制末槽液位。",
    detail: "各槽出流为 Hᵢ/R，上一级出流进入下一级；各槽共用截面积和水阻。调节首槽进水，控制末槽液位。",
    available: true,
  },
  {
    id: "interacting",
    kind: "interacting",
    name: "相互作用双容水槽 PID 控制",
    summary: "调节首槽进水，控制第二槽液位。",
    detail: "槽间流量为 (H₁ − H₂)/R₁，末槽出流为 H₂/R₂，允许反向流动。调节首槽进水，控制第二槽液位。",
    available: true,
  },
];

export const BATH_PROJECT = {
  id: "bath",
  name: "碳纤维凝固浴过程控制项目",
  available: true,
  kind: null,
};

export const BATH_LOOPS = [
  {
    id: "bath-temp",
    kind: "bath-temp",
    name: "凝固浴水槽温度控制",
    detail: "调节加热功率，控制凝固浴温度。",
    available: true,
    parent: "bath",
  },
  {
    id: "bath-conc",
    kind: null,
    name: "凝固浴进水浓度控制",
    detail: "凝固浴进水浓度控制回路。",
    available: true,
    parent: "bath",
  },
];

export function findExperiment(id) {
  if (id === BATH_PROJECT.id) return BATH_PROJECT;
  return BASIC_EXPERIMENTS.find((item) => item.id === id)
    || BATH_LOOPS.find((item) => item.id === id)
    || null;
}
