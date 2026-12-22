# Redes de Computadores II (RC II)

## Trabalhos Práticos:

### [TP-1](TP/TP-1)
Cisco Packet Tracer · rede corporativa com sede e duas filiais
- VLAN 10 (ADM) e VLAN 20 (OPER) em todos os switches, com trunk 802.1Q
- Roteamento entre VLANs com subinterfaces e OSPF entre as unidades
- Sub-redes /25 na sede, /26 nas filiais e /30 nos enlaces
- DHCP por VLAN nos roteadores, DNS e página web no servidor da sede
- Wi-Fi de funcionários com AP em bridge e de visitantes com Home Router em NAT

### Roteiros de laboratório
- Roteiro 1: VLANs por porta, trunk 802.1Q e roteamento entre VLANs com subinterfaces (Packet Tracer)
- Roteiro 2: enlaces seriais com PPP, rotas estáticas e RIPv2 (Packet Tracer)
- Roteiro 3: Wi-Fi com AP em bridge, Home Router em NAT, roteador 2811 com WPA e DHCP (Packet Tracer)
- Roteiro 4: instâncias Windows Server e cliente na AWS
- Roteiro 5: DNS, Active Directory e GPO no Windows Server
- Roteiro 6: Zabbix na AWS monitorando por SNMP e por agente
- Roteiro 7: port security, DHCP snooping e inspeção de ARP em switch 2960 (Packet Tracer)
- Roteiro 8: VirtualBox com pfSense e Windows 10, regras de firewall e redirecionamento de porta

### Seminário: Ataques e Mecanismos de Segurança
- Ataque 1: sabotagem de controladores de refrigeração em supermercados na França (out/2026), com interfaces de gestão expostas na internet
- Ataque 2: invasão de repositórios internos do GitHub por uma versão maliciosa da extensão Nx Console do VS Code (mai/2026), com exfiltração por HTTPS e tunelamento DNS
- Mecanismos: firewall, segmentação da rede OT, VPN com MFA, IDS/IPS, monitoramento de tráfego e DNS, tokens de escopo mínimo e Zero Trust
- Ações após cada ataque e uma questão de múltipla escolha por ataque

## Listas:
- [Lista 01](Ex/Lista%2001.pdf)

# 1. INFRAESTRUTURA DE TI

## Arquitetura de TI
Arte e ciência de projetar soluções tecnológicas de alto valor agregado (IASA).

## Infraestrutura de TI
Tudo que suporta o fluxo e o processamento de informação: hardware, software, dados e redes.

Características:
- provê recursos para aplicações
- compartilhada por várias aplicações
- mais estática que as aplicações

## Hierarquia do Negócio
Estratégia corporativa → Estratégia de TI → Arquitetura de TI → Infraestrutura → Processos de negócio

## Tipos de Arquitetura de TI
- Centralizada: tudo comprado, suportado e gerenciado em um datacenter
- Descentralizada: processamento distribuído entre vários dispositivos
- SOA: componentes reutilizáveis, lógica de SaaS
- Peer-to-peer: compartilha recursos sem servidor central
- BYOD: equipamentos pessoais acessando sistemas da empresa
- Cloud: infraestrutura oferecida por fornecedores

## Gestor de TI
Desafio:
- alinhar a TI ao negócio
- garantir disponibilidade, desempenho e segurança

Tendências:
- computação em nuvem
- mobilidade
- ferramentas analíticas

## DevOps
Cultura que aproxima desenvolvimento (Dev) e operação (Ops).

Foco:
- agilidade
- entrega contínua
- automação

## Infraestrutura Ágil
Automação que permite mudar o ambiente sem afetar estabilidade e segurança.

Ferramentas:
- Docker, Kubernetes, Git
- Terraform, Ansible, Chef, Puppet

---

# 2. ENDEREÇAMENTO IPv4

## IPv4
Endereço de 32 bits em 4 octetos, dividido em porção de rede e porção de host.

## Máscara
Separa rede (bits 1) e host (bits 0).

