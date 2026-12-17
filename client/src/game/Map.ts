import { Application, Graphics, Container, FillGradient, Ticker } from 'pixi.js';

export class Map extends Container {
  private animatedElements: { graphic: Graphics; speed: number; offset: number; baseY?: number; baseAlpha?: number }[] = [];
  private time = 0;

  constructor() {
    super();

    const MAP_SIZE = 2000;

    const grassGradient = new FillGradient({
      type: 'linear',
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
      colorStops: [
        { offset: 0, color: '#56d147' },
        { offset: 0.5, color: '#3fb332' },
        { offset: 1, color: '#267d20' },
      ],
      textureSpace: 'local',
    });

    const base = new Graphics()
      .rect(0, 0, MAP_SIZE, MAP_SIZE)
      .fill(grassGradient);
    this.addChild(base);

    this.drawTerrainPatches(MAP_SIZE);
    this.drawRiver(MAP_SIZE);
    this.drawPathsAndPlaza(MAP_SIZE);
    this.drawBridge(640, 680, -0.65);
    this.drawBridge(1360, 1320, -0.65);
    this.populateNature(MAP_SIZE);

    this.drawCrystalCluster(420, 420, '#00f2fe');
    this.drawCrystalCluster(1580, 1580, '#ff4d94');
    this.drawCrystalCluster(1550, 450, '#ffd166');
    this.drawCrystalCluster(450, 1550, '#b5179e');

    this.drawVignetteAndBorder(MAP_SIZE);

    Ticker.shared.add(this.update, this);
  }

  private drawTerrainPatches(size: number): void {
    const patches = new Graphics();
    const colors = ['#64df54', '#36a32a', '#4ec93e', '#2d8a24'];

    for (let i = 0; i < 45; i++) {
      const x = ((i * 397) % (size - 300)) + 150;
      const y = ((i * 613) % (size - 300)) + 150;
      const rx = 80 + ((i * 47) % 140);
      const ry = 60 + ((i * 83) % 110);
      const color = colors[i % colors.length];

      patches.ellipse(x, y, rx, ry).fill({ color, alpha: 0.35 });
    }

    for (let x = 100; x < size; x += 100) {
      patches.moveTo(x, 0).lineTo(x, size);
    }
    for (let y = 100; y < size; y += 100) {
      patches.moveTo(0, y).lineTo(size, y);
    }
    patches.stroke({ width: 1.5, color: '#1b5e16', alpha: 0.14 });

    this.addChild(patches);
  }

  private drawRiver(size: number): void {
    const riverContainer = new Container();

    const bank = new Graphics();
    bank.moveTo(0, 320)
      .bezierCurveTo(500, 280, 650, 850, 1000, 1000)
      .bezierCurveTo(1350, 1150, 1500, 1720, size, 1680);
    bank.stroke({ width: 175, color: '#c2a878', cap: 'round' });

    const shallow = new Graphics();
    shallow.moveTo(0, 320)
      .bezierCurveTo(500, 280, 650, 850, 1000, 1000)
      .bezierCurveTo(1350, 1150, 1500, 1720, size, 1680);
    shallow.stroke({ width: 145, color: '#5ce1e6', cap: 'round' });

    const waterGradient = new FillGradient({
      type: 'linear',
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
      colorStops: [
        { offset: 0, color: '#00b4d8' },
        { offset: 0.5, color: '#0077b6' },
        { offset: 1, color: '#03045e' },
      ],
      textureSpace: 'local',
    });

    const deepWater = new Graphics();
    deepWater.moveTo(0, 320)
      .bezierCurveTo(500, 280, 650, 850, 1000, 1000)
      .bezierCurveTo(1350, 1150, 1500, 1720, size, 1680);
    deepWater.stroke({ width: 115, fill: waterGradient, cap: 'round' });

    riverContainer.addChild(bank, shallow, deepWater);

    for (let i = 1; i <= 14; i++) {
      const t = i / 15;
      const rx = t * size;
      const ry = 320 + t * (1680 - 320) + Math.sin(t * Math.PI * 2) * 110;

      const ripple = new Graphics()
        .roundRect(-25, -3, 50, 6, 3)
        .fill({ color: '#caf0f8', alpha: 0.55 });
      ripple.position.set(rx, ry);
      ripple.rotation = 0.65;

      riverContainer.addChild(ripple);
      this.animatedElements.push({
        graphic: ripple,
        speed: 1.8 + (i % 3) * 0.4,
        offset: i * 1.3,
        baseAlpha: 0.55,
      });
    }

    this.addChild(riverContainer);
  }

