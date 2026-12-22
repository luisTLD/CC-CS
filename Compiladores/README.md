# Compiladores (COMP)

## Trabalhos Práticos:

### [TP-1](TP/TP-1)
Python 3 · interpretador de bytecode (máquina virtual de pilha)
- Parser do bytecode com rótulos, comentários e endereços numéricos
- Máquina de pilha com memória de variáveis e contador de programa
- Aritmética, comparações, desvios, CALL/RET, PRINT e READ
- Inteiros de 32 bits e tratamento de erros de execução
- Otimização peephole com 5 exemplos

## Listas:
- [Lista 01](Ex/Lista%2001.pdf)
- [Lista 02](Ex/Lista%2002.pdf)
- [Lista 03](Ex/Lista%2003.pdf)
- [Lista 04](Ex/Lista%2004.pdf)
- [Lista 05](Ex/Lista%2005.pdf)

# 1. FLUXO DE GERAÇÃO DE PROGRAMAS

## Compilador
Traduz código de alto nível para assembly.

Fases:
- front-end: léxica, sintática, semântica
- back-end: otimização, geração de código

## Etapas Intermediárias
Compilador → Montador → Editor de ligação → Carregamento

Vantagens:
- modularização e portabilidade
- desenvolvimento em paralelo
- otimizações independentes de máquina

## Montador
Converte assembly em código objeto (binário).

## Editor de Ligação (Linker)
Resolve referências externas (funções e variáveis de outros módulos).

Estático:
- bibliotecas copiadas no executável

Dinâmico:
- bibliotecas resolvidas no carregamento ou na execução

## Carregamento
O SO carrega o programa na memória e configura o espaço de endereços.

---

# 2. COMPILADOR E INTERPRETADOR

## Compilador
Dispositivo offline: traduz antes, executa depois.

## Interpretador
Dispositivo online: executa enquanto lê.

Exemplos:
- python, php, javascript, bash

Desvantagem:
- mais lento (Speedcoding era até 20x mais lento)

## Bytecode
Código de uma máquina virtual, interpretado depois (Java/JVM).

Vantagem:
- portabilidade

## Bootstrapping
Compilador escrito na própria linguagem que compila.

## Pipeline
Léxica → Sintática → Semântica → Código intermediário → Otimização → Geração de código

## Níveis de Otimização (Clang)
- O1: propagação de constantes, eliminação de redundância
- O2: inline de funções pequenas, code hoisting
- O3: loop interchange (localidade de cache)

---

# 3. ANÁLISE LÉXICA

## Análise Léxica
Classifica substrings do programa em tokens e envia ao parser.

## Token
Par classe + lexema.

Classes:
- identificador
- palavra-chave
- operador
- número
- whitespace

## Lookahead
Olhar à frente para decidir onde o token termina.

Exemplo:
- `=` ou `==`

## Expressões Regulares
Especificam linguagens regulares.

Casos base:
- string vazia (λ)
- um caractere

Casos compostos:
- união (A+B)
- concatenação (AB)
- iteração (A*)

## Regras de Desempate
- maximal munch: escolhe o maior token
- lista de prioridade: primeira regra vence
- classe de erro: strings não reconhecidas

## Autômatos Finitos
Implementação das expressões regulares.

### AFN
Pode ter transições λ e vários caminhos.

Vantagem:
- menor (compacto)

### AFD
Um único caminho por entrada.

Vantagem:
- mais rápido (tabela de transições)

Desvantagem:
- até 2^N − 1 estados

## Regex → AFN → AFD
Construção do AFN por regex e conversão por λ-fecho (subconjuntos de estados).

## flex
Gerador de analisador léxico a partir de regex.

---

# 4. ANÁLISE SINTÁTICA

## Análise Sintática (Parsing)
Recebe tokens e gera a árvore (AST).

## Gramática Livre de Contexto (GLC)
Descreve a estrutura válida do programa.

## Derivação
Sequência de produções do símbolo inicial até os tokens.

## Ambiguidade
Mais de uma árvore para a mesma entrada.

Solução:
- reescrever a gramática
- precedência

## AST
Árvore de sintaxe abstrata, sem detalhes desnecessários.

## Recuperação de Erros

### Pânico
Descarta tokens até um token de sincronização.

Vantagem:
- simples, evita cascata de erros

Desvantagem:
- perde parte da entrada

### Produções de Erro
Produções que reconhecem erros comuns.

### Correção Automática
Busca o programa correto mais próximo.

Desvantagem:
- difícil de implementar e lenta

## Parser Descendente (Top-down)

### Recursivo Descendente
Uma função por não terminal, da esquerda para a direita.

Desvantagem:
- não aceita recursão à esquerda

### Preditivo LL(1)
Escolhe a produção com 1 token de lookahead.