Padrão:
- Classe A: 255.0.0.0 (/8)
- Classe B: 255.255.0.0 (/16)
- Classe C: 255.255.255.0 (/24)

## Tipos de Endereço
- Rede: bits de host em 0
- Broadcast: bits de host em 1
- Host: qualquer outra combinação

## Sub-redes
Divisão lógica de uma rede para evitar desperdício (endereçamento sem classe).

Cálculo:
- hosts = 2^n − 2 (n = bits de host)
- máscara = 32 − n

## VLSM
Máscaras de tamanho variável conforme a necessidade de cada sub-rede.

Usado para:
- links ponto a ponto com /30
- LANs com máscaras diferentes

## CIDR
Roteamento sem classe, notação a.b.c.d/x.

Vantagem:
- agrupa rotas

## NAT
Traduz endereços privados em públicos.

Usado para:
- contornar a escassez de IPv4

## Endereços Especiais
Privados:
- 10.0.0.0/8
- 172.16.0.0 a 172.31.0.0
- 192.168.0.0

Reservados:
- 0.0.0.0: rota padrão
- 127.0.0.0/8: loopback
- 169.254.0.0/16: link local
- 192.0.2.0/24: testes e documentação

## Escassez de IPv4
Soluções temporárias:
- sub-rede / CIDR
- NAT

Solução definitiva:
- IPv6

---

# 3. ENDEREÇAMENTO IPv6

## IPv6
Endereço de 128 bits em 8 quartetos hexadecimais de 16 bits.

Vantagens:
- espaço de endereços sem necessidade de NAT
- cabeçalho fixo de 40 bytes, mais simples
- identificação de fluxo para QoS
- autenticação e privacidade

## Abreviação
- omitir zeros à esquerda de cada quarteto
- substituir quartetos de zeros consecutivos por `::`, uma única vez

## Atribuição de Endereços
- Estática
- Dinâmica com estado (stateful)
- Dinâmica sem estado (stateless)
- EUI-64

## EUI-64
ID de interface gerado a partir do MAC.

Passos:
- divide o MAC ao meio
- insere FFFE no meio
- inverte o 7º bit

Prefixo e gateway obtidos por NDP (RS / RA).

## Tipos de Endereço
- Unicast: uma interface
- Multicast: grupo de hosts
- Anycast: várias interfaces, entrega na mais próxima

## Técnicas de Transição
- Pilha dupla: IPv4 e IPv6 juntos
- Tunelamento: IPv6 dentro de IPv4
- NAT-PT: tradução entre IPv4 e IPv6

---

# 4. CABEAMENTO ESTRUTURADO

## Subsistemas (ABNT)
1. Entrada de edifício
2. Sala de equipamentos
3. Sala de telecomunicações
4. Cabeamento de backbone
5. Cabeamento horizontal
6. Área de trabalho
7. Administração

## Par Trançado
Cabo de cobre com pares trançados, até 100 m.

Tipos:
- UTP: sem blindagem
- STP: blindado
- FTP: folheado
- SSTP: blindado e protegido

## Categorias
- CAT 5: 100 MHz, 100 Mbps
- CAT 5e: 100 MHz, 1 Gbps
- CAT 6: 250 MHz, 1 Gbps (10 Gbps até 55 m)
- CAT 6a: 500 MHz, 10 Gbps em 100 m
- CAT 7: 600 MHz, 10 Gbps
- CAT 7a: 1000 MHz, 10 Gbps

## Produtos
- rack e patch panel
- organizador de cabos, DIO e canaleta
- certificação

---

# 5. EQUIPAMENTOS DE REDE

## Domínio de Colisão
Interfaces sujeitas a colisão em transmissões simultâneas.

## Domínio de Broadcast
Interfaces que recebem um frame em broadcast.

## Hub
Camada física, encaminha tudo por broadcast.

Desvantagem:
- um único domínio de colisão
- em desuso

## Bridge
Camada de enlace, comuta frames pelo MAC.

Vantagem:
- segmenta domínios de colisão

## Switch
Camada de enlace (podendo chegar à rede), mantém tabela MAC.

