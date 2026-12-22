# Computação Gráfica (CG)

## Trabalhos Práticos:

### [TP-1](TP/TP-1)
Python + Tkinter
- transformações 2D
- DDA e Bresenham (reta)
- Bresenham (circunferência)
- Cohen-Sutherland e Liang-Barsky
- Boundary Fill e Flood Fill

### [TP-2](TP/TP-2)
JavaScript + Canvas
- rasterizador 2D (retas, circunferências, polígonos)
- antialiasing por superamostragem (SSAA)
- antialiasing por amostragem de área
- filtros caixa, tenda e cone

## Listas:
- [Lista 01](Ex/Lista%2001.pdf)
- [Lista 02](Ex/Lista%2002.pdf)
- [Lista 03](Ex/Lista%2003.pdf)

# 1. TRANSFORMAÇÕES GEOMÉTRICAS

## Coordenadas Homogêneas
Ponto 2D vira (x, y, 1), ponto 3D vira (x, y, z, 1).

Vantagem:
- todas as transformações viram multiplicação de matriz
- translação entra na mesma forma

## Transformações 2D
- translação
- rotação
- escala
- reflexão (eixo X, eixo Y, origem)
- cisalhamento

## Composição
P' = M3 · M2 · M1 · P

- montada da última para a primeira
- associativa
- não comutativa

## Ponto de Referência
Girar ou escalar sem deslocar o objeto:
P' = T(xr, yr) · M · T(−xr, −yr) · P

## Transformações 3D
Mesma ideia do 2D com matrizes 4x4.

Rotação:
- em torno de X, Y ou Z
- eixo qualquer: leva o eixo até um eixo principal, gira, desfaz

---

# 2. RASTERIZAÇÃO

## Rasterização
Converte primitivas contínuas em pixels.

## DDA
Incrementa x e y em passos fixos.

- passos = max(|dx|, |dy|)
- usa ponto flutuante
- round só na hora de plotar

## Bresenham (Reta)
Decide o próximo pixel com variável de decisão inteira.

- 1º caso: |m| ≤ 1, anda em x
- 2º caso: |m| > 1, anda em y

Vantagem:
- só inteiros e somas
- mais rápido que DDA

## Bresenham (Circunferência)
Calcula só um octante.

- resto por simetria de 8 pontos
- variável de decisão inteira

---

# 3. VISUALIZAÇÃO 2D E RECORTE

## Window e Viewport
- window: região do mundo
- viewport: região da tela
- mapeamento window → viewport

## Cohen-Sutherland
Recorte de retas por código de região (4 bits).

- c1 = c2 = 0: aceita
- c1 AND c2 ≠ 0: rejeita
- senão: corta pela borda e repete

## Liang-Barsky
Recorte de retas pela forma paramétrica.

- calcula u1 e u2 com p e q
- menos interseções que Cohen-Sutherland

## Sutherland-Hodgeman
Recorte de polígonos borda por borda da janela.

---

# 4. PREENCHIMENTO

## Scan Line
Preenche por linhas horizontais.

- interseções da linha com as arestas
- ordena e pinta entre pares
- usa tabela de arestas

## Boundary Fill
Pinta a partir de uma semente até a cor do contorno.

## Flood Fill
Pinta a partir de uma semente enquanto a cor for a antiga.

## Conectividade
- 4 vizinhos
- 8 vizinhos (pode vazar pela diagonal)

## Atributos
- padrões de preenchimento
- RasterOp (operações lógicas entre pixels)

---

# 5. ANTIALIASING

## Aliasing
Serrilhado causado pela discretização.

Causa:
- amostragem baixa (undersampling)

## Superamostragem (Pós-filtragem)
Calcula em resolução maior e reduz para a da tela.

- média simples ou ponderada (máscaras)
- fácil de implementar
- mais memória e processamento

## Amostragem por Área (Pré-filtragem)
Intensidade proporcional à área do pixel coberta pelo objeto.

- resultado mais preciso
- mais caro de calcular

## Pixel Phasing
Desloca o feixe em frações de pixel (hardware).

---

# 6. PROJEÇÕES

## Projeção
Converte 3D em 2D no plano de projeção.

## Paralela
Raios paralelos entre si.

- ortogonal: frontal, lateral, superior
- axonométrica: isométrica, dimétrica
- oblíqua: projeção com ângulo em relação ao plano

Vantagem:
- mantém medidas

## Perspectiva
Raios convergem no centro de projeção.

- x = f · X/Z, y = f · Y/Z
- objetos distantes ficam menores

Vantagem:
- realismo

Desvantagem:
- não mantém medidas

---

# 7. REPRESENTAÇÃO DE SÓLIDOS

## Sweep
Sólido gerado pelo deslocamento de uma figura 2D.

- translacional
- rotacional

## CSG
Árvore de primitivas com operações booleanas.

- união
- interseção
- diferença

## Partição Espacial
- voxels: grade regular
- quadtree (2D) e octree (3D): subdivide até a região ser homogênea
- BSP: divide por planos em qualquer posição

## Fractais
Autossimilaridade, geração por iteração.

---

# 8. MALHAS E SUBDIVISÃO

## Malhas Poligonais
Superfície aproximada por polígonos.

- triangulares
- quadrangulares
- nível de detalhe (LOD)

## Pontos x Malhas
- nuvem de pontos: só amostras da superfície
- malha: pontos ligados em faces

