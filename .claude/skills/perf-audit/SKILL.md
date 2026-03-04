---
name: perf-audit
description: 게임 성능을 프로파일링하고 최적화 방안을 제시합니다. FPS 저하, 메모리 누수, 긴 로딩 시간 등 성능 문제 해결에 사용.
argument-hint: "[target-area: rendering|physics|memory|loading|all]"
user-invocable: true
allowed-tools: Read, Grep, Glob, Bash, Edit, Write, WebSearch
---

# Performance Audit Skill

게임 성능을 체계적으로 감사하고 최적화합니다.

## 인자
- `$0`: 감사 대상 영역 (rendering, physics, memory, loading, all) - 생략 시 all

## 성능 목표
- **FPS**: 60fps 유지 (최소 30fps)
- **프레임 시간**: 16.67ms 이하
- **메모리**: 512MB 이하
- **초기 로딩**: 5초 이하
- **씬 전환**: 2초 이하

## 감사 영역

### 렌더링 성능
```typescript
// renderer.info 체크 항목
console.log('Draw calls:', renderer.info.render.calls);
console.log('Triangles:', renderer.info.render.triangles);
console.log('Textures:', renderer.info.memory.textures);
console.log('Geometries:', renderer.info.memory.geometries);
```

**최적화 체크리스트:**
- [ ] Draw calls < 100
- [ ] 삼각형 수 < 500K
- [ ] 인스턴싱 사용 (반복 오브젝트)
- [ ] LOD 시스템 적용
- [ ] 프러스텀 컬링 활용
- [ ] 오클루전 컬링 고려
- [ ] 텍스처 아틀라스 사용
- [ ] 셰이더 복잡도 적절
- [ ] 후처리 패스 최소화
- [ ] 그림자 해상도 적절

### 물리 성능
- [ ] 물리 바디 수 < 100
- [ ] 복합 셰이프보다 기본 셰이프 사용
- [ ] Trimesh는 정적 오브젝트에만
- [ ] broadphase 알고리즘 적절 (SAPBroadphase)
- [ ] 서브스테핑 횟수 적절

### 메모리
- [ ] dispose() 패턴 확인
- [ ] 씬 전환 시 리소스 해제
- [ ] 텍스처 메모리 관리
- [ ] 이벤트 리스너 해제
- [ ] 오브젝트 풀링 사용

### 에셋 로딩
- [ ] 에셋 압축 (Draco, KTX2)
- [ ] 지연 로딩 적용
- [ ] 프리로딩 전략
- [ ] 캐싱 활용
- [ ] 번들 크기 최적화

## 작업 절차

1. 대상 영역 확인: `$0`
2. 관련 코드 스캔 및 패턴 분석
3. 성능 안티패턴 탐지
4. 구체적인 최적화 방안 제시 (코드 포함)
5. 최적화 적용
6. 개선 효과 검증 방법 안내