  private drawPathsAndPlaza(size: number): void {
    const center = size / 2;
    const roadLayer = new Graphics();

    roadLayer.moveTo(150, 1850).lineTo(1850, 150);
    roadLayer.moveTo(150, 150).lineTo(1850, 1850);
    roadLayer.stroke({ width: 95, color: '#8d775f', cap: 'round' });

    roadLayer.moveTo(150, 1850).lineTo(1850, 150);
    roadLayer.moveTo(150, 150).lineTo(1850, 1850);
    roadLayer.stroke({ width: 72, color: '#b8b0a2', cap: 'round' });

    roadLayer.circle(center, center, 230).fill('#7f786c');
    roadLayer.circle(center, center, 215).fill('#c4bdb0');
    roadLayer.circle(center, center, 200).stroke({ width: 4, color: '#8f8779' });

    roadLayer.circle(center, center, 110).fill('#a8a092');
    roadLayer.circle(center, center, 105).stroke({ width: 3, color: '#e0fbfc' });
    roadLayer.circle(center, center, 35).fill('#00b4d8').stroke({ width: 5, color: '#ffffff' });

    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 12) {
      const sx = center + Math.cos(angle) * 155;
      const sy = center + Math.sin(angle) * 155;
      roadLayer.roundRect(sx - 12, sy - 8, 24, 16, 5)
        .fill('#9c9486')
        .stroke({ width: 1.5, color: '#6e675c' });
    }

