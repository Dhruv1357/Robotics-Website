import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DashboardPrinterDemo, DashboardPrinterScene } from "@/components/layout/DashboardPrinterDemo";
import { PRINT_GEOMETRY, printerIllustrationPose } from "@/lib/printer-illustration";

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
  it("returns to the same parked, completed scene after a bounded cycle",()=>{
    expect(printerIllustrationPose(1)).toEqual(printerIllustrationPose(0));
    expect(printerIllustrationPose(.12).layers.every(v=>v===0)).toBe(true);
    expect(printerIllustrationPose(.82).layers.every(v=>v===1)).toBe(true);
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
