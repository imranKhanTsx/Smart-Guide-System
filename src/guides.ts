import { Application, Graphics } from "pixi.js";

function getEdges(shape: Graphics) {
  return {
    left: shape.x,
    right: shape.x + shape.width,
    top: shape.y,
    bottom: shape.y + shape.height,
    centerX: shape.x + shape.width / 2,
    centerY: shape.y + shape.height / 2,
  };
}

function drawDashedLine(
  g: Graphics,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  dash: number,
  gap: number
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  const steps = Math.floor(length / (dash + gap));
  const angle = Math.atan2(dy, dx);

  for (let i = 0; i < steps; i++) {
    const startX = x1 + Math.cos(angle) * (i * (dash + gap));
    const startY = y1 + Math.sin(angle) * (i * (dash + gap));
    const endX = startX + Math.cos(angle) * dash;
    const endY = startY + Math.sin(angle) * dash;

    g.moveTo(startX, startY);
    g.lineTo(endX, endY);
    g.stroke();
  }
}

export function drawGuides(app: Application, a: Graphics, b: Graphics, g: Graphics) {
  const aEdges = getEdges(a);
  const bEdges = getEdges(b);

  const tolerance = 5;
  const dash = 8;
  const gap = 6;

  g.lineStyle(1, 0xffffff, 0.6);

  let snapDX: number | null = null;
  let snapDY: number | null = null;

  // --- Vertical alignments (X direction) ---
  const verticalPairs: [number, number, string][] = [
    [aEdges.left, bEdges.left, "left-left"],
    [aEdges.right, bEdges.right, "right-right"],
    [aEdges.left, bEdges.right, "left-right"],
    [aEdges.right, bEdges.left, "right-left"],
    [aEdges.centerX, bEdges.centerX, "center-center-x"],
    // NEW cross alignments:
    [aEdges.centerX, bEdges.left, "center-left"],
    [aEdges.centerX, bEdges.right, "center-right"],
    [aEdges.left, bEdges.centerX, "left-center"],
    [aEdges.right, bEdges.centerX, "right-center"],
  ];

  for (const [ax, bx, type] of verticalPairs) {
    const diff = bx - ax;
    if (Math.abs(diff) < tolerance) {
      drawDashedLine(g, bx, 0, bx, app.screen.height, dash, gap);
      if (snapDX === null || Math.abs(diff) < Math.abs(snapDX)) {
        snapDX = diff; // choose the closest snap
      }
    }
  }

  // --- Horizontal alignments (Y direction) ---
  const horizontalPairs: [number, number, string][] = [
    [aEdges.top, bEdges.top, "top-top"],
    [aEdges.bottom, bEdges.bottom, "bottom-bottom"],
    [aEdges.top, bEdges.bottom, "top-bottom"],
    [aEdges.bottom, bEdges.top, "bottom-top"],
    [aEdges.centerY, bEdges.centerY, "center-center-y"],
    // NEW cross alignments:
    [aEdges.centerY, bEdges.top, "center-top"],
    [aEdges.centerY, bEdges.bottom, "center-bottom"],
    [aEdges.top, bEdges.centerY, "top-center"],
    [aEdges.bottom, bEdges.centerY, "bottom-center"],
  ];

  for (const [ay, by, type] of horizontalPairs) {
    const diff = by - ay;
    if (Math.abs(diff) < tolerance) {
      drawDashedLine(g, 0, by, app.screen.width, by, dash, gap);
      if (snapDY === null || Math.abs(diff) < Math.abs(snapDY)) {
        snapDY = diff;
      }
    }
  }

  // --- Apply only the strongest (closest) snap in each axis ---
  if (snapDX !== null) a.x += snapDX;
  if (snapDY !== null) a.y += snapDY;
}


