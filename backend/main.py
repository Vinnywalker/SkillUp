from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import fitz
import re

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==============================
# 🧠 BASE DE SKILLS
# ==============================

HARD_SKILLS = [
    "React",
    "Node.js",
    "Python",
    "Java",
    "SQL",
    "Docker",
    "AWS",
    "Git",
    "Linux",
    "TypeScript",
    "Power BI",
    "Firebase",
    "MongoDB",
    "REST API",
    "C#"
]

SOFT_SKILLS = [
    "Comunicação",
    "Liderança",
    "Trabalho em equipe",
    "Proatividade",
    "Organização",
    "Criatividade",
    "Resiliência",
    "Pensamento crítico"
]

# ==============================
# 📄 EXTRAIR TEXTO PDF
# ==============================

def extrair_texto_pdf(arquivo):

    texto = ""

    pdf = fitz.open(
        stream=arquivo,
        filetype="pdf"
    )

    for pagina in pdf:
        texto += pagina.get_text()

    return texto


# ==============================
# 👤 EXTRAIR NOME
# ==============================

# ==============================
# 👤 EXTRAIR NOME
# ==============================

def extrair_nome(texto):

    linhas = [
        linha.strip()
        for linha in texto.split("\n")
        if linha.strip()
    ]


    # 1) procura padrão "Nome:"
    for linha in linhas:

        if linha.lower().startswith("nome"):

            partes = linha.split(":")

            if len(partes) > 1:
                nome = partes[1].strip()

                if len(nome.split()) >= 2:
                    return nome



    # 2) pega primeira linha com cara de nome
    for linha in linhas[:10]:

        # ignora informações comuns
        ignorar = [
            "curriculo",
            "currículo",
            "resumo",
            "objetivo",
            "experiência",
            "experiencia",
            "formação",
            "formacao",
            "habilidades",
            "skills",
            "perfil",
            "email",
            "telefone",
            "linkedin",
            "github"
        ]


        if any(
            palavra in linha.lower()
            for palavra in ignorar
        ):
            continue


        # ignora frases grandes
        palavras = linha.split()


        if (
            2 <= len(palavras) <= 5
            and len(linha) <= 50
        ):

            # evita frases
            if not linha.endswith("."):

                return linha



    return "Não identificado"



def validar_nome(texto):

    bloqueados = [
        "curriculo",
        "currículo",
        "skillup",
        "resumo",
        "profissional",
        "objetivo",
        "experiência",
        "experiencia",
        "formação",
        "formacao",
        "hard skills",
        "soft skills",
        "busco",
        "aprender",
        "trabalhar",
        "desenvolver",
        "conhecimento"
    ]


    texto_lower = texto.lower()


    if any(
        palavra in texto_lower
        for palavra in bloqueados
    ):
        return False


    if "@" in texto:
        return False


    if re.search(r"\d", texto):
        return False


    palavras = texto.split()


    # nome humano normalmente:
    # Vinicius Fernandes Betti
    if len(palavras) < 2 or len(palavras) > 4:
        return False


    # evita frases gigantes
    if len(texto) > 45:
        return False


    return True


# ==============================
# 🔎 DETECTAR SKILLS
# ==============================

def detectar_skills(texto):

    hard_encontradas = []
    soft_encontradas = []

    texto_lower = texto.lower()

    # HARD SKILLS
    for skill in HARD_SKILLS:

        if skill.lower() in texto_lower:
            hard_encontradas.append(skill)

    # SOFT SKILLS
    for skill in SOFT_SKILLS:

        if skill.lower() in texto_lower:
            soft_encontradas.append(skill)

    return {
        "hard_skills": hard_encontradas,
        "soft_skills": soft_encontradas
    }


# ==============================
# 🧠 GERAR RESUMO IA
# ==============================

def gerar_resumo(nome, hard, soft):

    if nome == "Não identificado":
        nome = "O candidato"

    resumo = f"{nome} possui "

    if hard:
        resumo += (
            f"conhecimento em "
            f"{', '.join(hard)}"
        )

    if hard and soft:
        resumo += " e também demonstra "

    if soft:
        resumo += (
            f"soft skills como "
            f"{', '.join(soft)}"
        )

    resumo += "."

    return resumo


# ==============================
# 🚀 ROTA UPLOAD
# ==============================

@app.post("/upload")
async def upload_pdf(
    file: UploadFile = File(...)
):

    conteudo = await file.read()

    texto = extrair_texto_pdf(conteudo)

    nome = extrair_nome(texto)

    skills = detectar_skills(texto)

    resumo = gerar_resumo(
        nome,
        skills["hard_skills"],
        skills["soft_skills"]
    )

    return {

        "nome": nome,

        "arquivo": file.filename,

        "hard_skills":
            skills["hard_skills"],

        "soft_skills":
            skills["soft_skills"],

        "resumo": resumo,

        "texto_extraido": texto[:1000]
    }