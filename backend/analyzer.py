import json
import os

from dotenv import load_dotenv
load_dotenv()

LLM_PROVIDER = os.getenv("LLM_PROVIDER", "anthropic").lower()
LLM_MAX_TOKENS = int(os.getenv("LLM_MAX_TOKENS", "2000"))

_DEFAULT_MODELS = {
    "anthropic": "claude-sonnet-4-20250514",
    "openai": "gpt-4o",
}
LLM_MODEL = os.getenv("LLM_MODEL", _DEFAULT_MODELS.get(LLM_PROVIDER, ""))

_REQUIRED_KEYS = {
    "anthropic": "ANTHROPIC_API_KEY",
    "openai": "OPENAI_API_KEY",
}

_required_key = _REQUIRED_KEYS.get(LLM_PROVIDER)
if _required_key and not os.getenv(_required_key):
    raise RuntimeError(f"{_required_key} environment variable is required when LLM_PROVIDER={LLM_PROVIDER}")

CRITERIA = [
    {
        "key": "greeting",
        "name": "Приветствие и представление",
        "description": "Менеджер представился, назвал компанию, создал доброжелательный тон"
    },
    {
        "key": "qualification",
        "name": "Квалификация клиента",
        "description": "Выяснил направление, даты, количество человек, бюджет"
    },
    {
        "key": "needs_identification",
        "name": "Выявление потребностей",
        "description": "Задавал открытые вопросы, понял пожелания клиента по отдыху"
    },
    {
        "key": "product_knowledge",
        "name": "Знание продукта",
        "description": "Называл конкретные отели, страны, преимущества, личный опыт"
    },
    {
        "key": "objection_handling",
        "name": "Работа с возражениями",
        "description": "Грамотно отработал возражения по цене, срокам, неизвестности направления"
    },
    {
        "key": "closing",
        "name": "Закрытие и следующий шаг",
        "description": "Назначил конкретное следующее действие: встречу, отправку подборки, перезвон"
    },
    {
        "key": "tone_and_style",
        "name": "Тон и стиль общения",
        "description": "Соответствие премиум-сегменту: уверенность, вежливость, отсутствие давления"
    },
]

SYSTEM_PROMPT = """Ты — эксперт по качеству продаж в сфере элитного туризма.
Твоя задача — оценить транскрипт звонка менеджера с клиентом по заданным критериям.

Отвечай ТОЛЬКО валидным JSON, без пояснений, без markdown-блоков.
"""


def analyze(transcript: str) -> dict:
    criteria_text = "\n".join([
        f"- {c['key']}: {c['name']} — {c['description']}"
        for c in CRITERIA
    ])

    user_prompt = f"""Оцени следующий транскрипт звонка.

КРИТЕРИИ ОЦЕНКИ (каждый от 0 до 10):
{criteria_text}

ТРАНСКРИПТ:
{transcript}

Верни JSON строго в формате:
{{
  "summary": "2-3 предложения: что прошло хорошо и что нужно улучшить",
  "total_score": <среднее по всем критериям, умноженное на 10, итого 0-100>,
  "scores": [
    {{
      "key": "<criterion_key>",
      "score": <0-10>,
      "comment": "1-2 предложения с конкретным примером из транскрипта"
    }}
  ]
}}"""

    if LLM_PROVIDER == "openai":
        text = _call_openai(user_prompt)
    else:
        text = _call_anthropic(user_prompt)

    return json.loads(text)


def _call_anthropic(user_prompt: str) -> str:
    import anthropic
    client = anthropic.Anthropic()
    response = client.messages.create(
        model=LLM_MODEL,
        max_tokens=LLM_MAX_TOKENS,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_prompt}],
    )
    return response.content[0].text


def _call_openai(user_prompt: str) -> str:
    import openai
    client = openai.OpenAI()
    response = client.chat.completions.create(
        model=LLM_MODEL,
        max_tokens=LLM_MAX_TOKENS,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
    )
    return response.choices[0].message.content
