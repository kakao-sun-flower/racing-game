---
name: add-vehicle
description: 새로운 차량을 게임에 추가합니다. 3D 모델, 물리 바디, 컨트롤러, 차량 설정을 포함한 완전한 차량을 생성.
argument-hint: "[vehicle-name] [vehicle-type: sedan|suv|sport|truck]"
user-invocable: true
allowed-tools: Read, Grep, Glob, Bash, Write, Edit
---

# Add Vehicle Skill

새로운 차량을 게임에 추가합니다.

## 인자
- `$0`: 차량 이름 (예: Speedster, OffRoader)
- `$1`: 차량 타입 (sedan, suv, sport, truck) - 생략 시 sedan

## 작업 절차

1. 기존 차량 구현 패턴 확인 (`src/vehicles/` 디렉토리)
2. 차량 설정 파일 생성

### 차량 설정 구조
```typescript
interface VehicleConfig {
  name: string;
  type: 'sedan' | 'suv' | 'sport' | 'truck';
  model: {
    path: string;           // GLTF 모델 경로
    scale: number;
    wheelMeshNames: string[]; // 모델 내 휠 메시 이름
  };
  physics: {
    mass: number;           // kg
    maxEngineForce: number; // N
    maxBrakeForce: number;  // N
    maxSteerAngle: number;  // rad
    topSpeed: number;       // km/h
  };
  suspension: {
    stiffness: number;
    damping: number;
    restLength: number;
    maxTravel: number;
  };
  wheels: {
    radius: number;
    width: number;
    frictionSlip: number;
    rollInfluence: number;
    positions: {
      frontLeft: [number, number, number];
      frontRight: [number, number, number];
      rearLeft: [number, number, number];
      rearRight: [number, number, number];
    };
  };
  audio: {
    engineIdle: string;
    engineRevving: string;
    skid: string;
    horn: string;
  };
  camera: {
    followDistance: number;
    followHeight: number;
    lookAhead: number;
  };
}
```

### 차량 타입별 기본값
| 파라미터 | sedan | sport | suv | truck |
|---------|-------|-------|-----|-------|
| 질량(kg) | 1500 | 1200 | 2000 | 2500 |
| 최대출력(N) | 2000 | 3500 | 2500 | 2000 |
| 최고속도(km/h) | 200 | 280 | 180 | 160 |
| 조향각(rad) | 0.5 | 0.4 | 0.6 | 0.5 |
| 서스펜션 강성 | 30 | 50 | 25 | 20 |

### 생성할 파일
- `src/vehicles/configs/{vehicle-name}.ts` - 차량 설정
- `src/vehicles/{VehicleName}.ts` - 차량 클래스 (기존 베이스 클래스 확장)

3. 차량 레지스트리에 등록
4. 필요한 3D 모델/사운드 에셋 목록 출력