Usa:
- FIRST
- FOLLOW
- tabela LL(1)

Exige:
- gramática sem recursão à esquerda
- gramática fatorada à esquerda
- sem ambiguidade

## Parser Ascendente (Bottom-up)

### Shift-Reduce
Empilha tokens (shift) e reduz handles (reduce).

Propriedades:
- derivação mais à direita
- handle sempre no topo da pilha

### Itens LR(0)
Estados das produções usados no AFD de prefixos viáveis.

### LR(0)
Sem lookahead.

### SLR(1)
Reduz só se o próximo token está no FOLLOW.

### LR(1)
Lookahead dentro de cada item.

Vantagem:
- mais poderoso

Desvantagem:
- tabela grande

### LALR(1)
LR(1) simplificado (estados mesclados).

---

# 5. TRADUÇÃO DIRIGIDA POR SINTAXE

## Tradução Dirigida por Sintaxe
Regras semânticas associadas às produções da gramática.

Usada para:
- calcular valores
- construir a AST
- checar declarações

## Atributo Sintetizado
Calculado a partir dos filhos (sobe na árvore).

## Atributo Herdado
Calculado a partir do pai ou irmãos (desce na árvore).

---

# 6. ANÁLISE SEMÂNTICA

## Análise Semântica
Última fase do front-end: verifica escopo e tipos.

## Escopo
Liga o uso de um identificador à sua declaração.

Estático:
- definido pelo texto do programa

Dinâmico:
- definido pela execução

## Tabela de Símbolos
Guarda identificadores por escopo.

Operações:
- enter_scope
- find_symbol
- add_symbol
- check_scope
- exit_scope

## Checagem de Tipos
Verifica se as operações são aplicadas aos tipos certos.

## Regras de Inferência
Se a hipótese é verdadeira, a conclusão é verdadeira.

Usa:
- ambiente de tipos (O, M, C)

## Subtipagem
Um tipo pode ser usado onde se espera o supertipo.

LUB:
- menor supertipo comum (if, ternário)

## Sistemas de Tipos
- estático × dinâmico
- nominal × estrutural
- "fraco" × "forte"
- declaração explícita × implícita

---

# 7. TIPAGEM

## Tipagem Estática
Erros detectados em tempo de compilação.

## Tipagem Dinâmica
Tipos verificados em tempo de execução.

## Tipo Estático × Tipo Dinâmico
Estático:
- tipo da expressão na compilação

Dinâmico:
- classe do objeto criado (new C)

## Soundness
Tipo dinâmico sempre ≤ tipo estático.

## SELF_TYPE
Tipo do objeto atual (this) no contexto.

Usado para:
- métodos que retornam o próprio objeto em subclasses

## Recuperação de Erros

### Object
Expressão com erro recebe tipo Object.

Desvantagem:
- erros em cascata

### ANY
Tipo subtipo de todos.

Vantagem:
- evita cascata

---

# 8. ORGANIZAÇÃO DO RUNTIME

## Ativação
Execução de uma função.

## Árvore de Ativação
Mostra as chamadas durante a execução.

## Vida × Escopo
Vida:
- dinâmica

Escopo:
- estático

## Registro de Ativação (Stack Frame)
Informação de uma chamada.

Contém:
- resultado
- argumentos
- link de controle
- endereço de retorno

## Memória do Programa
- código
- dados estáticos (globais)
- pilha (registros de ativação)
- heap (malloc/new)

Pilha e heap crescem em direções opostas.

## Alinhamento
Dados começam no início de uma palavra.

Usa:
- padding

## Máquina de Pilha
Pilha como único armazenamento.

Vantagem:
- geração de código simples

Desvantagem:
- muitos acessos à memória

## Máquina de Pilha de 1 Registrador
Topo da pilha no acumulador.

Vantagem:
- menos acessos à memória

---

# 9. GERAÇÃO DE CÓDIGO

## cgen
Gera código MIPS para cada expressão, de forma recursiva na árvore.

Registradores:
- $a0: acumulador
- $sp: topo da pilha
- $t1: temporário
- $fp: frame pointer
- $ra: endereço de retorno

Invariante:
- resultado em $a0, pilha preservada

## Chamada de Função
Caller:
- salva $fp e empilha argumentos

Callee:
- salva $ra, executa e desempilha o registro

## Temporários
Espaço fixo no registro de ativação.

Tamanho:
- 2 + n + NT(e)

## Layout de Objetos
Cabeçalho + atributos em offsets fixos.

Subclasse:
- estende o layout do pai

## Despacho Dinâmico
Método chamado pela tabela de despacho do objeto.

---

# 10. OTIMIZAÇÃO

## Representação Intermediária (IR)
Código de 3 endereços: `x := y op z`.

Vantagem:
- independente de máquina