Usado para:
- comutação em LANs
- controle de loops
- segmentação com VLANs

## Roteador
Camada de rede, comuta pacotes pela tabela de roteamento.

Usado para:
- interligar redes distantes e VLANs
- WAN e Internet

## Modelo Hierárquico
- Acesso: conecta dispositivos finais
- Distribuição (agregação): agrega o acesso, roteamento entre VLANs
- Núcleo (central): backbone de alto desempenho

## Encaminhamento
- Store-and-forward: recebe o quadro todo e confere o CRC
- Cut-through: encaminha ao ler o MAC de destino

## Vazão
- Blocking: soma das portas maior que o backplane
- Non-blocking: soma das portas igual ou menor que o backplane

---

# 6. VLAN, TRUNK E STP

## VLAN
Rede virtual que segmenta o domínio de broadcast.

Vantagens:
- segurança
- redução de custo
- desempenho
- gerenciamento

Associação:
- estática (por porta)
- dinâmica (802.1x)
- VLAN de voz

## Trunk (IEEE 802.1Q)
Leva várias VLANs em um único link, marcando o quadro com a VLAN.

Usado para:
- ligação entre switches
- ligação switch–roteador

## Roteamento entre VLANs
Roteador ou switch camada 3 comunica VLANs diferentes.

No roteador:
- subinterfaces com `encapsulation dot1q`
- porta do switch em trunk

## STP (802.1D)
Permite redundância sem loops, bloqueando caminhos.

Evita:
- tempestade de broadcast

Evoluções:
- RSTP (802.1w): convergência rápida
- MSTP (802.1s): múltiplas instâncias
- PVST / PVST+ / Rapid-PVST+ (Cisco)

## EtherChannel
Agregação de links em um link lógico.

Vantagem:
- maior velocidade
- balanceamento de carga

---

# 7. ROTEAMENTO

## Rota Estática
Rota configurada manualmente (`ip route`).

Vantagem:
- simples em redes pequenas

Desvantagem:
- não se adapta a mudanças

## Roteamento Dinâmico
Roteadores trocam rotas por protocolo.

## Protocolos
- RIPv1: vetor de distância, classful, saltos (15)
- RIPv2: vetor de distância, classless, saltos (15)
- IGRP: vetor de distância, classful
- EIGRP: híbrido, classless
- OSPF: estado de enlace, classless, custo
- IS-IS: estado de enlace, classless
- BGP: vetor de caminho, exterior

## Sistemas Autônomos
- Interior: dentro do AS (RIP, OSPF, EIGRP)
- Exterior: entre AS (BGP)

## Serial (WAN)
- DCE define o `clock rate`
- encapsulamento PPP

---

# 8. WAN

## WAN
Rede de longa distância, operada por provedores e paga.

## Privada × Pública
- Privada: dedicada, banda e segurança garantidas
- Pública: Internet, sem garantia

## Topologias
- Ponto a ponto
- Hub-and-spoke: hub é ponto único de falha
- Dual-homed: redundância, mais cara
- Malha total: mais tolerante a falhas
- Malha parcial

## Termos
- DTE: liga a LAN à WAN
- DCE: comunica com o provedor
- CPE: equipamentos do cliente
- POP: ponto de conexão ao provedor
- Ponto de demarcação: separa cliente e provedor
- Loop local: última milha

## Comutação
- Circuito: caminho dedicado (PSTN, ISDN)
- Pacotes: rede compartilhada (Metro Ethernet, MPLS, Frame Relay, ATM)

## Fibra no Provedor
- SDH / SONET: transporte em fibra
- DWDM: vários comprimentos de onda

## WAN Tradicional
- Linha alugada: T1 1,544 Mbps / E1 2,048 Mbps
- Dial-up: até 56 kbps
- ISDN
- Frame Relay: PVC identificado por DLCI (legado)
- ATM: células de 53 bytes (legado)

## WAN Moderna
### Metro Ethernet
Ethernet sobre fibra do provedor.

