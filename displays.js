"use strict";
// Windows positions are physical pixels. Scene resolution uses the display's
// logical size, preserving square pixels even when displays use different DPI.
function plan(displays, primary, mode = "auto") {
  const first = displays.find(d => d.id === primary) || displays[0];
  if (!first) return [];
  const all = [first, ...displays.filter(d => d !== first)];
  const selected = mode === "primary" ? [first] : all;
  const right = mode === "auto" && first.rect.width >= first.rect.height &&
    selected.find(d => d !== first && d.rect.x === first.rect.x + first.rect.width &&
      d.rect.height > d.rect.width && d.rect.y <= first.rect.y &&
      d.rect.y + d.rect.height >= first.rect.y + first.rect.height &&
      d.rect.width >= first.scaleFactor * 540 &&
      !selected.some(other => other !== first && other !== d &&
        other.rect.x < d.rect.x && other.rect.x+other.rect.width > first.rect.x &&
        other.rect.y < d.rect.y+d.rect.height && other.rect.y+other.rect.height > d.rect.y));
  return selected.filter(d => d !== right).map(d => {
    const r = d.rect, pair = d === first && right;
    const top = pair ? r.y - right.rect.y : 0;
    const bottom = pair ? right.rect.height - top : r.height;
    const full = r.width + (pair ? right.rect.width : 0);
    const scale = Math.min(d.scaleFactor, r.width/720, r.height/540);
    const layout = {x:r.x, y:r.y, px:r.width, py:r.height, full, top, bottom,
      width:Math.round(r.width/scale), height:Math.round(r.height/scale)};
    const floor = Math.round(layout.height * (d.workArea.y+d.workArea.height-d.bounds.y)/d.bounds.height);
    return {id:d.id, bounds:d.bounds, layout, floor, monitors:pair ? [d,right] : [d]};
  });
}
function localPoints(surface, points) {
  return points.filter(([x,y])=>surface.monitors.some(({rect:r})=>
    x>=r.x && x<r.x+r.width && y>=r.y && y<r.y+r.height))
    .map(([x,y,...rest])=>[x-surface.layout.x,y-surface.layout.y,...rest]);
}
module.exports={plan,localPoints};
