---
title: "비트코인 급락 이후, 양자컴퓨터가 바꿀 것들"
description: "2026년 12월 비트코인 급락의 시장 배경과 양자컴퓨터의 거래 서명 위험을 구분합니다. 큐비트, 간섭, 오류 정정과 암호 및 소재 연구의 변화를 설명합니다."
date: "2026-12-04"
updated: "2026-12-04"
category: "과학"
tags: ["양자컴퓨터", "비트코인", "양자내성암호", "큐비트"]
---

2026년 12월 3일 밤, 비트코인이 5만 달러 초반까지 내려갔습니다. 연합뉴스가 인용한 코인베이스 시세는 미국 동부시간 오전 8시 무렵(한국시간 오후 10시 무렵) 50,730달러, 24시간 전보다 14% 넘게 낮은 가격이었습니다. 같은 시기에 미국 정부와 주요 기술 기업이 양자내성암호로 전환하라고 권고했습니다. 두 뉴스가 같이 나왔지만, 가격 하락은 비트코인의 서명이 실제로 깨졌다는 증거가 아닙니다. [연합뉴스 시세 보도](https://www.yna.co.kr/view/AKR20261204003700091)

## 비트코인 급락의 배경: 보안 경고와 레버리지 청산

12월 2일 미국 국가안보국(NSA)은 미국 국가안보 시스템 운영자에게 양자내성암호 전환을 서두르라고 권고했습니다. 같은 날 백악관 국가사이버국장실과 NSA, CISA는 최신 AI 연구가 일부 암호 기술에 영향을 줄 수 있다고 밝혔지만, 당장 광범위한 위협이 생긴 것은 아니라고 선을 그었습니다. 기술 기업들도 전환 권고를 지지했습니다. 공개 발표에는 비트코인 키가 탈취됐다거나 실사용 암호를 깨는 양자컴퓨터가 나왔다는 내용이 없습니다. 그보다 앞서 앤트로픽이 공개한 양자내성암호 연구도 영국 국가사이버보안센터(NCSC)는 현재 배포된 표준에 대한 실전 공격으로 보지 않았습니다. 미국 정부가 언급한 발견이 그 공개 연구와 같다고 확인된 것도 아닙니다. [영국 NCSC의 공개 연구 평가](https://www.ncsc.gov.uk/news/ncsc-statement-on-recent-post-quantum-cryptography-research) [NSA 권고](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/), [미 정부 공동 발표](https://www.whitehouse.gov/briefings-statements/2026/12/joint-statement-on-recent-advances-in-cryptographic-and-cybersecurity-capabilities/), [기술 기업 공동 성명](https://www.anthropic.com/news/joint-statement-post-quantum-cryptography)

시장은 그전부터 약했습니다. 코인베이스 리서치에 따르면 10월 27일부터 11월 24일까지 비트코인 현물 ETF의 보유량은 약 8만 BTC 줄었습니다. 급락 당일에는 코인글래스 집계를 인용한 보도에서 암호화폐 시장 전체의 24시간 강제 청산액이 약 19억 달러였고, 대부분 가격 상승에 베팅한 포지션이었습니다. 전자는 하락 이전의 수급이고, 후자는 하락을 키울 수 있는 강제 매도입니다. 암호 보안 뉴스가 매도 심리를 자극했다는 해석은 가능하지만, 각각이 하락폭의 몇 퍼센트를 설명하는지는 공개 자료로 구분할 수 없습니다. [코인베이스 리서치](https://www.coinbase.com/fr/institutional/research-insights/research/trading-insights/crypto-market-positioning-december-2026), [청산 집계 보도](https://www.theguardian.com/technology/2026/dec/03/bitcoin-market-value-drops-lowest-level-two-years-encryption-warnings), [로이터의 당시 시장 보도](https://www.reuters.com/legal/government/crypto-prices-sink-us-tech-companies-sound-quantum-security-alarm-2026-12-03/)

안될과학의 12월 영상 [NSA는 왜 “암호를 바꾸라”고 했을까?](https://www.youtube.com/watch?v=Tw7eQmrOQlE)와 [비트코인 흔드는 AI 암호 해독설](https://www.youtube.com/shorts/2SZK1iruk6g)의 공개 소개를 참고했습니다. 시장 수치와 정부 발표의 범위는 위 자료에서 따로 확인했습니다.

## 양자컴퓨터가 충분히 강해지면 달라지는 비트코인 서명

비트코인에서 먼저 걱정하는 건 **채굴보다 거래 서명**입니다. 비트코인을 보낼 때 지갑은 개인키로 서명하고, 다른 사람은 공개키로 그 서명이 맞는지 확인합니다. 비트코인이 쓰는 ECDSA와 슈노르 서명은 공개키에서 개인키를 알아내기 어렵다는 수학적 성질에 의존합니다. 충분히 큰 오류 정정 양자컴퓨터에서 쇼어 알고리즘을 실행할 수 있다면 그 전제가 흔들립니다. 채굴에 쓰는 SHA-256 해시는 다른 문제라 같은 설명을 적용할 수 없습니다. [비트코인 슈노르 서명 명세](https://bips.dev/340/), [구글의 암호화폐 양자 위험 분석](https://research.google/blog/safeguarding-cryptocurrency-by-disclosing-quantum-vulnerabilities-responsibly/)

인터넷에서는 안전하게 통신을 시작하는 데 쓰는 키 교환과, 연결 상대나 소프트웨어 배포자를 확인하는 전자서명을 각각 바꿔야 합니다. 미국 국립표준기술연구소(NIST)가 표준화한 ML-KEM은 키를 합의하는 데 쓰고, ML-DSA와 SLH-DSA는 서명에 씁니다. 일반 컴퓨터에서 실행하는 알고리즘이라 양자컴퓨터가 나올 때까지 기다릴 이유가 없습니다. 이미 수집된 암호화 통신이 나중에도 민감할 수 있고, 오래된 시스템을 찾아 바꾸는 데 시간이 걸리기 때문입니다. 비트코인은 표준이 나왔다고 바로 바뀌지 않습니다. 네트워크가 새 서명 규칙을 받아들여야 하고, 기존 지갑과 코인을 어떻게 옮길지도 정해야 합니다. [NIST 양자내성암호 표준](https://csrc.nist.gov/Projects/Post-Quantum-Cryptography), [비트코인 전환 제안 BIP 361 초안](https://bips.dev/361/)

계산 쪽에서 기대할 만한 용도는 특정 분자나 소재의 전자 상태를 더 정확하게 구하는 일입니다. 예를 들어 질소 고정에 관여하는 촉매의 반응을 분석할 때, 기존 컴퓨터가 전체 계산을 맡고 계산하기 까다로운 전자 에너지 일부를 양자컴퓨터에 맡기는 연구가 있습니다. 논문에서 필요한 계산 자원을 추정한 것과, 실제 장비로 같은 정확도를 더 낮은 비용에 얻은 것은 구분해야 합니다. 양자컴퓨터가 상용화돼도 웹 서비스나 엑셀, GPU에서 돌리는 모든 AI가 자동으로 빨라지는 건 아닙니다. [촉매 반응의 양자 계산 연구](https://arxiv.org/abs/1605.03590)

## 큐비트는 어떻게 계산하나

먼저 큐비트 하나를 0으로 준비하고, 하다마드(H)라는 연산을 한 번 적용합니다. 두 측정 결과에 대응하는 값인 **진폭**이 각각 `+1/√2`가 됩니다. 확률은 진폭의 절댓값을 제곱한 값이라 여기서 측정하면 0과 1이 각각 50%입니다.

중간에 측정하지 않고 H를 한 번 더 적용하면 결과는 항상 0입니다. H가 두 진폭의 합과 차를 구하므로 부호가 같은 두 값의 차는 0이 되기 때문입니다. 반대로 두 번째 H 직전에 1에 해당하는 진폭의 부호를 `−1/√2`로 바꿔 놓으면 이번엔 합이 0이 되어 결과는 항상 1입니다. 두 회로는 중간에 바로 측정했을 때 똑같이 50 대 50인데, 다음 연산까지 하면 결과가 달라집니다. 이 수치는 잡음 없는 회로의 계산값입니다. [IBM Quantum의 큐비트와 하다마드 설명](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information)

이처럼 진폭들이 더해지거나 상쇄되는 현상이 **간섭**입니다. 큐비트가 여러 개면 각 큐비트의 상태만 따로 적어서는 전체 상태를 설명할 수 없는 **얽힘**도 만들 수 있습니다. 예를 들어 두 큐비트를 얽힌 상태로 준비하면 00과 11만 각각 절반씩 나오고 01과 10은 나오지 않는 회로를 짤 수 있습니다. 큐비트 10개의 상태를 적는 데는 진폭 1,024개가 필요하지만, 한 번 측정해 얻는 건 10비트 문자열 하나입니다. 그래서 원하는 정보가 측정 결과에 잘 나타나도록 연산을 설계합니다. 쇼어 알고리즘은 특정 수학적 문제의 주기를 이런 방식으로 찾아냅니다. [IBM Quantum의 회로 설명](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/quantum-circuits/circuits), [쇼어 원 논문](https://arxiv.org/abs/quant-ph/9508027), [안될과학의 중첩과 얽힘 편](https://www.youtube.com/watch?v=l28wWgyXof4)

## 큐비트는 무엇으로 만들고, 어디서 오류가 나나

| 구현 방식 | 큐비트를 만들고 제어하는 방법 |
| --- | --- |
| 초전도 회로 | 극저온에서 작동하는 전기 회로의 두 에너지 상태를 쓰고 마이크로파로 제어합니다. |
| 이온트랩 | 전기장으로 전하를 띤 원자를 가두고, 원자 내부 상태를 레이저나 마이크로파로 제어합니다. |
| 중성원자 | 레이저로 원자를 붙잡아 배열하고, 높은 에너지 상태로 올렸을 때 원자 사이에 생기는 상호작용으로 여러 큐비트를 연결합니다. |

회로를 잘 설계해도 제어 신호가 어긋나거나 주변 환경과 상호작용하면 오류가 납니다. 연산이 길어질수록 이를 무시하기 어렵습니다. 그래서 여러 **물리 큐비트**에 하나의 **논리 큐비트**를 나눠 담고, 계산값 자체를 읽지 않으면서 오류의 흔적을 반복해서 측정합니다. 구글 Willow 논문에서 오류 정정에 쓴 101개 물리 큐비트는 논리 메모리 하나를 위한 구성이었습니다. 오류를 줄이며 상태를 보존했다는 실험이지, 그 칩이 실제 비트코인 키 크기에서 쇼어 알고리즘을 돌렸다는 뜻은 아닙니다. [NIST의 하드웨어 설명](https://www.nist.gov/quantum-information-science/quantum-computing-explained), [중성원자 오류 정정 연구](https://www.nature.com/articles/s41586-025-09848-5), [구글 Willow 논문](https://www.nature.com/articles/s41586-024-08449-y), [안될과학의 양자컴퓨터 구현 편](https://www.youtube.com/watch?v=_c1pPDkiQeg)

클라우드에서 장비를 빌려 짧은 회로를 실행하는 것과, 오류를 정정하며 긴 계산을 끝내는 것은 다른 단계입니다. 다음에 큐비트가 몇 개라는 발표를 보면, 물리 큐비트인지 논리 큐비트인지부터 확인할 만합니다. 그다음은 **그 장비가 어느 정도 오류율로 얼마나 긴 계산을 끝냈는지**입니다. 비트코인 서명에 대한 위험도, 새로운 소재를 계산하는 데 드는 비용도 그 숫자를 알아야 판단할 수 있습니다.

## 같이 읽기

- [빠른 검산과 빠른 풀이가 다른 문제인 이유: P vs NP](/posts/p-versus-np-explained/)