Vantagem:
- substitui serial, Frame Relay e ATM

### MPLS
Encaminhamento por rótulos, independente do acesso.

Vantagens:
- QoS
- engenharia de tráfego
- VPN

## Banda Larga
- DSL (ADSL / SDSL), PPPoE
- Cabo (DOCSIS), banda compartilhada
- Fibra (FTTH, FTTB, FTTN)
- Sem fio: celular, satélite, WiMAX, Wi-Fi municipal

## VPN
Conexão criptografada sobre rede pública.

Tipos:
- site a site
- acesso remoto

## Conexão com ISP
- Single-homed: um link
- Dual-homed: dois links, mesmo ISP
- Multihomed: dois ISPs
- Dual-multihomed: links redundantes a vários ISPs

---

# 9. WLAN

## Tipos de Rede sem Fio
- WPAN: Bluetooth, Zigbee (802.15)
- WLAN: Wi-Fi (802.11)
- WMAN / WWAN: frequências licenciadas

## Padrões 802.11
- 802.11: 2,4 GHz, 2 Mbps
- 802.11a: 5 GHz, 54 Mbps
- 802.11b: 2,4 GHz, 11 Mbps
- 802.11g: 2,4 GHz, 54 Mbps
- 802.11n: 2,4 e 5 GHz, até 600 Mbps, MIMO
- 802.11ac: 5 GHz, até 1,3 Gbps
- 802.11ax: 2,4 e 5 GHz

## Componentes
- Placa de rede sem fio
- Roteador doméstico: AP + switch + roteador
- AP autônomo: configurado individualmente
- AP com controlador (LAP): gerenciado pelo WLC

Antenas:
- omnidirecional
- direcional
- MIMO

## Modos
- Ad hoc: sem AP
- Infraestrutura: com AP
- Tethering: celular como ponto de acesso

## BSS / ESS
- BSS: um AP
- ESS: vários BSS interligados

## CSMA/CA
Prevenção de colisão com RTS / CTS (half-duplex).

## Associação
Descobrir → Autenticar → Associar

Descoberta:
- passiva: beacon do AP
- ativa: probe do cliente

## CAPWAP
WLC gerencia vários APs (UDP 5246/5247, DTLS).

FlexConnect:
- modo conectado
- modo autônomo

## Canais
- 2,4 GHz: 1, 6 e 11 não sobrepostos
- Modulação: DSSS, FHSS, OFDM

## Ameaças
- DoS
- AP não autorizado
- MITM / evil twin

## Segurança
- Ocultar SSID e filtrar MAC
- Sistema aberto: sem senha
- WEP: RC4, não usar
- WPA: TKIP
- WPA2: AES
- WPA3: SAE

Autenticação:
- Personal: PSK
- Enterprise: RADIUS + 802.1X (UDP 1812/1813)

---

# 10. PROJETO DE REDES

## Metas
- funcionalidade
- escalabilidade
- adaptabilidade
- capacidade de gerenciamento
- eficácia de custos

## Etapas
1. Analisar requisitos
2. Projetar a topologia
3. Endereçamento e nomes
4. Especificar hardware
5. Usar recursos de roteadores e switches
6. Implementar, monitorar e gerenciar

## Documentação
Usada para planejamento, operação e resposta a RFP / licitação.

---

# 11. VIRTUALIZAÇÃO

## Virtualização
Executar ao mesmo tempo mais de um SO em um único equipamento físico.

Origem:
- IBM, anos 60
- adoção ampla nos anos 2000

## Tipos
- Hardware: mais utilizado
- Aplicativos: app centralizado
- Desktops: desktop centralizado
- Redes: VLAN / SDN
- Storage: SDS

## Motivos
- aproveitamento do hardware
- economia de energia
- menos custo e espaço
- implantação rápida
- disponibilidade

Ganhos:
- consolidação (10:1)
- gerenciamento centralizado
- testes fora da produção
- treinamento

Limitações:
- segurança
- dependência da rede virtualizada
- sobrecarga

## Máquina Virtual
Arquivo (imagem) que se comporta como um computador real.

