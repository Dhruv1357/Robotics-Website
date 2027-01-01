import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { equipmentArtKind, equipmentArtVariant, storageArtVariant } from "@/lib/equipment-art";
import { RoboticsArtwork, RobotArmScene } from "@/components/layout/RoboticsArtwork";
import { RobotActionIllustration } from "@/components/layout/RobotOperationFeedback";
import { LabIllustration } from "@/components/layout/LabIllustration";
import { PICKUP_GEOMETRY, pickupPose } from "@/lib/robot-pickup";
import { PageLoading } from "@/components/layout/PageLoading";

describe("robotics visual identity", () => {
  it.each([
    ["Arduino Uno R3", "Controllers", "controller"],
    ["Motor driver module", "Motion & mechanical", "controller"],
    ["HC-SR04 distance sensor", "Sensors", "sensor"],
    ["SG90 micro servo", "Motion", "motor"],
    ["Digital multimeter", "Test instruments", "instrument"],
    ["Solderless breadboard", "Prototyping", "prototype"],
    ["Bench power supply", "Power", "power"],
    ["Miscellaneous fixture", "Other", "component"],
  ] as const)("maps %s to a generic schematic", (name, category, kind) => {
    expect(equipmentArtKind(name, category)).toBe(kind);
  });
  it("labels artwork as an illustration without an external image or equipment specification", () => {
    const html = renderToStaticMarkup(<RoboticsArtwork kind="controller" indicator="verified"/>);
    expect(html).toContain('data-robotics-kind="controller"');
    expect(html).toContain('data-indicator="verified"');
    expect(html).toContain("SCHEMATIC");
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain("<img");
  });
  it("clearly labels the robot arm as illustrative", () => {
    expect(renderToStaticMarkup(<RobotArmScene/>)).toContain("ILLUSTRATIVE");
  });
  it("uses different scan and transfer motions", () => {
    expect(renderToStaticMarkup(<RobotActionIllustration kind="transfer"/>)).toContain("robot-operation-art__carriage");
    expect(renderToStaticMarkup(<RobotActionIllustration kind="verify"/>)).toContain("robot-operation-art__scan");
  });
  it("shows actual route loading status without inventing a percentage", () => {
    const html=renderToStaticMarkup(<PageLoading title="Loading dashboard workspace..."/>);
    expect(html).toContain("Loading dashboard workspace...");
    expect(html).not.toContain("aria-valuenow");
  });
});

describe("record-specific robotics artwork", () => {
  it("renders thirteen distinct silhouettes for the current demo equipment", () => {
    const names = ["Arduino Uno R3", "ESP32 development board", "HC-SR04 distance sensor", "IR line-tracking module", "SG90 micro servo", "DC geared motor", "Solderless breadboard", "Jumper wire set", "USB-C programming cable", "Motor driver module", "Digital multimeter", "Digital oscilloscope", "Bench power supply"];
    const art = names.map(name => renderToStaticMarkup(<RoboticsArtwork kind={equipmentArtKind(name, "")} variant={equipmentArtVariant(name)}/>));
    expect(new Set(art).size).toBe(names.length);
    expect(new Set(art.map(html => html.match(/data-robotics-variant="([^"]+)"/)?.[1])).size).toBe(names.length);
  });
  it("renders six different storage arrangements", () => {
    const names = ["Controller cabinet", "Sensor drawers", "Motor and servo storage", "Project assembly bins", "Bench instruments", "Power and repair shelf"];
    const variants = names.map((name,i) => storageArtVariant(name,String(i)));
    expect(new Set(variants).size).toBe(6);
    expect(new Set(variants.map(variant => renderToStaticMarkup(<RoboticsArtwork kind="storage" variant={variant}/>))).size).toBe(6);
  });
  it("keeps a stable illustrative variant for unfamiliar storage records", () => {
    expect(storageArtVariant("Unknown", "A01")).toBe(storageArtVariant("Unknown", "A01"));
    expect(equipmentArtVariant("Unknown")).toBeUndefined();
  });
  it("preserves the public artwork while articulating all three rigid links and the gripper", () => {
    const html = renderToStaticMarkup(<LabIllustration id="test-arm"/>);
    for (const part of ["shoulder","elbow","wrist","tool","claw-left","claw-right"]) expect(html).toContain("lab-arm-"+part);
    expect(html).toContain("ARTICULATED ROBOTICS");
  });
});

describe("shared tabletop and matte arm finish", () => {
  it("uses exactly one continuous workbench for each illustration", () => {
    for (const html of [
      renderToStaticMarkup(<LabIllustration id="shared-test"/>),
      renderToStaticMarkup(<RobotArmScene pose={pickupPose("dashboard", .43)}/>),
      renderToStaticMarkup(<RobotActionIllustration kind="transfer"/>),
    ]) {
      expect(html.match(/data-workbench="shared"/g)).toHaveLength(1);
    }
  });
  it("keeps the arm material independent of its changing orientation", () => {
    const publicHtml = renderToStaticMarkup(<LabIllustration id="matte-test"/>);
    const dashboardHtml = renderToStaticMarkup(<RobotArmScene pose={pickupPose("dashboard",.43)}/>);
    for (const html of [publicHtml,dashboardHtml]) {
      expect(html).toContain('stroke="var(--arm-metal)"');
      expect(html).not.toContain("<linearGradient");
      expect(html).not.toMatch(/stroke="url\(#.*-(metal|edge)\)"/);
    }
    expect(publicHtml).toContain(`data-contact-y="${PICKUP_GEOMETRY.public.tableSurface}"`);
    expect(dashboardHtml).toContain(`data-contact-y="${PICKUP_GEOMETRY.dashboard.tableSurface}"`);
  });
});

describe("equipment-specific mechanical motion",()=>{
  it.each([
    ["Arduino Uno R3","pcb-current"],["ESP32 development board","wifi"],["Motor driver module","driver-pulse"],
    ["HC-SR04 distance sensor","sonar"],["IR line-tracking module","infrared-beam"],["SG90 micro servo","servo-sweep"],
    ["DC geared motor","motor-spin"],["Solderless breadboard","breadboard-flow"],["Jumper wire set","jumper-current"],
    ["USB-C programming cable","usb-packets"],["Digital multimeter","meter-dial"],["Digital oscilloscope","scope-wave"],
    ["Bench power supply","supply-knob"],["Rubber tyre","spin"],["LED 5mm","led-light"],
  ])("depicts %s with its own functional motion", (name,motion)=>{
    const html=renderToStaticMarkup(<RoboticsArtwork kind={equipmentArtKind(name,"")} variant={equipmentArtVariant(name)} indicator="verified"/>);
    expect(html).toContain(`data-art-motion="${motion}"`);
    expect(html).not.toContain("robotics-art__scan");
    expect(html).not.toMatch(/class="robotics-art__led"[^>]*data-art-motion/);
  });
  it.each([
    ["Controller cabinet","cabinet-left"],["Sensor drawers","drawer-slide"],["Motor and servo storage","rack-spin"],
    ["Project assembly bins","bin-lift"],["Bench instruments","case-lid"],["Power and repair shelf","repair-tool"],
  ])("animates %s according to its storage arrangement",(name,motion)=>{
    const html=renderToStaticMarkup(<RoboticsArtwork kind="storage" variant={storageArtVariant(name,"A1")} indicator="unknown"/>);
    expect(html).toContain(`data-art-motion="${motion}"`);
    expect(html).not.toContain("robotics-art__scan");
  });
});
