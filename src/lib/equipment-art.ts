/** Illustrative types only: never infer exact specifications or inventory state. */
export type EquipmentArtKind = "controller" | "sensor" | "motor" | "instrument" | "prototype" | "power" | "component" | "storage";

export function equipmentArtKind(name: string, category: string): EquipmentArtKind {
  const item = name.toLowerCase();
  const group = category.toLowerCase();
  if (/multimeter|oscilloscope|logic analy[sz]er|instrument|caliper|meter\b/.test(item)) return "instrument";
  if (/motor driver|controller|arduino|esp32|raspberry pi|microcontroller|development board|pcb\b/.test(item)) return "controller";
  if (/sensor|ultrasonic|lidar|line.track|encoder|camera/.test(item)) return "sensor";
  if (/motor|servo|gear|actuator|wheel|tyre|tire|bearing/.test(item)) return "motor";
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

/** More specific, still illustrative silhouettes. Unknown devices retain their category artwork. */
export type ArtVariant = "wheel" | "led" | "uno" | "esp32" | "driver" | "infrared" | "servo" | "jumper" | "usb" | "multimeter" | "supply" | "cabinet" | "drawers" | "motor-rack" | "bins" | "instrument-case" | "repair-shelf";

export function equipmentArtVariant(name: string): ArtVariant | undefined {
  const n = name.toLowerCase();
  if (/\b(?:wheel|tyre|tire)s?\b/.test(n)) return "wheel";
  if (/\bleds?\b|light.emitting diode/.test(n)) return "led";
  if (/arduino|\buno\b/.test(n)) return "uno";
  if (/esp32|esp8266/.test(n)) return "esp32";
  if (/motor driver/.test(n)) return "driver";
  if (/\bir\b|infrared|line.track/.test(n)) return "infrared";
  if (/servo/.test(n)) return "servo";
  if (/jumper/.test(n)) return "jumper";
  if (/usb|programming cable/.test(n)) return "usb";
  if (/multimeter/.test(n)) return "multimeter";
  if (/power supply/.test(n)) return "supply";
}

export function storageArtVariant(name: string, code: string): ArtVariant {
  const n = name.toLowerCase();
  if (/controller|cabinet/.test(n)) return "cabinet";
  if (/sensor|drawer/.test(n)) return "drawers";
  if (/motor|servo|mechanical/.test(n)) return "motor-rack";
  if (/assembly|bin|project/.test(n)) return "bins";
  if (/instrument|case|locked/.test(n)) return "instrument-case";
  if (/repair|power|shelf/.test(n)) return "repair-shelf";
  const choices = ["cabinet", "drawers", "motor-rack", "bins", "instrument-case", "repair-shelf"] as const;
  return choices[Array.from(code).reduce((hash, ch) => (Math.imul(hash, 31) + ch.charCodeAt(0)) >>> 0, 0) % choices.length] ?? "cabinet";
}

export const VARIANT_LABEL: Record<ArtVariant, string> = {
  wheel: "ROBOT WHEEL", led: "LIGHT EMITTING DIODE",
  uno: "MICROCONTROLLER", esp32: "WIRELESS BOARD", driver: "MOTOR DRIVER",
  infrared: "OPTICAL SENSOR", servo: "SERVO ACTUATOR", jumper: "JUMPER LEADS",
  usb: "USB CONNECTION", multimeter: "DIGITAL METER", supply: "BENCH SUPPLY",
  cabinet: "CONTROLLER CABINET", drawers: "SENSOR DRAWERS", "motor-rack": "MOTION RACK",
  bins: "ASSEMBLY BINS", "instrument-case": "INSTRUMENT CASE", "repair-shelf": "REPAIR SHELF",
};
