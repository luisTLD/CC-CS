import sys

TAM_PILHA = 100000
TAM_INSTRUCAO = 4

SEM_ARG = {
    "POP", "ADD", "SUB", "MUL", "DIV", "MOD", "NEG", "HALT",
    "EQ", "NEQ", "LT", "GT", "LE", "GE", "RET", "PRINT", "READ"
}
COM_ARG = {"PUSH", "STORE", "LOAD", "JMP", "JZ", "JNZ", "CALL", "LABEL"}

OPERACOES = {
    "ADD": lambda a, b: a + b,
    "SUB": lambda a, b: a - b,
    "MUL": lambda a, b: a * b,
    "DIV": lambda a, b: divide(a, b),
    "MOD": lambda a, b: resto(a, b),
    "EQ": lambda a, b: int(a == b),
    "NEQ": lambda a, b: int(a != b),
    "LT": lambda a, b: int(a < b),
    "GT": lambda a, b: int(a > b),
    "LE": lambda a, b: int(a <= b),
    "GE": lambda a, b: int(a >= b),
}


class ErroVM(Exception):
    pass


def int32(valor):
    valor &= 0xFFFFFFFF
    if valor >= 0x80000000:
        valor -= 0x100000000
    return valor


def divide(a, b):
    quociente = abs(a) // abs(b)
    return quociente if (a >= 0) == (b >= 0) else -quociente


def resto(a, b):
    return a - b * divide(a, b)


def eh_numero(texto):
    try:
        int(texto)
        return True
    except ValueError:
        return False


def separa_entrada(texto):
    linhas = texto.splitlines()

    for i, linha in enumerate(linhas):
        if linha.strip() == "---":
            dados = " ".join(linhas[i + 1:]).split()
            return linhas[:i], dados

    return linhas, []


def parse(linhas):
    programa = []
    rotulos = {}

    for numero, linha in enumerate(linhas):
        texto = linha.split("#", 1)[0].strip()

        if ":" in texto:
            nome, _, texto = texto.partition(":")
            nome = nome.strip()

            if not nome:
                raise ErroVM(f"invalid label at line {numero + 1}")
            if nome in rotulos:
                raise ErroVM(f"duplicate label '{nome}' at line {numero + 1}")

            rotulos[nome] = numero
            texto = texto.strip()

        if not texto:
            programa.append(None)
            continue

        partes = texto.split()
        op = partes[0].upper()

        if op not in SEM_ARG and op not in COM_ARG:
            raise ErroVM(f"invalid instruction '{partes[0]}' at line {numero + 1}")

        quantidade = len(partes) - 1
        esperada = 1 if op in COM_ARG else 0

        if quantidade != esperada:
            if esperada and quantidade == 0:
                raise ErroVM(f"missing operand for {op} at line {numero + 1}")
            raise ErroVM(f"invalid number of operands for {op} at line {numero + 1}")

        arg = partes[1] if esperada else None

        if op == "PUSH":
            if not eh_numero(arg):
                raise ErroVM(f"invalid value '{arg}' at line {numero + 1}")
            arg = int32(int(arg))

        if op == "LABEL":
            if arg in rotulos:
                raise ErroVM(f"duplicate label '{arg}' at line {numero + 1}")
            rotulos[arg] = numero
            programa.append(None)
        else:
            programa.append((op, arg))

    return programa, rotulos


