# TP-1 - Redes de Computadores II

Rede corporativa de uma empresa com sede e duas filiais, modelada no Cisco Packet Tracer. O enunciado está em `Enunciado.pdf`.

## Funcionalidades
- Sede com 2 switches 2960 e filiais com 1 switch cada, todos com VLAN 10 (ADM) e VLAN 20 (OPER)
- Trunk 802.1Q entre switches e roteador, com roteamento entre VLANs por subinterfaces
- Endereçamento sem desperdício: /25 na sede (até 126 hosts), /26 nas filiais (até 62 hosts) e /30 nos enlaces
- OSPF (área 0) entre R-SEDE, R-FILIAL1 e R-FILIAL2
- DHCP no roteador de cada unidade, com um pool por VLAN
- Servidor da sede com DNS (`www.empresa.com`, `intranet.empresa.com`) e página web
- Duas redes Wi-Fi por unidade: funcionários com AP em bridge e visitantes com Home Router em NAT

## Endereçamento
| Unidade | VLAN 10 (ADM) | VLAN 20 (OPER) | Gateways |
|---|---|---|---|
| Sede | 192.168.10.0/25 | 192.168.10.128/25 | .1 / .129 |
| Filial 1 | 192.168.20.0/26 | 192.168.20.64/26 | .1 / .65 |
| Filial 2 | 192.168.30.0/26 | 192.168.30.64/26 | .1 / .65 |

| Enlace | Rede |
|---|---|
| R-SEDE – R-FILIAL1 | 10.0.0.0/30 |
| R-FILIAL1 – R-FILIAL2 | 10.0.0.4/30 |

Servidor DNS e web: 192.168.10.2

## Arquivos
| Arquivo | Conteúdo |
|---|---|
| `TrabRedes.pkt` | Topologia completa: roteadores, switches, servidor, PCs, APs, Home Routers e dispositivos sem fio, com as configurações |

## Executar
Requisito: Cisco Packet Tracer 9.0 ou superior.

```bash
cd codigo
packettracer TrabRedes.pkt
```

No Windows, abra `TrabRedes.pkt` direto pelo Packet Tracer.
