---
title: "PagedAttention과 FlashAttention이 줄이는 메모리 비용은 다르다"
description: "PagedAttention은 KV 캐시 할당 낭비를 줄이고, FlashAttention은 GPU 메모리 입출력을 줄입니다. PagedAttention 논문의 커널 지연과 전체 처리량이 다르게 움직인 이유를 정리합니다."
date: "2026-11-28"
updated: "2026-12-04"
category: "AI"
tags: ["LLM", "PagedAttention", "FlashAttention", "GPU"]
---

PagedAttention과 FlashAttention이 둘 다 블록을 쓴다고 해서 노트 한 칸에 묶어 적어 두었다가, PagedAttention 논문의 커널 지연 수치를 보고 나눠 적었습니다. 논문은 PagedAttention의 attention 커널이 FasterTransformer보다 20~26% 느리다고 보고하는데(Kwon et al., SOSP 2023, §7.1, Figure 18(a)), 같은 논문이 전체 처리량은 2~4배 높다고 씁니다. 그 모순이 풀리는 자리가 KV 메모리 할당과 커널 내부 메모리 이동이 서로 다른 문제라는 데 있었습니다.

## OS가 쓰던 페이지를 KV Cache에 옮긴 이유

OS의 paging은 가상 주소의 page를 물리 메모리의 frame에 대응시키는 방식입니다. Page Table에 매핑을 적어 두면 4KB page 세 개로 된 12KB 가상 메모리가 실제 RAM의 frame 5, 2, 9에 흩어져 있어도 됩니다. 물리적으로 연속한 12KB를 확보할 필요가 없습니다. Paging이 곧 디스크 swapping을 뜻하는 것도 아닙니다.

