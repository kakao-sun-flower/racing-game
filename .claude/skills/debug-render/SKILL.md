---
name: debug-render
description: Three.js 렌더링 문제를 디버그합니다. 화면이 검은색, 모델이 안 보임, 셰이더 에러, 텍스처 깨짐 등 시각적 문제 해결에 사용.
argument-hint: "[issue-description]"
user-invocable: true
allowed-tools: Read, Grep, Glob, Bash, Edit, Write, WebSearch
---

# Debug Render Skill

Three.js 렌더링 문제를 체계적으로 디버그합니다.

## 인자
- `$ARGUMENTS`: 문제 설명 (예: "모델이 보이지 않음", "셰이더 에러")

## 디버그 체크리스트

### 1. 아무것도 안 보일 때
```
□ 렌더러가 DOM에 추가되었는가?
□ renderer.render(scene, camera)가 호출되는가?
□ 카메라 위치/방향이 올바른가?
□ 카메라 near/far 클리핑 범위 내에 오브젝트가 있는가?
□ 오브젝트의 visible 속성이 true인가?
□ 머티리얼이 할당되어 있는가?
□ 조명이 있는가? (MeshBasicMaterial 제외)
□ 오브젝트 스케일이 0이 아닌가?
```

### 2. 모델 로딩 실패
```
□ GLTF 파일 경로가 올바른가?
□ CORS 설정이 되어있는가?
□ Draco 압축 사용 시 디코더 설정이 되어있는가?
□ 모델의 스케일이 적절한가? (블렌더 기준 1unit = 1m)
□ 텍스처 파일이 모델과 같은 디렉토리에 있는가?
```

### 3. 셰이더 에러
```
□ GLSL 문법 오류 확인 (콘솔 에러)
□ uniform/varying 타입 불일치
□ 텍스처 uniform이 올바르게 바인딩되었는가?
□ #include 경로가 올바른가? (Three.js chunks)
```

### 4. 성능 문제
```
□ renderer.info로 draw call / 삼각형 수 확인
□ 불필요한 오브젝트가 씬에 남아있지 않은가?
□ 텍스처 해상도가 과도하지 않은가?
□ dispose()가 적절히 호출되는가?
□ 셰이더가 과도하게 복잡하지 않은가?
```

## 작업 절차

1. 문제 설명 분석: `$ARGUMENTS`
2. 관련 소스 코드 검색 및 읽기
3. 위 체크리스트에 따라 체계적으로 확인
4. 디버그 헬퍼 코드 추가 (AxesHelper, GridHelper, 와이어프레임)
5. 문제 원인 파악 및 수정
6. 디버그 헬퍼 제거 또는 조건부 활성화로 전환