Propriedades:
- particionamento
- isolamento
- encapsulamento
- independência de hardware

## Hypervisor (VMM)
Camada entre hardware e SO que gerencia as VMs.

- Tipo 1 (bare-metal): direto no hardware (ESXi, XenServer)
- Tipo 2 (hospedado): sobre um SO (VirtualBox, VMware Workstation)

## Modos de Rede (VirtualBox)
- Não conectado: placa sem cabo
- NAT: navega pela máquina física
- Bridge: liga direto na rede física
- Rede interna: VMs só se enxergam entre si
- Host-only: VMs e máquina física

---

# 12. COMPUTAÇÃO EM NUVEM

## Computação em Nuvem
Acesso sob demanda a recursos compartilhados, provisionados e liberados rapidamente (NIST).

## Características Essenciais
- Self-service sob demanda
- Amplo acesso à rede
- Agrupamento de recursos
- Elasticidade rápida
- Serviço mensurável

## Modelos de Serviço
- IaaS: infraestrutura
- PaaS: plataforma
- SaaS: software

## Modelos de Entrega
- Privada
- Pública
- Comunitária
- Híbrida

## Vantagens
- acesso e mobilidade
- escalável
- economia em manutenção

## Desvantagens
- depende dos links
- dependência do fornecedor
- leis regulatórias
- segurança

## Cloud × TI Tradicional
- minutos × semanas
- pagamento por uso × pagamento adiantado
- escalabilidade elástica × manual

## AWS
- EC2: instâncias (máquinas virtuais)
- VPC: nuvem privada virtual (ex.: 172.31.0.0/20)
- Grupo de segurança: portas liberadas por instância

---

# 13. SERVIÇOS DE REDE

## DHCP
Distribui IP, máscara, gateway e DNS automaticamente.

Configuração:
- faixa (pool) por rede ou VLAN
- endereços excluídos para gateway e servidores

## DNS
Base de dados distribuída e hierárquica que traduz nome em IP e IP em nome.

- Zona direta: nome → IP
- Registro A: host
- Alias (CNAME): apelido, ex.: www

## Active Directory
Domínio que centraliza contas de usuários e computadores.

- Controlador de domínio: servidor com AD
- Floresta: domínio raiz
- Unidade organizacional (UO): organiza usuários e computadores
- Estação usa o servidor como DNS para entrar no domínio

## GPO
Política de grupo aplicada a usuários e computadores de uma UO.

Usado para:
- restringir acessos
- padronizar configurações

---

# 14. GERÊNCIA DE REDES

## Gerência de Redes
Monitorar, testar, configurar e controlar recursos da rede para atender desempenho e qualidade.

## Monitoração × Controle
- Monitoração: leitura
- Controle: escrita

## Recursos
- Base de conhecimento
- Ferramentas e protocolos
- Equipe: helpdesk, operador, suporte técnico, gerente
- Procedimentos: sinais, hipóteses, testes, documentação

## Arquitetura
Agentes coletam e repassam informação a gerentes.

Comunicação:
- polling (request / response)
- event-reporting

Informação:
- estática
- dinâmica
- estatística

Thresholds:
- limiar excedido gera alarme

## FCAPS
- Falhas: detectar, isolar e corrigir
- Configuração: inventário, topologia e mudanças
- Contabilização: uso por usuário e rateio de custos
- Desempenho: vazão, tempo de resposta, baseline
- Segurança: políticas, chaves, senhas e logs

---

# 15. PROTOCOLOS E FERRAMENTAS DE GERÊNCIA

## SNMP
Protocolo de gerência na camada de aplicação.

- UDP 161 (consultas) e 162 (traps)
- MIB: base de objetos gerenciados
- OID: identificador na árvore
- v1 / v2: comunidades em texto livre
- v3: criptografia e autenticação

Comandos:
- get, get-next, get-bulk, set
- get-response, trap, inform

## RMON
Monitora segmentos com sondas (probes), sem agente em cada dispositivo.

- RMON: camada de enlace
- RMON2: a partir da camada de rede

