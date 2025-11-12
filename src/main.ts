import { Application, Graphics } from "pixi.js";
import { drawGuides } from "./guides";

(async () => {
  const app = new Application();
  await app.init({ background: "#222", resizeTo: window });
  document.getElementById("pixi-container")!.appendChild(app.canvas);
  const addButton = document.getElementById("add-square") as HTMLButtonElement;
  const objects: Graphics[] = [];

  addButton.addEventListener("click", () => {
    const square = new Graphics()
      .beginFill(0xffff00)
      .drawRect(0, 0, 120, 120)
      .endFill();

    square.position.set(
      Math.random() * (app.renderer.width - 120),
      Math.random() * (app.renderer.height - 120)
    );

    app.stage.addChild(square);
    objects.push(square);

    // 1️⃣ Make the new square draggable against all existing ones
    makeDraggable(square, objects.filter((o) => o !== square), guides);

    // 2️⃣ Update all existing objects so they also detect guides against the new one
    for (const obj of objects) {
      if (obj !== square) {
        makeDraggable(obj, objects.filter((o) => o !== obj), guides);
      }
    }
  });


  // --- Create Guide Layer (for dotted lines) ---
  const guides = new Graphics();
  app.stage.addChild(guides);

  // --- Create two rectangles ---
  const rectA = new Graphics().beginFill(0xff5555).drawRect(0, 0, 120, 120).endFill();
  const rectB = new Graphics().beginFill(0x55ff55).drawRect(0, 0, 120, 120).endFill();
  // const rectC = new Graphics().beginFill(0x5555ff).drawRect(0, 0, 120, 120).endFill();

  rectA.position.set(300, 300);
  rectB.position.set(600, 300);
  // rectC.position.set(450, 450);

  app.stage.addChild(rectA, rectB);
  objects.push(rectA, rectB);

  // --- Enable dragging ---
  makeDraggable(rectA, [rectB], guides);
  makeDraggable(rectB, [rectA], guides);

  // --- Helper: Draggable + Guide logic ---
  function makeDraggable(shape: Graphics, others: Graphics[], guideLayer: Graphics) {
    shape.removeAllListeners();
    shape.eventMode = "static";
    shape.cursor = "pointer";

    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    shape.on("pointerdown", (e) => {
      dragging = true;
      const pos = e.data.global;
      offsetX = pos.x - shape.x;
      offsetY = pos.y - shape.y;
    });

    shape.on("pointerup", () => {
      dragging = false;
      guideLayer.clear();
    });

    shape.on("pointerupoutside", () => {
      dragging = false;
      guideLayer.clear();
    });

    shape.on("pointermove", (e) => {
      if (!dragging) return;
      const pos = e.data.global;
      shape.x = pos.x - offsetX;
      shape.y = pos.y - offsetY;

      // --- Check alignment ---
      guideLayer.clear();
      for (const other of others) {
        drawGuides(app, shape, other, guideLayer);
      }
    });
  }

})();