def destino(alvo, rotulos, tamanho):
    if eh_numero(alvo):
        endereco = int(alvo)

        if (endereco < 0 or endereco % TAM_INSTRUCAO != 0
                or endereco // TAM_INSTRUCAO > tamanho):
            raise ErroVM(f"invalid address {endereco}")

        return endereco // TAM_INSTRUCAO

    if alvo not in rotulos:
        raise ErroVM(f"undefined label {alvo}")

    return rotulos[alvo]


class VM:
    def __init__(self, programa, rotulos, entrada):
        self.programa = programa
        self.rotulos = rotulos
        self.entrada = entrada
        self.pilha = []
        self.memoria = {}
        self.pc = 0

    def push(self, valor):
        if len(self.pilha) >= TAM_PILHA:
            raise ErroVM("stack overflow")
        self.pilha.append(int32(valor))

    def pop(self):
        if not self.pilha:
            raise ErroVM("stack underflow")
        return self.pilha.pop()

    def pula(self, alvo):
        self.pc = destino(alvo, self.rotulos, len(self.programa))

    def executa(self):
        while self.pc < len(self.programa):
            instrucao = self.programa[self.pc]
            self.pc += 1

            if instrucao is None:
                continue

            op, arg = instrucao

            if op == "PUSH":
                self.push(arg)

            elif op == "POP":
                self.pop()

            elif op in ("ADD", "SUB", "MUL", "DIV", "MOD"):
                b = self.pop()
                a = self.pop()

                if op in ("DIV", "MOD") and b == 0:
                    raise ErroVM("div by zero")

                self.push(OPERACOES[op](a, b))

            elif op == "NEG":
                self.push(-self.pop())

            elif op in ("EQ", "NEQ", "LT", "GT", "LE", "GE"):
                b = self.pop()
                a = self.pop()
                self.push(OPERACOES[op](a, b))

            elif op == "STORE":
                self.memoria[arg] = self.pop()

            elif op == "LOAD":
                if arg not in self.memoria:
                    raise ErroVM("undefined variable")
                self.push(self.memoria[arg])

            elif op == "JMP":
                self.pula(arg)

            elif op == "JZ":
                if self.pop() == 0:
                    self.pula(arg)

            elif op == "JNZ":
                if self.pop() != 0:
                    self.pula(arg)

            elif op == "CALL":
                alvo = destino(arg, self.rotulos, len(self.programa))
                self.push(self.pc * TAM_INSTRUCAO)
                self.pc = alvo

            elif op == "RET":
                self.pula(str(self.pop()))

            elif op == "PRINT":
                if self.pilha:
                    print(self.pilha[-1])

            elif op == "READ":
                if not self.entrada:
                    raise ErroVM("no input for READ")

                valor = self.entrada.pop(0)
                if not eh_numero(valor):
                    raise ErroVM(f"invalid input '{valor}'")

                self.push(int(valor))

            elif op == "HALT":
                return


def proxima_instrucao(indice, programa, alvos):
    indice += 1

    while indice < len(programa):
        if programa[indice] is not None:
            return indice if indice not in alvos else None
        if indice in alvos:
            return None
        indice += 1

    return None


def otimiza(linhas):
    programa, rotulos = parse(linhas)
    tamanho = len(programa)
    alvos = set(rotulos.values())

    for i, instrucao in enumerate(programa):
        if instrucao and instrucao[0] in ("JMP", "JZ", "JNZ", "CALL"):
            argumento = instrucao[1]
            if eh_numero(argumento):
                alvos.add(int(argumento) // TAM_INSTRUCAO)
            if instrucao[0] == "CALL":
                alvos.add(i + 1)

    saida = [linha.split("#", 1)[0].rstrip() for linha in linhas]
    feitas = []

    def apaga(*indices):
        for indice in indices:
            programa[indice] = None
            saida[indice] = ""

    mudou = True
    while mudou:
        mudou = False

        for i, instrucao in enumerate(programa):
            if instrucao is None:
                continue

            op, arg = instrucao
            j = proxima_instrucao(i, programa, alvos)

            if op == "PUSH" and j is not None:
                seguinte = programa[j]

                if seguinte[0] == "POP":
                    apaga(i, j)
                    feitas.append(f"lines {i + 1}-{j + 1}: PUSH and POP removed")
                    mudou = True
                    continue

                if seguinte[0] == "PUSH":
                    k = proxima_instrucao(j, programa, alvos)

                    if k is not None and programa[k][0] in OPERACOES:
                        b = programa[j][1]
                        operacao = programa[k][0]

                        if operacao in ("DIV", "MOD") and b == 0:
                            continue

                        resultado = int32(OPERACOES[operacao](arg, b))
                        programa[i] = ("PUSH", resultado)
                        saida[i] = f"PUSH {resultado}"
                        apaga(j, k)
                        feitas.append(
                            f"lines {i + 1}-{k + 1}: constant operation replaced with PUSH {resultado}"
                        )
                        mudou = True

            elif op == "JMP":
                try:
                    alvo = destino(arg, rotulos, tamanho)
                except ErroVM:
                    continue

                if alvo > i and all(programa[t] is None for t in range(i + 1, alvo)):
                    apaga(i)
                    feitas.append(f"line {i + 1}: JMP to the next instruction removed")
                    mudou = True

    for nome, indice in rotulos.items():
        original = linhas[indice].split("#", 1)[0].strip()
        if ":" in original or original.upper().startswith("LABEL "):
            saida[indice] = original

    return saida, feitas


def main():
    sys.stdin.reconfigure(encoding="utf-8-sig")
    texto = sys.stdin.read()
    linhas, entrada = separa_entrada(texto)

    try:
        if "--otimizar" in sys.argv:
            saida, feitas = otimiza(linhas)
            print("\n".join(saida))
            for item in feitas:
                print("# " + item, file=sys.stderr)
            return

        programa, rotulos = parse(linhas)
        VM(programa, rotulos, entrada).executa()

    except ErroVM as erro:
        print(f"# error: {erro}")


if __name__ == "__main__":
    main()
