import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import type { TrackData } from '../core/types';

interface PhysicsWorldLike {
  addBody(body: CANNON.Body): void;
}

export class TrackBuilder {
  build(data: TrackData, scene: THREE.Scene, physicsWorld: PhysicsWorldLike): void {
    const curve = this.buildSpline(data);
    this.buildRoadMesh(curve, data.width, scene, physicsWorld);
    this.buildGuardrails(curve, data.width, scene, physicsWorld);
    this.buildCheckpointGates(data, scene);
    this.buildLaneMarkings(curve, data.width, scene);
    this.buildStartLine(data, curve, scene);
  }

  private buildSpline(data: TrackData): THREE.CatmullRomCurve3 {
    const points = data.spline.map(
      (sp) => new THREE.Vector3(sp.position[0], sp.position[1], sp.position[2]),
    );
    const curve = new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.5);
    return curve;
  }

  private buildRoadMesh(
    curve: THREE.CatmullRomCurve3,
    width: number,
    scene: THREE.Scene,
    physicsWorld: PhysicsWorldLike,
  ): void {
    const segments = 200;
    const halfWidth = width / 2;

    const vertices: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const point = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t).normalize();

      // Right vector: cross tangent with up
      const up = new THREE.Vector3(0, 1, 0);
      const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

      // Left and right edge positions
      const left = new THREE.Vector3().copy(point).addScaledVector(right, -halfWidth);
      const rightPt = new THREE.Vector3().copy(point).addScaledVector(right, halfWidth);

      // Raise slightly above ground to prevent z-fighting
      left.y += 0.01;
      rightPt.y += 0.01;

      vertices.push(left.x, left.y, left.z);
      vertices.push(rightPt.x, rightPt.y, rightPt.z);

      uvs.push(0, t);
      uvs.push(1, t);

      if (i < segments) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2);
        indices.push(base + 1, base + 3, base + 2);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
      color: 0x555555,
      roughness: 0.8,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.receiveShadow = true;
    scene.add(mesh);

    // Physics trimesh
    const posArray = geometry.getAttribute('position').array as Float32Array;
    const indexArray = geometry.getIndex()!.array as Uint16Array | Uint32Array;
    const trimesh = new CANNON.Trimesh(
      Array.from(posArray),
      Array.from(indexArray),
    );
    const body = new CANNON.Body({ mass: 0, type: CANNON.Body.STATIC });
    body.addShape(trimesh);
    physicsWorld.addBody(body);
  }

  private buildGuardrails(
    curve: THREE.CatmullRomCurve3,
    width: number,
    scene: THREE.Scene,
    physicsWorld: PhysicsWorldLike,
  ): void {
    const halfWidth = width / 2;
    const railHeight = 1.0;
    const railThickness = 0.3;

    // Use segments to create continuous wall sections
    // Every 5 segments = 1 physics body to keep count around ~40
    const totalSegments = 200;
    const groupSize = 5;
    const groupCount = Math.floor(totalSegments / groupSize);

    const railMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc });

    for (let g = 0; g < groupCount; g++) {
      const tStart = (g * groupSize) / totalSegments;
      const tEnd = ((g + 1) * groupSize) / totalSegments;
      const tMid = (tStart + tEnd) / 2;

      const startPoint = curve.getPointAt(tStart);
      const endPoint = curve.getPointAt(tEnd);
      const midPoint = curve.getPointAt(tMid);
      const tangent = curve.getTangentAt(tMid).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

      // Segment length
      const segLength = startPoint.distanceTo(endPoint);

      // Calculate yaw angle from tangent
      const angle = Math.atan2(tangent.x, tangent.z);

      // Left guardrail
      const leftCenter = new THREE.Vector3()
        .copy(midPoint)
        .addScaledVector(right, -(halfWidth + railThickness));
      leftCenter.y += railHeight / 2;

      const leftGeom = new THREE.BoxGeometry(railThickness, railHeight, segLength);
      const leftMesh = new THREE.Mesh(leftGeom, railMaterial);
      leftMesh.position.copy(leftCenter);
      leftMesh.rotation.y = angle;
      leftMesh.castShadow = true;
      scene.add(leftMesh);

      // Left physics body
      const leftShape = new CANNON.Box(
        new CANNON.Vec3(railThickness / 2, railHeight / 2, segLength / 2),
      );
      const leftBody = new CANNON.Body({ mass: 0, type: CANNON.Body.STATIC });
      leftBody.addShape(leftShape);
      leftBody.position.set(leftCenter.x, leftCenter.y, leftCenter.z);
      leftBody.quaternion.setFromEuler(0, angle, 0);
      physicsWorld.addBody(leftBody);

      // Right guardrail
      const rightCenter = new THREE.Vector3()
        .copy(midPoint)
        .addScaledVector(right, halfWidth + railThickness);
      rightCenter.y += railHeight / 2;

      const rightGeom = new THREE.BoxGeometry(railThickness, railHeight, segLength);
      const rightMesh = new THREE.Mesh(rightGeom, railMaterial);
      rightMesh.position.copy(rightCenter);
      rightMesh.rotation.y = angle;
      rightMesh.castShadow = true;
      scene.add(rightMesh);

      // Right physics body
      const rightShape = new CANNON.Box(
        new CANNON.Vec3(railThickness / 2, railHeight / 2, segLength / 2),
      );
      const rightBody = new CANNON.Body({ mass: 0, type: CANNON.Body.STATIC });
      rightBody.addShape(rightShape);
      rightBody.position.set(rightCenter.x, rightCenter.y, rightCenter.z);
      rightBody.quaternion.setFromEuler(0, angle, 0);
      physicsWorld.addBody(rightBody);
    }
  }

  private buildCheckpointGates(data: TrackData, scene: THREE.Scene): void {
    for (const cp of data.checkpoints) {
      const gateWidth = cp.width;
      const gateHeight = 3;
      const geometry = new THREE.PlaneGeometry(gateWidth, gateHeight);
      const material = new THREE.MeshStandardMaterial({
        color: 0x00ff00,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
        depthWrite: false,
      });

      const gate = new THREE.Mesh(geometry, material);
      gate.position.set(cp.position[0], gateHeight / 2, cp.position[2]);

      // Orient gate perpendicular to forward direction
      const forward = new THREE.Vector3(cp.forward[0], cp.forward[1], cp.forward[2]);
      const lookTarget = new THREE.Vector3()
        .copy(gate.position)
        .add(forward);
      gate.lookAt(lookTarget);

      scene.add(gate);
    }
  }

  private buildLaneMarkings(
    curve: THREE.CatmullRomCurve3,
    width: number,
    scene: THREE.Scene,
  ): void {
    const totalLength = curve.getLength();
    const halfWidth = width / 2;
    const dashSpacing = 8; // meters between dashes
    const dashCount = Math.floor(totalLength / dashSpacing);

    const dashGeometry = new THREE.PlaneGeometry(0.3, 2);
    dashGeometry.rotateX(-Math.PI / 2); // lay flat
    const dashMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.5,
    });

    // Center line dashes
    for (let i = 0; i < dashCount; i++) {
      const t = i / dashCount;
      const point = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t).normalize();

      const dash = new THREE.Mesh(dashGeometry, dashMaterial);
      dash.position.set(point.x, point.y + 0.02, point.z);

      // Orient along track direction
      const angle = Math.atan2(tangent.x, tangent.z);
      dash.rotation.y = angle;

      scene.add(dash);
    }

    // Edge lines (closely spaced dashes to appear continuous)
    const edgeDashGeometry = new THREE.PlaneGeometry(0.2, 1.5);
    edgeDashGeometry.rotateX(-Math.PI / 2);
    const edgeSpacing = 2;
    const edgeCount = Math.floor(totalLength / edgeSpacing);

    for (let i = 0; i < edgeCount; i++) {
      const t = i / edgeCount;
      const point = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const right = new THREE.Vector3().crossVectors(tangent, up).normalize();
      const angle = Math.atan2(tangent.x, tangent.z);

      // Left edge
      const leftPos = new THREE.Vector3()
        .copy(point)
        .addScaledVector(right, -(halfWidth - 0.3));
      const leftDash = new THREE.Mesh(edgeDashGeometry, dashMaterial);
      leftDash.position.set(leftPos.x, leftPos.y + 0.02, leftPos.z);
      leftDash.rotation.y = angle;
      scene.add(leftDash);

      // Right edge
      const rightPos = new THREE.Vector3()
        .copy(point)
        .addScaledVector(right, halfWidth - 0.3);
      const rightDash = new THREE.Mesh(edgeDashGeometry, dashMaterial);
      rightDash.position.set(rightPos.x, rightPos.y + 0.02, rightPos.z);
      rightDash.rotation.y = angle;
      scene.add(rightDash);
    }
  }

  private buildStartLine(
    data: TrackData,
    curve: THREE.CatmullRomCurve3,
    scene: THREE.Scene,
  ): void {
    const trackWidth = data.width;

    // Create checkerboard texture using canvas
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;

    const cols = 8;
    const rows = 2;
    const cellW = canvas.width / cols;
    const cellH = canvas.height / rows;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? '#ffffff' : '#111111';
        ctx.fillRect(col * cellW, row * cellH, cellW, cellH);
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;

    const startGeometry = new THREE.PlaneGeometry(trackWidth, 2);
    startGeometry.rotateX(-Math.PI / 2);
    const startMaterial = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.6,
    });

    const startLine = new THREE.Mesh(startGeometry, startMaterial);

    // Position at track start (t=0 on spline)
    const startPoint = curve.getPointAt(0);
    const startTangent = curve.getTangentAt(0).normalize();
    startLine.position.set(startPoint.x, startPoint.y + 0.02, startPoint.z);

    // Orient perpendicular to track direction
    const angle = Math.atan2(startTangent.x, startTangent.z);
    startLine.rotation.y = angle;

    scene.add(startLine);
  }
}