[PagedAttention](https://arxiv.org/abs/2309.06180)은 이 구조를 KV Cache에 옮겼습니다. 요청의 KV를 고정 크기 토큰 block으로 나누고, 논리 block과 GPU VRAM의 물리 block을 Block Table로 잇습니다. 토큰이 늘면 필요한 block을 하나씩 붙이고, 요청이 끝나면 반환합니다. 논리 A block 0이 물리 3, 1이 물리 7, 2가 물리 1에 있어도 attention은 Block Table을 따라가 읽습니다.

낭비가 줄어드는 방식은 이렇습니다. 최대 16토큰을 미리 예약하고 실제로 6토큰만 쓴 요청은 10토큰 자리가 빕니다. block 크기가 4토큰이면 8토큰분 두 block만 잡고 2토큰이 남습니다. 구조를 보여 주려는 예시이고, 실제 vLLM 기본 block 크기는 16입니다. 마지막 block의 내부 단편화와 Block Table 메타데이터 비용은 남습니다.

vLLM은 KV Cache 메모리 풀을 미리 확보하고 그 안의 block을 배정합니다. 새 block이 필요할 때마다 cudaMalloc을 부르는 것이 아니라, 놀고 있는 block을 주고 Block Table의 숫자를 바꿉니다. 실제 메모리를 새로 만드는 일이 아니라 사용권과 주소 매핑을 갱신하는 일입니다.

## 커널은 느려졌는데 처리량은 왜 늘었나

논문의 커널 마이크로벤치마크는 같은 attention 연산을 PagedAttention 커널로 돌릴 때 latency가 20~26% 높다고 적습니다. Block Table을 따라가며 주소를 찾고, 길이가 제각각인 요청을 한 배치에서 처리하느라 분기가 늘기 때문입니다. 실험은 A100에서 OPT와 LLaMA로 했습니다.

그런데 서비스 전체로 보면 vLLM이 FasterTransformer와 Orca보다 같은 latency 수준에서 처리량이 2~4배 높습니다. attention 커널이 모델 전체 연산의 일부이고, KV 메모리를 아낀 만큼 배치를 키울 수 있기 때문입니다. 요청마다 최대 길이만큼 KV를 미리 잡으면 그 낭비가 배치 크기의 상한이 됩니다. 배치가 커지면 GPU가 한 iteration에 더 많은 토큰을 처리합니다.

시간을 내주고 공간을 얻는, 말 그대로 Space-Time Trade-off입니다. 커널 하나는 20% 남짓 느려지지만, 같은 VRAM에 더 많은 요청이 들어가서 초당 토큰 수는 늘어납니다. 단일 커널 latency와 서비스 처리량은 다른 지표라, 커널 숫자만 보고 이 설계를 접으면 판단을 거꾸로 하는 셈입니다.

Block 크기에도 같은 교환이 있습니다. 작은 block은 마지막 block의 빈자리를 줄이고 공유를 쉽게 하지만 block과 table entry가 많아져 할당과 간접 접근이 늘어납니다. 큰 block은 관리가 단순한 대신 빈자리가 커집니다. 논문은 ShareGPT 트레이스에서 16부터 128까지가 좋았고, Alpaca처럼 짧은 요청에서는 큰 block이 성능을 떨어뜨렸다고 적습니다. 그래서 논문은 vLLM의 기본 block 크기를 16으로 정했습니다. 제 카드에서 같은 실험을 해 본 것은 아니고, 이 수치는 A100에서 나온 값입니다.

## FlashAttention이 지운 것은 저장된 Attention Weight가 아니다

FlashAttention을 처음 봤을 때는 Attention Weight를 매 step 저장했다가 새 토큰이 들어오면 버리는 줄 알았습니다. 그런데 이전 step의 Attention Weight는 애초에 저장하지 않습니다. FlashAttention이 줄이는 것은 한 번의 forward pass 안에서 생기는 중간 행렬의 VRAM 읽기와 쓰기입니다.

표준 구현은 세 단계로 나뉩니다. `S = QK^T / √d_k`를 계산해 VRAM에 쓰고, S를 다시 읽어 mask와 softmax를 적용해 P를 쓰고, P와 V를 읽어 O를 계산합니다. 단계마다 kernel이 갈리고 kernel 사이 결과는 VRAM을 거칩니다. Prefill에서 N이 8,192이고 BF16이면 S 행렬 하나가 8,192 × 8,192 × 2바이트로 128 MiB입니다. S와 P를 같이 들고 있으면 한 head에 256 MiB입니다. 계산으로 나온 값이고, 실제 동시 할당은 구현마다 다릅니다.

[FlashAttention](https://arxiv.org/abs/2205.14135)은 Q, K, V를 GPU 내부 SRAM과 register에 들어가는 tile로 나눠 처리합니다. Online Softmax로 tile마다 최대값 m, 지수합 l, 가중합 a를 누적하고, 새 tile의 최대값이 커지면 이전 누적값에 `exp(m_old − m_new)`를 곱해 다시 맞춥니다. 마지막에 `O = a/l`을 구합니다. 전체 S와 P를 VRAM에 두지 않아도 같은 결과가 나옵니다.

블록별로 softmax를 따로 하면 왜 안 되는지가 여기서 갈립니다. softmax의 분모는 참조하는 Key 전체의 exp 합입니다. tile A, B의 softmax와 tile C, D의 softmax를 각각 구해서 이어 붙이면, 각 tile의 분모가 자기 tile 안에서만 정규화되어 있어서 전체 비율이 틀어집니다. Online Softmax는 분모를 전체 기준으로 들고 가면서 tile을 순서대로 접습니다.

z가 [0, 0, 0, ln3]이고 V가 [1, 2, 3, 4]일 때 전체 분모는 1+1+1+3으로 6, 분자는 1×1 + 1×2 + 1×3 + 3×4로 18이라 O는 3입니다. 둘씩 나눠 A, B에서 지수합 2와 가중합 3을, C, D에서 4와 15를 누적하면 (3+15)/(2+4)로 역시 3입니다. 최대값 보정을 뺀 설명용 예시이고, 실제 구현은 overflow를 막으려고 m을 계속 들고 갑니다.

그래서 ‘Attention Weight를 즉시 가중합하고 버린다’는 표현은 절반만 맞습니다. 버리는 것은 다음 step을 위한 저장이 아니라 같은 forward 안의 중간 확률 행렬입니다. Decode에서 Query 길이가 1이면 S는 1×N이라 제곱 메모리 문제가 없고, 대신 KV를 읽는 비용은 그대로 남습니다.

## 같은 블록, 다른 문제

| 기술 | 줄이는 것 | 처리 단위 | 대표 비용 |
| --- | --- | --- | --- |
| PagedAttention | KV 할당의 사전 예약과 단편화 | 16토큰 block, Block Table | attention 커널 지연 20~26% (논문 조건) |
| KV Quantization | KV가 차지하는 바이트 수 | 값의 정밀도와 scale 단위 | 양자화 오차, 역양자화와 커널 지원 |
| FlashAttention | attention 한 번에 드는 VRAM 읽기와 쓰기 | SRAM에 맞춘 tile | 구현 복잡도, 부동소수점 연산 순서 차이 |
| Offloading | VRAM에 상주하는 KV 양 | GPU와 Host RAM 사이 이동 | PCIe 대역폭과 지연 |

PagedAttention의 block은 저장 단위이고 FlashAttention의 tile은 계산 단위입니다. 크기가 같을 필요도 없고, 하나를 켠다고 다른 하나가 자동으로 켜지지도 않습니다. 다만 paged KV를 읽는 kernel이 Block Table로 물리 위치를 찾은 뒤 tile 단위 계산을 하도록 같이 구현할 수는 있습니다. 그때도 저장 낭비와 연산 중 메모리 이동을 각각 줄이는 것이지, KV 값 자체가 작아지지는 않습니다.

KV Quantization은 값을 줄이는 쪽입니다. BF16 KV 16GB를 기준으로 FP8이나 INT8이면 8GB, INT4면 4GB가 됩니다. scale과 메타데이터를 뺀 이론값입니다. [KIVI(2024)](https://arxiv.org/abs/2402.02750)는 K의 outlier가 채널 방향으로 몰리고 V는 토큰 방향 특성이 다르다는 점을 보고 K는 per-channel, V는 per-token으로 양자화합니다. vLLM의 [FP8 KV Cache](https://docs.vllm.ai/en/latest/features/quantization/quantized_kvcache/)는 backend별로 scale과 연산 지원 조건이 있습니다.

## 32GB에서 무엇을 먼저 놓을지

메모리를 세 종류로 나누면 판단이 쉬워집니다. 모델 Weight는 학습된 파라미터로 요청과 무관하게 고정입니다. KV Cache는 요청이 길어질수록 자라는 장수명 메모리입니다. Attention Weight와 activation, workspace는 forward pass 동안만 쓰는 단수명 메모리입니다. 세 번째는 다음 step까지 들고 갈 필요가 없어서 CPU로 내리는 대상이 아닙니다.

우선순위는 이렇게 잡습니다. Weight를 VRAM에 상주시키고, 모자라면 양자화를 먼저 봅니다. 그다음 FlashAttention과 chunked prefill로 임시 메모리와 peak를 관리합니다. 남는 자리에서 KV block 관리와 KV 양자화를 보고, 마지막에 prefix 재사용과 Host RAM 오프로딩을 검토합니다. Weight를 CPU로 내리면 forward마다 PCIe를 건너야 해서 Decode에 바로 영향이 옵니다.

제 카드는 GDDR7 32GB에 대역폭 896 GB/s, PCIe 5.0 x16입니다. PCIe 5.0 x16의 이론 단방향 대역폭은 63 GB/s라서 VRAM과 14배 차이가 납니다. KV를 매 step CPU에서 읽는 방식이 Decode를 붙잡는 이유입니다. [NVIDIA 공식 사양](https://www.nvidia.com/en-us/products/workstations/professional-desktop-gpus/rtx-pro-4500/)의 숫자이고, 실제 링크 세대와 폭은 메인보드 구성에 따라 다릅니다.

VRAM 예산은 Weight, KV, peak 임시 메모리, runtime 예약의 합으로 잡습니다. NVFP4 체크포인트가 21.9GB이니 gpu_memory_utilization 0.9로 28.8GB를 잡아도 CUDA 그래프와 임시 버퍼를 떼면 KV와 실행 공간에 4GB에서 6GB가 남습니다. 더하고 뺀 계산값이고, 정확한 값은 vLLM 시작 로그의 GPU KV cache 줄이 알려 줍니다. 이 자리에서 KV를 FP8로 저장하면 같은 공간에 두 배 길이를 담습니다.

아직 재지 못한 것이 있습니다. 논문의 20~26%가 제 카드와 지금 vLLM 버전에서도 나오는지, block 크기를 16에서 32로 바꿨을 때 처리량이 어떻게 달라지는지는 확인하지 않았습니다. Nsight Systems로 kernel 시간을 보고, 같은 프롬프트와 같은 동시 요청 수에서 block 크기만 바꿔 재 보면 이 표를 제 환경 숫자로 바꿀 수 있습니다. 그 전까지 위 숫자는 A100 논문 조건과 제 계산값입니다.

## 같이 읽기

- [Q, K, V와 KV 캐시의 관계](/posts/llm-prefill-decode-qkv-attention/)
- [RTX PRO 4500에서 KV 캐시를 CPU로 옮긴 실험](/posts/llm-kv-cache-offloading/)
