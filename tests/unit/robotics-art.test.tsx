import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { equipmentArtKind } from "@/lib/equipment-art";
import { RoboticsArtwork, RobotArmScene } from "@/components/layout/RoboticsArtwork";
import { RobotActionIllustration } from "@/components/layout/RobotOperationFeedback";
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
