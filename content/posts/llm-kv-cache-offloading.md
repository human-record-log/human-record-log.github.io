---
title: "vLLM에서 KV 캐시를 CPU에 옮겨도 최대 요청 길이는 그대로였다"
description: "2026년 11월 RTX PRO 4500 Blackwell 32GB, RAM 512GB 환경에서 KV 캐시 CPU 버퍼를 100 GiB로 설정했습니다. 최대 요청 길이는 그대로였고, 캐시 용량은 따로 계산했습니다."
date: "2026-11-28"
updated: "2026-12-04"
category: "AI"
tags: ["LLM", "KV Cache", "vLLM", "GPU"]
---

RTX PRO 4500 Blackwell 32GB 한 장과 Host RAM 512GB로 vLLM을 운영하고 있습니다. 2026년 11월에 모델 가중치를 양자화한 상태에서 `--kv-offloading-size`를 `100`으로 설정했습니다. CPU에 KV 캐시를 더 많이 보관하면 한 요청에 더 긴 입력을 넣을 수 있을 줄 알았습니다. 설정을 바꾼 뒤에도 제 환경에서는 GPU KV 캐시에 담을 수 있는 토큰 수와 최대 요청 길이가 그대로였습니다.

## vLLM의 CPU 버퍼와 최대 요청 길이

KV 캐시는 어텐션에서 이전 토큰의 Key와 Value를 재사용하기 위해 저장해 둔 값입니다. vLLM에서 `--kv-offloading-size`는 이 캐시를 CPU에 보관할 버퍼를 GiB 단위로 정합니다. `--max-model-len`은 입력과 출력을 합쳐 한 요청에 허용할 토큰 수입니다. 제 구성에서는 CPU 버퍼를 늘려도 GPU 쪽 KV 캐시 용량이 늘지 않았습니다. [vLLM 설정 문서](https://docs.vllm.ai/en/latest/configuration/engine_args/)

같은 시스템 프롬프트를 여러 요청의 맨 앞에 넣는 경우에는 이전 요청에서 저장한 KV 블록을 재사용할 수 있습니다. 일치하는 앞부분의 입력 계산을 건너뛰는 방식입니다. 오프로딩을 켠 상태에서 CPU에 보관한 블록을 다시 쓰려면 GPU로 가져오는 시간이 듭니다. [vLLM의 Prefix Caching 문서](https://docs.vllm.ai/en/latest/features/automatic_prefix_caching/)

## 100 GiB에 저장할 수 있는 KV 캐시

Full Attention 레이어 16개, 레이어당 KV 헤드 4개, 헤드 차원 256, BF16을 가정했습니다. K와 V 각각 2바이트를 쓰므로 토큰당 용량은 `2 × 16 × 4 × 256 × 2바이트 = 64 KiB`입니다. 이 조건에서 32,768토큰의 KV 캐시는 2 GiB입니다.

| CPU 버퍼 | 32,768토큰 캐시 분량 |
| ---: | ---: |
| 16 GiB | 8개 |
| 32 GiB | 16개 |
| 100 GiB | 50개 |

표는 버퍼 크기를 2 GiB로 나눈 계산값입니다. 다른 레이어의 상태와 캐시 관리에 드는 메모리는 계산에서 뺐습니다. 동시 요청 처리량과 초당 생성 토큰 수는 따로 재지 않았습니다. 이 글에는 실행한 vLLM 버전과 시작 로그 원본이 남아 있지 않아, 수치는 위 구성에서의 관찰과 계산으로만 읽는 편이 맞습니다.

긴 요청을 더 받고 싶을 때는 vLLM 시작 로그의 `GPU KV cache size`부터 확인합니다. 여기에 표시되는 토큰 수를 보고 `--max-model-len`을 잡을 때 입력에 쓸 토큰과 답변을 생성할 토큰을 함께 계산합니다.

## 같이 읽기

- [Prefill과 Decode에서 KV 캐시가 쓰이는 곳](/posts/llm-prefill-decode-qkv-attention/)
- [PagedAttention이 GPU KV 캐시를 관리하는 방식](/posts/llm-pagedattention-flashattention-blocks/)
