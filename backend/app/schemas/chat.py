
from typing import Literal
from pydantic import BaseModel, Field, ConfigDict


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=20000)


class ChatImage(BaseModel):
    id: str
    name: str
    type: str
    previewUrl: str = Field(min_length=1)
    analyzeRequested: bool = True


class ChatRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    conversation_id: str = Field(
        alias="conversationId",
        min_length=1,
        max_length=100
    )

    messages: list[ChatMessage] = Field(
        min_length=1,
        max_length=30
    )

    images: list[ChatImage] = Field(
        default_factory=list,
        max_length=5
    )


class ChatResponse(BaseModel):
    reply: str
    model: str
