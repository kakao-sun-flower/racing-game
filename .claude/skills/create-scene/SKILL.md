---
name: create-scene
description: Three.js 게임 씬을 스캐폴딩합니다. 새로운 게임 씬(메인 메뉴, 레이스, 차고 등)을 생성할 때 사용.
argument-hint: "[scene-name] [scene-type: menu|race|garage]"
user-invocable: true
allowed-tools: Read, Grep, Glob, Bash, Write, Edit
---

# Create Scene Skill

새로운 게임 씬을 스캐폴딩합니다.

## 인자
- `$0`: 씬 이름 (예: MainMenu, RaceScene, GarageScene)
- `$1`: 씬 타입 (menu, race, garage) - 생략 시 기본 씬

## 작업 절차

1. 먼저 `src/core/SceneManager.ts`와 기존 씬 파일들을 확인하여 현재 패턴을 파악
2. 씬 이름: `$0` (미지정 시 사용자에게 질문)
3. 씬 타입: `$1`

### 생성할 파일
- `src/scenes/{SceneName}.ts` - 메인 씬 클래스

### 씬 클래스 구조
```typescript
import * as THREE from 'three';
import { BaseScene } from '../core/BaseScene';

export class {SceneName} extends BaseScene {
  // 씬 고유 상태

  async onEnter(): Promise<void> {
    // 씬 진입 시 초기화 (에셋 로딩, 오브젝트 생성)
  }

  update(deltaTime: number): void {
    // 매 프레임 업데이트
  }

  fixedUpdate(fixedDeltaTime: number): void {
    // 물리 업데이트 (고정 타임스텝)
  }

  onExit(): void {
    // 씬 퇴장 시 정리 (리소스 해제)
  }
}
```

### 씬 타입별 추가 구성
- **menu**: UI 요소, 카메라 애니메이션, 배경 씬
- **race**: 트랙 로딩, 차량 배치, HUD, 물리 월드
- **garage**: 차량 뷰어, 회전 카메라, 커스터마이징 UI

4. SceneManager에 새 씬 등록
5. 필요한 에셋 목록 문서화
