/** 实验注册表：大厅和路由只根据这里生成入口。 */
export const EXPERIMENTS = [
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
  {
    id: "temperature",
    kind: null,
    name: "温度控制",
    summary: "预留入口，首版尚未建设。",
    detail: "",
    available: false,
  },
  {
    id: "cascade",
    kind: null,
    name: "串级控制",
    summary: "预留入口，首版尚未建设。",
    detail: "",
    available: false,
  },
  {
    id: "bath-temp",
    kind: null,
    name: "凝固浴温度控制",
    summary: "预留入口，首版尚未建设。",
    detail: "",
    available: false,
  },
  {
    id: "bath-level",
    kind: null,
    name: "凝固浴液位控制",
    summary: "预留入口，首版尚未建设。",
    detail: "",
    available: false,
  },
];

export function findExperiment(id) {
  return EXPERIMENTS.find((item) => item.id === id) || null;
}