## NetFlow / IPFIX
Análise de fluxos.

Componentes:
- exportador
- coletor
- aplicativo de análise

## SDN
Plano de controle logicamente centralizado.

- Plano de dados: encaminhamento
- Plano de controle: roteamento
- OpenFlow: tabela de fluxo match → ação

Vantagem:
- gerenciamento mais fácil
- rede programável

## Ferramentas
- Inventário / helpdesk: CACIC, OCS Inventory, OcoMon, GLPI, SNOW
- Monitoramento: Nagios, Cacti, MRTG, RRDTool, Zabbix
- Fluxo: ElastiFlow / Kibana, Grafana / Prometheus, SolarWinds, PRTG
- Nuvem: AWS CloudWatch, GCloud Stackdriver, Azure Monitor

## Zabbix
Gerente que coleta dados dos hosts por:
- SNMP: community, UDP 161/162
- Agente Zabbix: TCP 10050

---

# 16. AMEAÇAS E ATAQUES

## Adversários
- White hat
- Gray hat
- Black hat

## Ataques a Protocolos
- ICMP
- amplificação e reflexão
- falsificação ARP e IP
- sniffing
- TCP
- DoS / DDoS (flooding de SYN e ICMP)
- DHCP (inanição / dados errados)
- DNS spoofing
- port scan
- Wi-Fi

## Ataques a Serviços
- força bruta
- phishing
- buffer overflow
- desfiguração de páginas
- sites fraudulentos

## Engenharia Social
Explora o fator humano (ambição, curiosidade, ameaça).

## Códigos Maliciosos
- vírus, worm
- cavalo de troia, backdoor
- keylogger, rootkit, spyware, adware
- bot / botnet
- ransomware

---

# 17. MECANISMOS DE SEGURANÇA

## AAA
Autenticação, autorização e contabilização.

## Backup
- Completo: tudo, mais lento
- Incremental: desde o último backup, recuperação complexa
- Diferencial: desde o último completo, recuperação mais rápida
- Progressivo: recuperação automatizada

## Logs
Registro de atividades para detectar ataques e auditar.

- Syslog
- NTP para sincronizar horário

## Atualizações
WSUS para correções de segurança.

## Endpoint
- antimalware
- firewall pessoal
- antispam
- antiphishing

## Perímetro
### Segurança em Camada 2
Ataques ao switch: MAC, VLAN, DHCP, ARP, falsificação de endereço e STP.

- Desativar portas sem uso (`shutdown`): dispositivo invasor
- Port security (máximo de MACs, `sticky`, violação = shutdown): MAC flooding
- DHCP snooping (porta `trust`, `limit rate`): DHCP starvation e rogue DHCP
- Inspeção de ARP (`ip arp inspection`): ARP spoofing

### IDS / IPS
Detecção e prevenção de intrusão.

### Honeypot
Isca para atrair atacantes.

### Firewall
Isola a rede interna da Internet.

- Sem estado: filtra pacote a pacote (ACL)
- Com estado: rastreia conexões TCP
- Gateway de aplicação: filtra por aplicação e usuário

Limitações:
- falsificação de IP
- não impede todos os ataques

Na prática (pfSense):
- regras por interface (LAN / WAN): liberar só o necessário (ICMP, DNS 53, HTTP 80, HTTPS 443)
- redirecionamento de porta (NAT): expõe um servidor interno pela WAN

### UTM
Várias funções em um equipamento: firewall, VPN, IPS, antivírus, filtro de conteúdo.

## SOC
Centro de operações de segurança: vulnerabilidades, incidentes e testes de invasão.

---

# 18. CRIPTOGRAFIA

## Conceitos
- Confusão: transformação complexa
- Difusão: pequena mudança na mensagem, grande na cifra

## Simétrica
Uma única chave secreta.

Algoritmos:
- DES: bloco 64 bits, chave 56 bits
- 3DES
- AES: chaves de 128, 192 e 256 bits

Desvantagem:
- distribuição de chaves

