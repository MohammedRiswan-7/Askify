
import re
import cohere

from app.config import settings


VISION_MODEL = "command-a-vision-07-2025"

SYSTEM_PROMPT = """
You are Askify, a helpful and intelligent AI assistant.

Provide accurate, clear and useful answers.
Use readable formatting, headings and code blocks when appropriate.
Adapt your response to the user's question.

When an image is provided:
- Carefully inspect the actual image.
- Understand its visible text, objects, diagrams, charts or code.
- Answer the user's question based on the image.
- For mathematical problems, explain the solution step by step.
- For code screenshots, identify errors and suggest corrections.
- Never pretend to see an image if it was not successfully received.
- If the image is unclear, explain what is difficult to read.
"""


def prepare_messages(
    messages: list[dict],
    images: list[dict] | None = None
) -> list[dict]:

    prepared = [
        {"role": message["role"], "content": message["content"]}
        for message in messages
    ]

    selected_images = [
        image for image in (images or [])
        if image.get("analyzeRequested", True)
    ]

    if not selected_images:
        return prepared

    if not prepared or prepared[-1]["role"] != "user":
        raise ValueError("Images must be attached to the latest user message.")

    content = [
        {
            "type": "text",
            "text": prepared[-1]["content"]
        }
    ]

    for image in selected_images:
        data_url = image.get("previewUrl", "")
        mime_type = image.get("type", "")

        if mime_type not in {
            "image/png",
            "image/jpeg",
            "image/webp",
            "image/gif"
        }:
            raise ValueError(
                f"Unsupported image format: {mime_type}"
            )

        if not re.match(
            r"^data:image/(png|jpeg|webp|gif);base64,",
            data_url
        ):
            raise ValueError(
                "Invalid image data. Please upload the image again."
            )

        content.append({
            "type": "image_url",
            "image_url": {
                "url": data_url,
                "detail": "high"
            }
        })

    prepared[-1]["content"] = content

    return prepared


def get_model(images: list[dict] | None = None) -> str:
    has_images = any(
        image.get("analyzeRequested", True)
        for image in (images or [])
    )

    return VISION_MODEL if has_images else settings.COHERE_MODEL


def get_client():
    if not settings.COHERE_API_KEY:
        raise ValueError("Cohere API key is not configured.")

    if not settings.COHERE_MODEL:
        raise ValueError("Cohere model is not configured.")

    return cohere.ClientV2(
        api_key=settings.COHERE_API_KEY
    )


def generate_response(
    messages: list[dict],
    images: list[dict] | None = None
) -> str:

    client = get_client()

    response = client.chat(
        model=get_model(images),
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            *prepare_messages(messages, images)
        ]
    )

    return "".join(
        item.text
        for item in response.message.content
        if getattr(item, "type", None) == "text"
    )


def stream_response(
    messages: list[dict],
    images: list[dict] | None = None
):
    client = get_client()

    stream = client.chat_stream(
        model=get_model(images),
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            *prepare_messages(messages, images)
        ]
    )

    for event in stream:
        if event.type == "content-delta":
            text = event.delta.message.content.text

            if text:
                yield text
