
import json
import logging

from fastapi import APIRouter, HTTPException, Depends
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import StreamingResponse
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.cohere_service import generate_response, stream_response
from app.dependencies.auth import get_current_user_or_guest
from app.database import get_db, SessionLocal
from app.models.user import User
from app.models.conversation import Conversation
from app.models.message import Message


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api",
    tags=["AI Chat"]
)


def get_or_create_conversation(
    db: Session,
    conversation_id: str,
    user_id: int,
    first_message: str
):
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == user_id
    ).first()

    if conversation:
        return conversation

    existing = db.query(Conversation).filter(
        Conversation.id == conversation_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found."
        )

    cleaned_message = " ".join(first_message.split())
    title = cleaned_message[:44]

    if len(cleaned_message) > 44:
        title += "..."

    conversation = Conversation(
        id=conversation_id,
        user_id=user_id,
        title=title or "New conversation"
    )

    db.add(conversation)
    db.commit()
    db.refresh(conversation)

    return conversation


def save_user_message(
    db: Session,
    conversation: Conversation,
    content: str
):
    message = Message(
        conversation_id=conversation.id,
        role="user",
        content=content
    )

    conversation.updated_at = func.now()

    db.add(message)
    db.commit()
    db.refresh(message)

    return message


def save_assistant_message(
    db: Session,
    conversation: Conversation,
    content: str
):
    message = Message(
        conversation_id=conversation.id,
        role="assistant",
        content=content
    )

    conversation.updated_at = func.now()

    db.add(message)
    db.commit()


def prepare_image_data(request: ChatRequest) -> list[dict]:
    return [
        image.model_dump(by_alias=True)
        for image in request.images
    ]


@router.post("/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_or_guest)
):
    messages = [
        message.model_dump()
        for message in request.messages
    ]

    if not messages or messages[-1]["role"] != "user":
        raise HTTPException(
            status_code=400,
            detail="The last message must be from the user."
        )

    images = prepare_image_data(request)

    conversation = get_or_create_conversation(
        db,
        request.conversation_id,
        current_user.id,
        messages[-1]["content"]
    )

    try:
        save_user_message(
            db,
            conversation,
            messages[-1]["content"]
        )

        reply = await run_in_threadpool(
            generate_response,
            messages,
            images
        )

        if not reply.strip():
            raise ValueError("Cohere returned an empty response.")

        save_assistant_message(
            db,
            conversation,
            reply
        )

        return ChatResponse(
            reply=reply,
            model="Cohere"
        )

    except HTTPException:
        db.rollback()
        raise

    except ValueError as error:
        db.rollback()
        logger.exception("AI configuration or response error")

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    except Exception:
        db.rollback()
        logger.exception("AI chat generation failed")

        raise HTTPException(
            status_code=502,
            detail="AI service is temporarily unavailable. Please try again."
        )


@router.post("/chat/stream")
async def chat_stream(
    request: ChatRequest,
    current_user: User = Depends(get_current_user_or_guest)
):
    messages = [
        message.model_dump()
        for message in request.messages
    ]

    if not messages or messages[-1]["role"] != "user":
        raise HTTPException(
            status_code=400,
            detail="The last message must be from the user."
        )

    conversation_id = request.conversation_id
    user_id = current_user.id
    user_content = messages[-1]["content"]
    images = prepare_image_data(request)

    def generate():
        full_reply = ""

        with SessionLocal() as db:
            try:
                conversation = get_or_create_conversation(
                    db,
                    conversation_id,
                    user_id,
                    user_content
                )

                save_user_message(
                    db,
                    conversation,
                    user_content
                )

                for text in stream_response(messages, images):
                    if text:
                        full_reply += text

                        yield (
                            f"data: {json.dumps({'text': text})}\n\n"
                        )

                if not full_reply.strip():
                    raise ValueError(
                        "Cohere returned an empty streaming response."
                    )

                save_assistant_message(
                    db,
                    conversation,
                    full_reply
                )

                yield "data: [DONE]\n\n"

            except Exception:
                db.rollback()

                logger.exception(
                    "Askify AI streaming failed. User ID: %s, Conversation ID: %s",
                    user_id,
                    conversation_id
                )

                error_data = {
                    "error": "AI streaming failed."
                }

                yield (
                    f"data: {json.dumps(error_data)}\n\n"
                )

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no"
        }
    )
