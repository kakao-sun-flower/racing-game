---
name: build-game
description: 게임을 프로덕션용으로 빌드하고 배포 준비를 합니다. Vite 빌드, 에셋 최적화, 번들 분석, 배포 설정 작업에 사용.
argument-hint: "[target: dev|preview|production]"
user-invocable: true
allowed-tools: Read, Grep, Glob, Bash, Edit, Write
---

# Build Game Skill

게임을 빌드하고 배포를 준비합니다.

## 인자
- `$0`: 빌드 타겟 (dev, preview, production) - 생략 시 dev

## 빌드 파이프라인

### 1. dev (개발 서버)
```bash
npm run dev
# Vite 개발 서버 + HMR
# 소스맵 활성화
# 디버그 UI 활성화
```

### 2. preview (미리보기)
```bash
npm run build && npm run preview
# 프로덕션 빌드 후 로컬 프리뷰
# 번들 크기 확인
```

### 3. production (프로덕션)
```bash
npm run build
# 코드 최소화
# 트리 쉐이킹
# 에셋 최적화
# 소스맵 비활성화
```

## 작업 절차

### dev
1. package.json, vite.config.ts 확인
2. 의존성 설치 여부 확인 (`node_modules`)
3. `npm run dev` 실행
4. 브라우저에서 접근 가능한 URL 출력

### preview
1. 빌드 실행
2. 번들 크기 분석 (`npx vite-bundle-visualizer`)
3. 프리뷰 서버 실행
4. 성능 체크 항목 안내

### production
1. 린트/타입체크 실행
2. 테스트 실행
3. 프로덕션 빌드
4. 에셋 최적화 확인:
   - 3D 모델 압축 (Draco/Meshopt)
   - 텍스처 압축 (KTX2/Basis)
   - 오디오 압축 (Opus/AAC)
5. 번들 분석 보고서 출력
6. 배포 체크리스트:
   - [ ] 빌드 에러 없음
   - [ ] 번들 크기 적정 (메인 < 500KB gzip)
   - [ ] 에셋 총 크기 확인
   - [ ] 환경 변수 설정
   - [ ] CORS/CSP 헤더 확인

## Vite 설정 참고
```typescript
// vite.config.ts
export default defineConfig({
  build: {
    target: 'esnext',
    assetsInlineLimit: 0,  // 3D 에셋은 인라인하지 않음
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          cannon: ['cannon-es'],
        }
      }
    }
  },
  assetsInclude: ['**/*.glb', '**/*.gltf', '**/*.hdr']
});
```
