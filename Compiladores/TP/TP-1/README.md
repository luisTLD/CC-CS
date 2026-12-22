# TP-1 - Compiladores

Interpretador de bytecode para uma máquina virtual de pilha. O enunciado está em `Enunciado.pdf`.

## Funcionalidades
- Leitura do bytecode pela entrada padrão (UTF-8) e resultado na saída padrão
- Parser com rótulos (`NOME:` e `LABEL nome`), comentários com `#` e linhas vazias
- Endereço numérico de salto = linha × 4 (`JMP`, `JZ`, `JNZ`, `CALL`)
- Máquina de pilha com memória de variáveis: `PUSH`, `POP`, `ADD`, `SUB`, `MUL`, `DIV`, `MOD`, `NEG`, `STORE`, `LOAD`, comparações, desvios, `CALL`/`RET`, `PRINT`, `READ` e `HALT`
- Inteiros de 32 bits com sinal e divisão truncada para zero
- Erros de execução no formato `# error: ...` (`div by zero`, `stack overflow`, `stack underflow`, `undefined variable`)
- Otimização peephole: cálculo de operações com constantes, remoção de `PUSH` seguido de `POP` e de saltos para a instrução seguinte

## Arquivos
| Arquivo | Conteúdo |
|---|---|
| `interpretador.py` | parser, máquina virtual (`VM`) e otimizador (`otimiza`) |
| `exemplos_otimizacao/ex1_contas_constantes.txt` | exemplo 1: contas com constantes |
| `exemplos_otimizacao/ex1_contas_constantes.otimizado` | exemplo 1 otimizado |
| `exemplos_otimizacao/ex2_let_do_enunciado.txt` | exemplo 2: `let x = 3 + 5` do enunciado |
| `exemplos_otimizacao/ex2_let_do_enunciado.otimizado` | exemplo 2 otimizado |
| `exemplos_otimizacao/ex3_condicao_constante.txt` | exemplo 3: condição constante |
| `exemplos_otimizacao/ex3_condicao_constante.otimizado` | exemplo 3 otimizado |
| `exemplos_otimizacao/ex4_push_pop.txt` | exemplo 4: `PUSH` seguido de `POP` |
| `exemplos_otimizacao/ex4_push_pop.otimizado` | exemplo 4 otimizado |
| `exemplos_otimizacao/ex5_salto_inutil.txt` | exemplo 5: salto para a instrução seguinte |
| `exemplos_otimizacao/ex5_salto_inutil.otimizado` | exemplo 5 otimizado |

## Executar
Requisitos: Python 3.7 ou superior (sem bibliotecas externas).

```
cd codigo
python interpretador.py < programa.txt
```

Valores do `READ` ficam no fim do arquivo, depois de uma linha `---`:

```
READ
READ
ADD
PRINT
---
20 22
```

Otimização (imprime o bytecode otimizado):

```
cd codigo
python interpretador.py --otimizar < exemplos_otimizacao/ex1_contas_constantes.txt
```