    this.addChild(roadLayer);
  }

  private drawBridge(x: number, y: number, rotation: number): void {
    const bridge = new Container();
    bridge.position.set(x, y);
    bridge.rotation = rotation;

    const g = new Graphics();
    g.roundRect(-95, -55, 190, 125, 12).fill({ color: '#000000', alpha: 0.25 });

    g.roundRect(-90, -60, 180, 120, 8)
      .fill('#9c6644')
      .stroke({ width: 4, color: '#432818' });

    for (let px = -75; px <= 75; px += 25) {
      g.moveTo(px, -58).lineTo(px, 58).stroke({ width: 2, color: '#582f0e' });
    }

    g.roundRect(-95, -68, 190, 16, 6).fill('#adb5bd').stroke({ width: 3, color: '#343a40' });
    g.roundRect(-95, 52, 190, 16, 6).fill('#adb5bd').stroke({ width: 3, color: '#343a40' });

    bridge.addChild(g);
    this.addChild(bridge);
  }

  private populateNature(size: number): void {
    const foliageContainer = new Container();

    const flowerColors = ['#ffbe0b', '#fb5607', '#ff006e', '#ffffff', '#8338ec'];
    const flowers = new Graphics();
    for (let i = 0; i < 180; i++) {
      const fx = ((i * 521) % (size - 120)) + 60;
      const fy = ((i * 887) % (size - 120)) + 60;
      if (Math.hypot(fx - size / 2, fy - size / 2) < 260) continue;

      const col = flowerColors[i % flowerColors.length];
      flowers.circle(fx, fy, 4).fill(col);
      flowers.circle(fx + 5, fy + 3, 3).fill(col);
    }
    foliageContainer.addChild(flowers);

    const treePositions: { x: number; y: number; scale: number; tint: string }[] = [];
    for (let i = 0; i < 65; i++) {
      const tx = ((i * 733 + 120) % (size - 200)) + 100;
      const ty = ((i * 419 + 180) % (size - 200)) + 100;

      const distCenter = Math.hypot(tx - size / 2, ty - size / 2);
      const onDiag1 = Math.abs(tx - ty) < 130;
      const onDiag2 = Math.abs(tx + ty - size) < 130;
      const riverY = 320 + (tx / size) * (1680 - 320) + Math.sin((tx / size) * Math.PI * 2) * 110;
      const onRiver = Math.abs(ty - riverY) < 140;

      if (distCenter < 280 || onDiag1 || onDiag2 || onRiver) continue;

      const palette = ['#2b9348', '#55a630', '#007f5f', '#80b918'];
      treePositions.push({
        x: tx,
        y: ty,
        scale: 0.85 + (i % 5) * 0.12,
        tint: palette[i % palette.length],
      });
    }

    treePositions.sort((a, b) => a.y - b.y);

    for (const pos of treePositions) {
      const tree = this.createTree(pos.x, pos.y, pos.scale, pos.tint);
      foliageContainer.addChild(tree);
    }

    this.addChild(foliageContainer);
  }

  private createTree(x: number, y: number, scale: number, leafColor: string): Container {
    const tree = new Container();
    tree.position.set(x, y);
    tree.scale.set(scale);

    const g = new Graphics();

    g.ellipse(12, 18, 42, 24).fill({ color: '#0b2909', alpha: 0.35 });

    g.roundRect(-8, -12, 16, 28, 5)
      .fill('#582f0e')
      .stroke({ width: 2.5, color: '#2b1504' });

    g.circle(-16, -24, 28).fill('#1b4332').stroke({ width: 3, color: '#081c15' });
    g.circle(18, -22, 26).fill('#1b4332').stroke({ width: 3, color: '#081c15' });
    g.circle(0, -34, 34).fill(leafColor).stroke({ width: 3, color: '#132a13' });

    g.circle(-8, -42, 18).fill({ color: '#b5e48c', alpha: 0.55 });

    tree.addChild(g);
    return tree;
  }

  private drawCrystalCluster(x: number, y: number, color: string): void {
    const cluster = new Container();
    cluster.position.set(x, y);

    const glow = new Graphics()
      .circle(0, 0, 75)
      .fill({ color, alpha: 0.22 });
    cluster.addChild(glow);

    this.animatedElements.push({
      graphic: glow,
      speed: 2.5,
      offset: x * 0.01,
      baseAlpha: 0.22,
    });

    const shards = new Graphics();
    const angles = [-0.45, 0, 0.42];
    const heights =;

    angles.forEach((ang, idx) => {
      const h = heights[idx];
      shards.save();
      shards.rotate(ang);
      shards.poly([0, -h, 14, -12, 0, 8, -14, -12])
        .fill(color)
        .stroke({ width: 2.5, color: '#ffffff' });
      shards.restore();
    });

    cluster.addChild(shards);
    this.addChild(cluster);
  }

  private drawVignetteAndBorder(size: number): void {
    const frame = new Graphics();

    frame.rect(0, 0, size, size)
      .stroke({ width: 48, color: '#091a08', alpha: 0.45 });

    frame.rect(0, 0, size, size)
      .stroke({ width: 10, color: '#1a1a1a' });

    frame.rect(14, 14, size - 28, size - 28)
      .stroke({ width: 2, color: '#e9c46a', alpha: 0.6 });

    this.addChild(frame);
  }

  private update(ticker: Ticker): void {
    this.time += ticker.deltaTime * 0.03;

    for (const item of this.animatedElements) {
      const wave = Math.sin(this.time * item.speed + item.offset);
      if (item.baseAlpha !== undefined) {
        item.graphic.alpha = item.baseAlpha + wave * 0.12;
      }
      item.graphic.scale.set(1 + wave * 0.05);
    }
  }