## Subdivisão de Superfícies
Refina a malha a cada iteração para suavizar.

---

# 9. CURVAS

## Curvas Paramétricas
p(u) = c0 + c1·u + c2·u² + c3·u³, com 0 ≤ u ≤ 1.

## Interpoladas
Passam por todos os pontos.

## Hermite
Definida por 2 pontos e 2 tangentes.

## Bézier
Passa pelo primeiro e último pontos de controle.

- tangentes nos extremos dadas pelos pontos internos
- fica dentro do fecho convexo
- mudar um ponto muda a curva toda

## B-Spline
Curva por segmentos.

- controle local
- continuidade C2
- não passa pelos pontos de controle

## NURBS
B-Spline racional não uniforme.

- pesos nos pontos de controle
- representa cônicas exatamente

---

# 10. SUPERFÍCIES IMPLÍCITAS

## Superfície Implícita
Definida por f(x, y, z) = 0.

## Algébricas
f é polinomial.

- quádricas (esfera, elipsoide, cilindro)
- graus maiores (toro: quártica)

## Blobby / Meta Balls / Soft Objects
Soma de funções de densidade.

- objetos se fundem ao se aproximar
- problema da protuberância (bulge)

## Esqueletos
Superfície gerada em torno de pontos, linhas ou curvas.

## Procedurais
f definida por um procedimento.

## Amostradas
Valores em grade (voxels).

---

# 11. CORES E PERCEPÇÃO

## Tipos de Cor
- física: depende da onda da luz
- do objeto: depende do material
- percebida: depende de quem vê

## Gestalt
O todo é maior que a soma das partes.

- proximidade
- similaridade
- fechamento
- continuidade
- figura-fundo

## Modelos de Cor
- RGB: aditivo, telas
- CMYK: subtrativo, impressão
- HSV / HSL: matiz, saturação, brilho
- CIE Lab: padrão de conversão entre modelos
- Hexadecimal: web

---

# 12. RAY CASTING

## Ray Casting
Um raio por pixel saindo da câmera.

- P = P0 + t·V
- menor t > 0 é a superfície visível
- resolve superfícies escondidas

## Otimizações
- volumes limítrofes
- hierarquia de volumes
- grid uniforme
- octree
- BSP

---

# 13. ILUMINAÇÃO

## Direta x Global
- direta: só luz da fonte até a superfície
- global: interação entre objetos (sombra, reflexo, refração)

## Fontes de Luz
- pontual: todas as direções, atenua com a distância
- spot: cone
- direcional: no infinito, sem atenuação

## Dispersão
- difusa: Kd·(N·L), não depende do observador
- especular: Ks·(V·R)ⁿ, brilho, depende do observador

## Modelo de Phong
I = Ie + Ka·Ial + Σ [Kd·(N·Li)·Ii + Ks·(V·Ri)ⁿ·Ii]

- termo ambiente aproxima a iluminação global

---

# 14. SOMBREAMENTO

## Flat
Uma cor por face.

- barato
- arestas visíveis

## Gouraud
Calcula nos vértices e interpola intensidades.

- pode perder o brilho

## Phong
Interpola normais e calcula em cada ponto.

- melhor qualidade
- mais caro

## Híbrido
Phong perto, Gouraud médio, Flat longe.

---

# 15. TEXTURAS

## Polígonos Aleatórios
Geometria extra na superfície.

- movimento: só na superfície base
- iluminação: em cada polígono

## Mapeamento
Textura (s, t) → objeto (u, v) → tela (x, y).

## Texture Scanning
Textura → tela.

- buracos e sobreposição

## Backward Scanning
Tela → textura (inverso).

- corrige o texture scanning

## Procedural
Função altera a intensidade.

## Bump Mapping
Função altera a normal.

- relevo sem mudar a geometria

---

# 16. ANIMAÇÃO

## Key Framing
- key frames: posições-chave
- in-betweens: quadros interpolados
- maior custo: definir os key frames

## Morphing
Transforma uma forma em outra.

- por vértices: Np, Ns
- por arestas: Np, Na
- P(t) = (1−t)·P0 + t·P1

## Cinemática x Dinâmica
- cinemática: posição, velocidade, aceleração
- dinâmica: forças e leis da física

## Direta x Inversa
- direta: ângulos → posição final
- inversa: posição final → ângulos (várias ou nenhuma solução)

---

# 17. QUANDO USAR CADA TÉCNICA

Desenhar reta:
- Bresenham
- DDA

Desenhar circunferência:
- Bresenham (simetria de 8)

Recortar reta:
- Cohen-Sutherland
- Liang-Barsky

Recortar polígono:
- Sutherland-Hodgeman

Preencher polígono:
- Scan Line

Preencher região a partir de um ponto:
- Boundary Fill
- Flood Fill

Reduzir serrilhado:
- Superamostragem
- Amostragem por área

Manter medidas:
- Projeção paralela

Realismo:
- Projeção perspectiva

Modelar com operações booleanas:
- CSG

Objetos orgânicos que se fundem:
- Blobby / Meta Balls

Curva suave com controle local:
- B-Spline

Cônicas exatas:
- NURBS

Superfície visível:
- Ray Casting

Objetos distantes:
- Flat

Brilho correto:
- Phong

Relevo sem geometria:
- Bump Mapping

Personagem alcançar um alvo:
- Cinemática inversa

Movimento físico:
- Dinâmica