## Bloco Básico
Sequência com uma entrada e uma saída.

## CFG
Grafo de fluxo de controle entre blocos básicos.

## Escopo das Otimizações
- local: bloco básico
- global: CFG da função
- interprocedural: módulo inteiro

## Onde Otimizar
AST:
- independente de máquina, alto nível demais

IR:
- independente de máquina e expõe oportunidades

Assembly:
- expõe oportunidades, mas depende da máquina

## Simplificação Algébrica
Remove ou simplifica operações (`x + 0`, `x * 1`).

## Redução de Força
Troca operação cara por barata (`x * 8` → `x << 3`).

## Propagação de Constantes
Substitui variáveis por constantes conhecidas.

## Eliminação de Código Morto
Remove código que não afeta a saída.

## SSA
Cada variável recebe valor uma única vez.

Vantagem:
- facilita subexpressão comum e propagação de cópia

## Subexpressão Comum
Reaproveita expressão já calculada.

## Propagação de Cópia
Depois de `w := x`, usa `x` no lugar de `w`.

## Peephole
Troca sequências curtas de instruções por melhores.

## Duplicação de Cauda
Copia o bloco de junção para cada predecessor.

Vantagem:
- permite especializar cada caminho

Desvantagem:
- aumenta o código

## Ordem das Otimizações
Achar a sequência ótima é NP-difícil.

---

# 11. ANÁLISE DE FLUXO

## Análise de Fluxo Global
Prova uma propriedade em todos os caminhos do CFG.

## Propagação de Constantes Global
Valores:
- ⊥: instrução nunca executa
- c: constante
- ⊤: não é constante

Regras:
- IN: junção dos OUT dos predecessores
- OUT: efeito da instrução

Início:
- entrada = ⊤, resto = ⊥

## Laços
Valores iniciais ⊥ quebram os ciclos; repete até estabilizar.

## Expressões Disponíveis
Expressões já calculadas em todos os caminhos.

Usa:
- gen, kill, IN, OUT

---

# 12. GERENCIAMENTO AUTOMÁTICO DE MEMÓRIA

## Coletor de Lixo
Libera memória de objetos que não serão usados.

Evita:
- vazamento
- ponteiro pendurado

## Alcançabilidade
Objeto alcançável a partir das raízes (registradores, pilha).

Inalcançável:
- lixo

## Mark & Sweep (Marcação e Varredura)
Marca os alcançáveis e varre o heap liberando o resto.

Vantagem:
- não move objetos

Desvantagem:
- fragmenta o heap

Detalhes:
- inversão de ponteiros
- bits de fase

## Stop & Copy (Parar e Copiar)
Copia os vivos para outro espaço e troca os papéis.

Vantagens:
- rápido (custo ∝ vivos)
- alocação simples
- compacta

Desvantagens:
- usa metade da memória
- move objetos

Usa:
- ponteiro de encaminhamento

## Coleta Conservadora
Em C/C++, o que parece ponteiro é tratado como ponteiro.

Desvantagem:
- não pode mover objetos

## Contagem de Referências
Libera o objeto quando o contador chega a zero.

Vantagens:
- incremental, sem pausas
- fácil de implementar

Desvantagens:
- não coleta ciclos
- custo em toda atribuição

---

# 13. ALOCAÇÃO DE REGISTRADORES

## Alocação de Registradores
Mapeia temporários para registradores físicos.

## Análise de Vida (Liveness)
Variável viva = valor ainda será lido.

Feita:
- de trás para frente no CFG

## RIG
Grafo de interferência entre variáveis vivas ao mesmo tempo.

## Coloração de Grafos
k cores = k registradores.

Desvantagem:
- NP-difícil

Heurística:
- remover nó com menos de k vizinhos e empilhar

## Spill
Variável guardada na memória quando faltam registradores.

---

# 14. QUANDO USAR CADA TÉCNICA

Reconhecer tokens:
- Regex + AFD

Gerar analisador léxico:
- flex

Parser simples, escrito à mão:
- Recursivo descendente
- LL(1)

Gramáticas de linguagens reais:
- SLR(1)
- LALR(1)
- LR(1)

Erros de sintaxe:
- Pânico
- Produções de erro

Erros de tipo sem cascata:
- ANY

Geração de código simples:
- Máquina de pilha

Contas com constantes:
- Propagação de constantes

Remover código sem efeito:
- Eliminação de código morto

Expressão repetida:
- Subexpressão comum
- Expressões disponíveis

Operação cara:
- Redução de força

Muitos objetos vivos, de vida longa:
- Mark & Sweep

Muito lixo e poucos vivos:
- Stop & Copy

C/C++:
- Coleta conservadora

Liberação imediata:
- Contagem de referências

Poucos registradores:
- Análise de vida + Coloração do RIG
