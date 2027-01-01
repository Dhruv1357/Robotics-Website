/** Illustrative types only: never infer exact specifications or inventory state. */
export type EquipmentArtKind = "controller" | "sensor" | "motor" | "instrument" | "prototype" | "power" | "component" | "storage";

export function equipmentArtKind(name: string, category: string): EquipmentArtKind {
  const item = name.toLowerCase();
  const group = category.toLowerCase();
  if (/multimeter|oscilloscope|logic analy[sz]er|instrument|caliper|meter\b/.test(item)) return "instrument";
  if (/motor driver|controller|arduino|esp32|raspberry pi|microcontroller|development board|pcb\b/.test(item)) return "controller";
  if (/sensor|ultrasonic|lidar|line.track|encoder|camera/.test(item)) return "sensor";
  if (/motor|servo|gear|actuator|wheel|bearing/.test(item)) return "motor";
  if (/breadboard|prototyp|resistor|capacitor|led\b/.test(item)) return "prototype";
  if (/power|battery|cable|wire|charger|connector|supply/.test(item)) return "power";
  if (/instrument|test equipment/.test(group)) return "instrument";
  if (/sensor/.test(group)) return "sensor";
  if (/controller|microcontroller/.test(group)) return "controller";
  if (/motion|mechanical|actuator/.test(group)) return "motor";
  if (/prototype|prototyp|electronics/.test(group)) return "prototype";
  if (/power|connectivity/.test(group)) return "power";
  return "component";
}

export const EQUIPMENT_ART_LABEL: Record<EquipmentArtKind, string> = {
  controller: "CONTROL BOARD", sensor: "SENSOR MODULE", motor: "ACTUATOR", instrument: "BENCH INSTRUMENT",
  prototype: "PROTOTYPING", power: "POWER & SIGNAL", component: "LAB COMPONENT", storage: "STORAGE MODULE",
};
