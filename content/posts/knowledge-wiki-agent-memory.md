---
title: "Anthropic Knowledge Wiki는 원문 검색 비용을 어떻게 줄였나"
description: "Anthropic Knowledge Wiki의 구축 비용과 질문당 비용을 비교합니다. 비용 약 1/15과 240회 손익분기점은 공개 실험의 가정이며, RAG 및 CLAUDE.md와 쓰임이 다릅니다."
date: "2026-12-02"
updated: "2026-12-04"
category: "AI"
tags: ["Knowledge Wiki", "LLM Agent", "RAG", "Claude Code"]
---

LLM 에이전트에서 요구사항과 설계, 코드 사이의 관계를 미리 정리해 두고 필요한 정보를 찾아 쓰는 구조를 고민해 왔습니다. 최근 Anthropic의 [Knowledge Wiki 구현 예제](https://github.com/anthropics/claude-quickstarts/tree/main/managed-agents/knowledge-wiki)를 보면서 비슷한 문제를 문서 단위로 풀어낸 방식이 눈에 들어왔습니다. 질문이 들어올 때마다 여러 문서를 읽고 관계를 파악하는 일을, 질문이 들어오기 전에 해 놓는 구조입니다.

2026년 12월 2일 기준 공개 자료를 읽고 정리한 내용입니다. Anthropic이 보고한 실험에서는 위키를 조회하는 작은 모델이 원문을 검색하는 큰 모델과 1점 이내의 평가 점수 차이를 보였고, 답변당 비용은 약 15분의 1이었습니다. 제가 직접 Quickstart를 실행해 측정한 수치는 아닙니다. 그리고 공개된 것은 Claude Code의 내장 위키 기능이 아니라 Claude Managed Agents를 사용하는 구현 예제입니다. Claude Code로 설치와 실행을 도울 수 있습니다.

## 문서를 검색하는 것과 지식을 미리 정리하는 것

보통 문서 기반 RAG를 만들면 문서를 chunk로 나누고 embedding을 계산해서 Vector DB에 넣습니다. 질문이 들어오면 관련 chunk를 검색하고, 모델은 그것을 읽어 답을 만듭니다. 여러 문서에 걸쳐 있는 사실을 비교하거나 이전 버전과 최신 버전의 관계를 파악하는 일은 답변을 생성하는 시점에 남아 있을 수 있습니다.

예를 들어 어떤 제품의 설계 문서에 timeout이 100ms로 적혀 있고 이후 변경 요청에 200ms로 수정되었다고 가정해 봅시다. 검색 결과로 두 문서가 같이 들어오면 에이전트는 어느 문서가 최신인지, 변경 요청이 승인되었는지까지 판단해야 합니다. 질문이 다르더라도 같은 판단이 반복될 수 있습니다.

Knowledge Wiki는 여러 문서에서 찾은 사실을 주제별 Markdown 페이지로 미리 정리하고 서로 연결합니다. 각 사실에 출처를 남기고 변경 전 수치와 변경 후 수치를 구분합니다. 문서끼리 충돌하면 어느 한쪽을 임의로 정답으로 만들지 않고 충돌 자체를 기록합니다.

아래는 자동차 SW 설계 문서에 적용한다고 가정한 예시입니다. 실제 회사 자료와는 무관합니다.

```text
sources/
  design-v1.md
  change-request-042.md
  test-spec-v2.md
wiki/
  index.md
  modules/communication.md
  interfaces/timeout.md
  changes/cr-042.md
  conflicts.md
```

`wiki/interfaces/timeout.md`에는 100ms였던 값이 언제 200ms로 바뀌었는지, 어떤 변경 요청과 테스트 명세가 근거인지 적어 둡니다. 모델은 먼저 관련 위키를 읽고, 정확한 문구나 승인 여부가 필요하면 원문까지 확인합니다. 이 폴더 구조와 조회 순서는 제가 적용해 볼 설계 예시이며 Anthropic의 실제 디렉터리를 그대로 옮긴 것은 아닙니다.

## Anthropic은 위키를 어떻게 만드나

공개 Quickstart에는 SEC 공시 문서를 바탕으로 기업 인수 거래를 조사하는 예제가 들어 있습니다. 여러 문서에 흩어진 재무 수치와 거래 조건을 합쳐야 하는 작업입니다. 구현을 읽어 보면 구축 단계와 질문 단계가 나뉘어 있습니다.

```text
[Build]
Raw documents
    -> parallel extraction
    -> resolve missing information
    -> verify against sources and organize
    -> linked Markdown wiki

[Query]
Question -> relevant wiki pages -> answer with citations
```

구축할 때는 문서 묶음을 extractor에 맡기고, 발견된 정보의 공백을 조사한 뒤 원문 대조와 페이지 정리를 수행합니다. 구축한 결과는 Managed Agents의 memory store에 보관합니다. 질문 세션에서는 위키를 읽기 전용으로 연결합니다. 예제의 질문 단계는 위키만 조회하는 방식이며, 위키가 충분하지 않을 때 원문 검색을 추가하는 것은 별도의 설계 선택입니다.

일반 RAG에서 embedding을 만드는 과정에도 사전 처리 비용이 있습니다. 차이는 이 예제에서 문서 간 관계를 해석하고 사실을 검증하는 모델 연산까지 구축 단계에 포함한다는 데 있습니다. Vector DB를 없애야 하는 것도 아닙니다. 원문 검색이나 위키 페이지 검색에 그대로 쓸 수 있습니다.

## 답변당 비용이 1/15이면 언제 이득인가

[공식 README](https://github.com/anthropics/claude-quickstarts/blob/main/managed-agents/knowledge-wiki/README.md)는 평균 구축비를 약 19달러, Sonnet의 원문 검색 대비 손익분기점을 약 240질문으로 제시합니다. 기본 예제는 공시 문서 8개, 텍스트 약 2.8MB를 사용했고 공개된 실행 기록의 구축비는 약 16달러입니다.

세부 평가 수치를 소개한 [공개 자료 해설](https://xiaohu.ai/en/article/claude-managed-agents-knowledge-wiki/)에는 Haiku 5.5의 위키 조회와 Sonnet 5.5의 원문 검색 비용이 아래와 같이 정리되어 있습니다. 이 표의 정밀 수치는 해당 해설 기준이며, 공식 README에서 확인한 값은 약 15배와 약 240회라는 요약 수치입니다.

| 비교 항목 | Sonnet 5.5 원문 검색 | Haiku 5.5 위키 조회 |
| --- | ---: | ---: |
| 평가 점수 (100점 척도) | 92.8 | 91.9 |
| 답변당 비용 | $0.086 | $0.0056 |
| 추가 위키 초기 구축비 | 없음 | 약 $19 |

점수 차이는 0.9점이고 답변당 비용 차이는 약 15.36배입니다. 질문 횟수를 N으로 두고 갱신 비용을 일단 제외하면 총비용은 다음과 같습니다.

```text
원문 검색 = 0.086 × N
위키 조회 = 19 + 0.0056 × N

손익분기점 = 19 / (0.086 - 0.0056)
          ≈ 236.3회
```

| 질문 횟수 | 원문 검색 | 위키 조회 (구축비 포함) |
| ---: | ---: | ---: |
| 100 | $8.60 | $19.56 |
| 240 | $20.64 | $20.34 |
| 1,000 | $86.00 | $24.60 |
| 10,000 | $860.00 | $75.00 |

표는 위의 평균값으로 직접 계산한 예시입니다. 1,000질문에서도 전체 비용은 약 3.5배 차이입니다. 답변당 15배라는 숫자를 초기 구축비를 포함한 전체 비용에 그대로 적용하면 안 됩니다.

또 하나 조심해서 볼 부분이 모델입니다. Sonnet에서 Haiku로 바꾸었기 때문에 모델 단가 차이도 결과에 포함되어 있습니다. 같은 Haiku끼리 원문 검색과 위키 조회를 비교했을 때도 점수는 개선되었다고 공식 README는 설명하지만, 비용 절감 폭과 손익분기점은 달라집니다. 기존에 저렴한 모델과 잘 튜닝한 RAG를 사용 중이라면 240회를 그대로 기준으로 삼을 이유가 없습니다. 여기에 문서 변경 때 발생하는 위키 갱신비, 저장비와 운영비도 더해야 합니다.

## RAG를 버리기보다 위키를 먼저 읽게 하는 편

Anthropic의 2026년 11월 6일 연구 글 [The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)는 위 Quickstart와 별도의 실험을 소개합니다. 회사 문서에 관한 25개 질문을 대상으로 원문 검색만 썼을 때 53%, 위키만 썼을 때 최고 48%, 두 방식을 함께 썼을 때 최고 61%의 평가 기준을 충족했습니다. 연구진은 결합 방식에서 질문당 약 2만 토큰도 절약했다고 보고했습니다.

이 결과는 위키에 없는 사실을 어떻게 처리할지 생각하게 합니다. 이미 만들어 둔 요약에 없는 정보라면 원문을 다시 찾아야 하고, 정확한 계약 문구나 코드의 실제 동작처럼 축약 과정에서 잃어버리면 곤란한 정보도 있습니다.

제가 구축한다면 위키를 탐색의 첫 단계로 쓰고, 근거가 부족할 때 원문 검색으로 넘어가도록 설계할 생각입니다. 원문은 별도로 보존하고 위키에는 출처 ID와 문서 버전, 마지막 검증 시점을 남깁니다. 문서가 바뀌면 연결된 페이지를 다시 검사할 수 있도록 의존 관계도 기록합니다.

| 구분 | 원문 기반 RAG | Knowledge Wiki |
| --- | --- | --- |
| 저장 단위 | 원문 chunk와 검색 인덱스 | 사실과 주제별 페이지 |
| 관계 해석 | 주로 질의 시점 | 주로 구축과 갱신 시점 |
| 최신성 | 인덱스 갱신에 의존 | 원문과 위키의 동기화 필요 |
| 유리한 작업 | 새로운 정보, 정확한 원문 확인 | 반복 질문, 여러 문서의 관계 해석 |

위키를 만드는 과정에도 오류가 생깁니다. Anthropic Quickstart는 여러 에이전트가 같은 페이지를 동시에 수정할 때 내용 일부가 덮어써지는 문제를 공개하고 있습니다. 페이지별 작성 책임을 나누고, 통합 단계에서 변경 내용을 검증하는 작업이 필요합니다. 오래된 정보나 잘못 정리된 사실이 반복해서 답변에 사용되는 것도 막아야 합니다.

## CLAUDE.md에는 위키 전체를 넣지 않는다

Claude Code를 만든 Boris Cherny의 [작업 방식](https://x.com/bcherny/status/2007179863862751572)과 [YC 인터뷰](https://www.youtube.com/watch?v=PQU9o_5rHC4)를 같이 읽으면, 위키를 만들었다고 그것을 매 세션에 전부 넣을 필요는 없다는 생각이 듭니다.

Boris는 팀이 Git에 공유 지침을 두고 반복되는 실수를 발견할 때마다 수정한다고 설명했습니다. 팀 파일의 크기는 당시 약 2,500토큰이었고, 개인 파일에는 PR 자동 병합을 활성화하는 일과 내부 검토 채널에 PR을 공유하는 일만 남겼다고 합니다. 이는 그의 작업 환경에서의 예이지 모든 프로젝트에 자동 병합을 권하는 것은 아닙니다.

[Claude Code 메모리 문서](https://code.claude.com/docs/en/memory)에서도 항상 제공할 지침을 간결하게 유지하고 필요한 내용을 별도로 관리하는 방법을 설명합니다. 모델이 이미 잘 수행하는 작업은 지침에서 지워도 됩니다. 세션이나 리뷰에서 반복되는 실패만 골라서 규칙에 추가하고, 오래된 규칙은 다시 검토합니다.

Knowledge Wiki와 CLAUDE.md의 역할을 나누면 이런 식입니다.

```markdown
# CLAUDE.md

- 설계 및 요구사항 질문은 wiki/index.md에서 시작한다.
- 정확한 수치와 변경 이력은 연결된 원문으로 확인한다.
- 출처가 없거나 서로 충돌하는 사실을 확정하지 않는다.
- 위키를 수정할 때는 출처와 문서 버전을 함께 갱신한다.
```

이 파일은 에이전트가 어떻게 일할지 정하는 지침이고, 위키는 작업에 필요한 지식을 보관하는 곳입니다. 필요한 페이지를 읽으라는 경로만 주는 것과 모든 페이지를 프롬프트에 삽입하는 것은 다릅니다.

이 블로그에서도 글 작성 규칙은 AGENTS.md에, 글 목록과 요약은 llms.txt에, 본문은 개별 Markdown 파일에 두고 있습니다. 규칙과 지식의 위치를 분리하는 접근은 이미 써 왔지만, llms.txt 자체가 사실을 추출하고 검증하는 Knowledge Wiki인 것은 아닙니다.

## 에이전트를 운영하면서 확인해 보고 싶은 것

요구사항과 설계, 코드를 연결하는 시스템에도 비슷한 구조를 붙여 볼 수 있습니다. 자주 묻는 인터페이스와 변경 이력, 모듈 의존 관계는 위키에서 찾아보고 정확한 코드 위치와 호출 관계는 정적 분석 결과나 Graph DB에서 확인하는 식입니다. 원문 코드와 요구사항은 그대로 남겨야 합니다.

실제로 효과가 있는지는 같은 질문 집합을 두고 원문 RAG, 위키 단독 조회, 위키와 원문 검색의 결합을 비교해 보고 싶습니다. 모델까지 바꾸면 비교가 어려우니 먼저 동일 모델로 입력 토큰 수, 검색 도구 호출 횟수, 답변의 근거 정확도와 응답 시간을 재겠습니다. 그 다음 저렴한 모델로 바꿔도 품질이 유지되는지 확인할 생각입니다. 구축과 변경 반영에 사용한 비용까지 합산해야 운영에 적합한지 판단할 수 있습니다.

## 참고 자료

- [Anthropic 공식 Knowledge Wiki Quickstart](https://github.com/anthropics/claude-quickstarts/tree/main/managed-agents/knowledge-wiki)
- [Anthropic, The components of agent memory (2026-11-06)](https://www.anthropic.com/research/components-of-agent-memory)
- [Claude Code, How Claude remembers your project](https://code.claude.com/docs/en/memory)
- [Boris Cherny의 Claude Code 작업 방식](https://x.com/bcherny/status/2007179863862751572)
- [Y Combinator, Inside Claude Code With Its Creator Boris Cherny](https://www.youtube.com/watch?v=PQU9o_5rHC4)
- [Knowledge Wiki 수치 해설](https://xiaohu.ai/en/article/claude-managed-agents-knowledge-wiki/)
- [글을 접한 Threads 공유 링크](https://www.threads.com/share/BAZsGFJBlg) (원문 접근 불가, 위 공식 자료를 기준으로 확인)

## 같이 읽기

- [LLM 에이전트를 제품으로 운영할 때 생기는 설계 문제](/posts/llm-api-vs-product/)
