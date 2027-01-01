import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DashboardPrinterDemo, DashboardPrinterScene } from "@/components/layout/DashboardPrinterDemo";
import { PRINT_GEOMETRY, ROBOT_MODEL_LAYERS, printerIllustrationPose, printedSegments } from "@/lib/printer-illustration";

describe("dashboard fabrication illustration",()=>{
  it("uses a distinct original printer scene with no accessory replay control",()=>{
    const html=renderToStaticMarkup(<DashboardPrinterDemo/>);
    expect(html).toContain('data-illustration="3d-printer"');
    expect(html).toContain("3D FABRICATION");
    expect(html).toContain("ILLUSTRATIVE");
    expect(html).not.toContain("<button");
    expect(html).not.toContain("Replay motion");
    expect(html).not.toContain("<linearGradient");
  });
  it("shows successive actual drawn layers, not a simulated operation status",()=>{
    const html=renderToStaticMarkup(<DashboardPrinterScene progress={.48}/>);
    expect(html).toContain('data-phase="printing"');
    expect(html.match(/data-print-layer=/g)!.length).toBeGreaterThan(1);
    expect(html.match(/data-print-layer=/g)!.length).toBeLessThan(PRINT_GEOMETRY.layerCount);
  });
  it("starts empty on load/replay and leaves the completed model on the bed",()=>{
    const initial=printerIllustrationPose(0), end=printerIllustrationPose(1);
    expect(initial.layers.every(v=>v===0)).toBe(true);
    expect(initial.phase).toBe("ready");
    expect(end.phase).toBe("complete");
    expect(end.layers.every(v=>v===1)).toBe(true);
    expect(end.x).toBe(initial.x);
    expect(end.y).toBe(initial.y);
    expect(printerIllustrationPose(.12).layers.every(v=>v===0)).toBe(true);
    expect(printerIllustrationPose(.84).layers.every(v=>v===1)).toBe(true);
    expect(renderToStaticMarkup(<DashboardPrinterScene/>)).not.toContain("data-print-layer=");
    expect(renderToStaticMarkup(<DashboardPrinterScene progress={1}/>).match(/data-print-layer=/g)).toHaveLength(PRINT_GEOMETRY.layerCount);
  });
  it("prints a robot head silhouette with eye and mouth gaps and a small antenna",()=>{
    expect(ROBOT_MODEL_LAYERS[4]).toHaveLength(2);
    expect(ROBOT_MODEL_LAYERS[6]).toHaveLength(3);
    expect(ROBOT_MODEL_LAYERS[9]![0]![1]-ROBOT_MODEL_LAYERS[9]![0]![0]).toBeLessThan(20);
    expect(printedSegments(6,1)).toHaveLength(3);
    expect(printedSegments(6,0)).toEqual([]);
    expect(printedSegments(6,.2).every(seg=>seg.x+seg.width<=PRINT_GEOMETRY.left+.2*(PRINT_GEOMETRY.right-PRINT_GEOMETRY.left))).toBe(true);
  });
  it("keeps the nozzle above the bed and layer travel within the frame",()=>{
    const g=PRINT_GEOMETRY;
    for(let i=0;i<=1000;i++){
      const p=printerIllustrationPose(i/1000);
      expect(p.x).toBeGreaterThanOrEqual(g.parkX);
      expect(p.x).toBeLessThanOrEqual(g.right);
      expect(p.y).toBeLessThanOrEqual(g.bedY-g.layerHeight);
      expect(p.layers.every(v=>v>=0&&v<=1)).toBe(true);
    }
  });
});