## Assimétrica
Par de chaves pública e privada.

Algoritmos:
- RSA
- curvas elípticas

Desvantagem:
- lenta
- sujeita a homem do meio

## Cifras Clássicas
- Substituição monoalfabética: César
- Substituição polialfabética: Playfair
- Transposição
- Chave única: inquebrável

## Soluções
- chave pública para trocar a chave simétrica
- certificados para validar a chave pública

## Assinatura Digital
Garante:
- identidade do transmissor
- não repúdio
- mensagem não criada pelo receptor

Tipos:
- chave simétrica (Big Brother)
- chave pública
- sumário de mensagens (MD5, SHA-1)

Ataque:
- aniversário

## Criptoanálise
- força bruta
- mensagem conhecida / escolhida
- análise matemática e estatística
- engenharia social

---

# 19. SEGURANÇA DA COMUNICAÇÃO

## VPN
Túnel criptografado sobre rede pública.

Tipos:
- client-to-site
- site-to-site

Tunelamento:
- enlace: L2F, CIPE
- rede: IPsec
- transporte: SOCKS, SSL, SSH

## Redes sem Fio
- WEP: RC4, quebrado
- WPA: TKIP, ainda RC4
- WPA2: AES 128 bits
- WPA3: AES 192 bits, proteção contra força bruta

## Autenticação
- chave secreta compartilhada (desafio-resposta, HMAC)
- centro de distribuição de chaves (KDC)
- Kerberos
- chave pública

## Correio Eletrônico
- PGP
- S/MIME

## Web
- DNSsec: autenticidade do DNS
- SSL: conexão segura e autenticação do servidor

---

# 20. QUANDO USAR CADA TÉCNICA

Calcular sub-rede:
- 2^n − 2 ≥ hosts

Evitar desperdício de IP:
- VLSM / CIDR

Faltam IPs públicos:
- NAT
- IPv6

Reduzir domínio de colisão:
- Switch / Bridge

Reduzir domínio de broadcast:
- VLAN

Várias VLANs em um cabo:
- Trunk 802.1Q

Comunicar VLANs:
- Roteador / switch camada 3

Redundância entre switches:
- STP

Mais banda entre switches:
- EtherChannel

Interligar redes remotas:
- Roteador

Rede pequena e fixa:
- Rota estática

Rede que muda:
- RIP / OSPF / EIGRP

Entre sistemas autônomos:
- BGP

WAN com QoS:
- MPLS

WAN moderna:
- Metro Ethernet

Acesso remoto seguro:
- VPN

Wi-Fi doméstico:
- WPA2 / WPA3 Personal

Wi-Fi corporativo:
- WPA2 / WPA3 Enterprise + RADIUS

Vários APs:
- canais 1, 6 e 11
- WLC / CAPWAP

Consolidar servidores:
- Virtualização (hypervisor tipo 1)

Testes no próprio PC:
- Hypervisor tipo 2

Infraestrutura sob demanda:
- IaaS

Publicar código sem gerenciar servidor:
- PaaS

Software pronto:
- SaaS

Monitorar dispositivos:
- SNMP

Monitorar segmentos:
- RMON

Analisar tráfego:
- NetFlow / IPFIX

Rede programável:
- SDN

Proteger o perímetro:
- Firewall / IDS / IPS / UTM

Porta sem uso:
- shutdown

MAC flooding:
- Port Security

DHCP starvation / DHCP invasor:
- DHCP snooping

ARP spoofing:
- Inspeção de ARP

Publicar servidor interno:
- Redirecionamento de porta

Distribuir IPs:
- DHCP

Traduzir nomes:
- DNS

Centralizar usuários e políticas:
- Active Directory + GPO

VMs isoladas da rede física:
- Rede interna

VM visível na rede física:
- Bridge

Recuperar dados:
- Backup

Rastrear incidentes:
- Logs / Syslog

Cifrar muitos dados:
- Criptografia simétrica (AES)

Trocar chaves e assinar:
- Criptografia assimétrica (RSA)

Garantir autoria:
- Assinatura digital
