---
name: create-track
description: 새로운 레이스 트랙을 생성합니다. 스플라인 경로, 도로 메시, 체크포인트, 환경 오브젝트를 포함한 완전한 트랙을 구성.
argument-hint: "[track-name] [difficulty: easy|medium|hard]"
user-invocable: true
allowed-tools: Read, Grep, Glob, Bash, Write, Edit
---

# Create Track Skill

새로운 레이스 트랙을 생성합니다.

## 인자
- `$0`: 트랙 이름 (예: CityCircuit, MountainPass)
- `$1`: 난이도 (easy, medium, hard) - 생략 시 medium

## 작업 절차

1. 기존 트랙 데이터 파일 확인 (`src/tracks/data/`)
2. 트랙 스플라인 포인트 정의

### 트랙 데이터 구조
```typescript
const trackData: TrackData = {
  name: "$0",
  difficulty: "$1",
  laps: 3,
  width: 12,  // 미터
  spline: [
    // Catmull-Rom 스플라인 제어점
    { position: [x, y, z], banking: 0, widthScale: 1.0 },
    // ...
  ],
  checkpoints: [
    { position: [x, y, z], rotation: [0, angle, 0], width: 14 },
    // ...
  ],
  startGrid: [
    // 출발 그리드 위치 (최대 8대)
    [x, y, z],
    // ...
  ],
  obstacles: [
    { type: 'barrier', position: [x, y, z], rotation: [0, 0, 0] },
    // ...
  ],
  environment: [
    { type: 'tree', position: [x, y, z], scale: 1.0 },
    { type: 'building', position: [x, y, z], scale: 1.0 },
    // ...
  ]
};
```

### 난이도별 설계 가이드
| 요소 | easy | medium | hard |
|------|------|--------|------|
| 커브 반경(최소) | 50m | 30m | 15m |
| 트랙 폭 | 14m | 12m | 10m |
| 고도 변화 | 거의 없음 | 완만 | 급경사 |
| 장애물 | 없음 | 일부 | 많음 |
| 직선 구간 비율 | 60% | 40% | 25% |

### 트랙 프리셋 패턴
- **Oval**: 단순 타원형 (초보자/테스트용)
- **Circuit**: 다양한 커브 조합 (일반 레이스)
- **Street**: 도심 거리 (90도 코너)
- **Mountain**: 산길 (헤어핀, 고도차)
- **Figure8**: 8자형 교차 트랙

### 생성할 파일
- `src/tracks/data/{track-name}.ts` - 트랙 데이터
- `src/tracks/{TrackName}Builder.ts` - 트랙 빌더 (필요 시)

3. 체크포인트 자동 배치 (스플라인 등간격)
4. 환경 오브젝트 스캐터링 (도로 양 옆)
5. 트랙 레지스트리에 등록
