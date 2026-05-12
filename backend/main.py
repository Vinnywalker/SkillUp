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

def extrair_nome(texto):

    linhas = texto.split("\n")

    for linha in linhas:

        linha = linha.strip()

        # ignora linhas vazias
        if not linha:
            continue

        # ignora emails
        if "@" in linha:
            continue

        # ignora telefone
        if re.search(r"\d{4,}", linha):
            continue

        # ignora títulos comuns
        palavras_proibidas = [
            "curriculo",
            "currículo",
            "telefone",
            "email",
            "linkedin",
            "github"
        ]

        if any(
            palavra in linha.lower()
            for palavra in palavras_proibidas
        ):
            continue

        # possível nome
        if (
            len(linha.split()) >= 2
            and len(linha) <= 40
        ):
            return linha

    return "Não identificado"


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