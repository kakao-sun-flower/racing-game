# 3D Car Racing Web Game

## Project Overview
Three.js 기반 3D 자동차 레이싱 웹게임 프로젝트

## Tech Stack
- **Renderer**: Three.js (WebGL)
- **Physics**: Cannon-es (cannon.js ES module fork)
- **Build**: Vite
- **Language**: TypeScript
- **UI Framework**: Vanilla TS + HTML/CSS (게임 HUD/메뉴)
- **Audio**: Web Audio API (Howler.js)
- **Input**: Keyboard + Gamepad API

## Project Structure
```
src/
├── core/           # 게임 루프, 씬 매니저, 이벤트 시스템
├── physics/        # 물리 엔진 래퍼, 차량 다이나믹스
├── vehicles/       # 차량 모델, 설정, 컨트롤러
├── tracks/         # 트랙/맵 데이터, 생성기
├── rendering/      # 렌더러, 셰이더, 후처리
├── ui/             # HUD, 메뉴, 게임 오버레이
├── audio/          # 사운드 매니저, 엔진 사운드
├── input/          # 키보드/게임패드 입력 처리
├── utils/          # 유틸리티, 수학 헬퍼
└── assets/         # 3D 모델, 텍스처, 사운드 파일
public/
├── models/         # GLTF/GLB 3D 모델
├── textures/       # 텍스처 이미지
└── sounds/         # 오디오 파일
```

## Conventions
- 모든 게임 오브젝트는 Entity-Component 패턴 사용
- 물리 시뮬레이션은 고정 타임스텝 (1/60s)
- 렌더링과 물리는 분리된 루프로 실행
- 에셋 로딩은 비동기 + 프로그레스 바
- 모든 수치는 SI 단위 (미터, 킬로그램, 초)

## Custom Agents
- `game-architect`: 게임 아키텍처 설계 및 핵심 시스템
- `3d-engine`: Three.js 렌더링, 씬, 카메라, 조명
- `physics-engine`: 물리 엔진, 차량 다이나믹스, 충돌
- `ui-hud`: 게임 UI, HUD, 메뉴 시스템
- `level-designer`: 트랙/맵 설계 및 환경 구성
- `shader-artist`: 커스텀 셰이더, 시각 효과
- `qa-tester`: 게임 테스트 및 품질 검증

## Custom Skills
- `/create-scene`: 새 게임 씬 스캐폴딩
- `/add-vehicle`: 차량 추가 (모델 + 물리)
- `/create-track`: 레이스 트랙 생성
- `/debug-render`: 렌더링 디버그
- `/perf-audit`: 성능 프로파일링 및 최적화
- `/build-game`: 게임 빌드 및 배포
