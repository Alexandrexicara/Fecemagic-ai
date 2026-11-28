"""NVIDIA Maxine Eye Contact NVCF adapter.

Based on NVIDIA-Maxine/nim-clients (MIT). This feature redirects gaze in
uploaded MP4 videos; it does not perform face identity replacement.
"""
import logging
import os

import grpc
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import Response

from nvidia.maxine.eyecontact.v1 import eyecontact_pb2, eyecontact_pb2_grpc

logger = logging.getLogger("facemagic.nvidia")

NVCF_TARGET = "grpc.nvcf.nvidia.com:443"
DEFAULT_FUNCTION_ID = "480bffcb-6fea-4571-9741-eb50212c9c0f"
MAX_INPUT_BYTES = 100 * 1024 * 1024
MAX_OUTPUT_BYTES = 150 * 1024 * 1024
CHUNK_BYTES = 64 * 1024
RPC_TIMEOUT_SECONDS = 600


def _nvidia_credentials():
    key = (os.getenv("NVIDIA_API_KEY") or "").strip()
    if not key:
        raise HTTPException(
            status_code=503,
            detail="A variável NVIDIA_API_KEY não está configurada no backend do Render.",
        )
    function_id = (
        os.getenv("NVIDIA_EYECONTACT_FUNCTION_ID") or DEFAULT_FUNCTION_ID
    ).strip()
    return key, function_id


def _video_chunks(upload):
    upload.file.seek(0)
    while True:
        chunk = upload.file.read(CHUNK_BYTES)
        if not chunk:
            break
        yield eyecontact_pb2.RedirectGazeRequest(video_file_data=chunk)


def _redirect_gaze(upload, api_key, function_id):
    metadata = (
        ("authorization", "Bearer " + api_key),
        ("function-id", function_id),
    )
    channel = grpc.secure_channel(
        NVCF_TARGET,
        grpc.ssl_channel_credentials(),
        options=[
            ("grpc.max_send_message_length", 2 * 1024 * 1024),
            ("grpc.max_receive_message_length", 2 * 1024 * 1024),
        ],
    )
    output = bytearray()
    try:
        stub = eyecontact_pb2_grpc.MaxineEyeContactServiceStub(channel)
        responses = stub.RedirectGaze(
            _video_chunks(upload),
            metadata=metadata,
            timeout=RPC_TIMEOUT_SECONDS,
        )
        for item in responses:
            if item.WhichOneof("stream_output") == "video_file_data":
                output.extend(item.video_file_data)
                if len(output) > MAX_OUTPUT_BYTES:
                    raise HTTPException(
                        status_code=502,
                        detail="O vídeo processado ultrapassou o limite de saída permitido.",
                    )
        if not output:
            raise HTTPException(
                status_code=502,
                detail="A NVIDIA concluiu a chamada sem retornar um vídeo processado.",
            )
        return bytes(output)
    except HTTPException:
        raise
    except grpc.RpcError as exc:
        code = exc.code()
        logger.warning("NVIDIA Eye Contact gRPC failed: code=%s", code.name if code else "UNKNOWN")
        if code == grpc.StatusCode.UNAUTHENTICATED or code == grpc.StatusCode.PERMISSION_DENIED:
            raise HTTPException(
                status_code=502,
                detail="A NVIDIA recusou a autenticação da NVIDIA_API_KEY ou a autorização da função Eye Contact.",
            )
        if code == grpc.StatusCode.RESOURCE_EXHAUSTED:
            raise HTTPException(
                status_code=429,
                detail="A NVIDIA informou limite ou cota excedida para o serviço Eye Contact.",
            )
        if code == grpc.StatusCode.DEADLINE_EXCEEDED:
            raise HTTPException(
                status_code=504,
                detail="O processamento NVIDIA excedeu o tempo limite de 10 minutos.",
            )
        raise HTTPException(
            status_code=502,
            detail="Não foi possível concluir o processamento NVIDIA Eye Contact. Verifique a disponibilidade da API.",
        )
    finally:
        channel.close()


def create_nvidia_router(current_user, require_approved):
    router = APIRouter(prefix="/api/engine", tags=["NVIDIA Maxine"])

    @router.post("/eye-contact")
    def eye_contact_video(
        video: UploadFile = File(...),
        user=Depends(current_user),
    ):
        require_approved(user)
        filename = (video.filename or "").lower()
        content_type = (video.content_type or "").split(";")[0].lower()
        if not filename.endswith(".mp4") or content_type not in {
            "video/mp4",
            "application/octet-stream",
        }:
            raise HTTPException(
                status_code=415,
                detail="O NVIDIA Eye Contact aceita somente arquivo MP4 com vídeo H.264.",
            )
        video.file.seek(0, 2)
        size = video.file.tell()
        video.file.seek(0)
        if size <= 0 or size > MAX_INPUT_BYTES:
            raise HTTPException(
                status_code=413,
                detail="O MP4 está vazio ou ultrapassa o limite NVIDIA de 100 MiB.",
            )
        signature = video.file.read(32)
        video.file.seek(0)
        if b"ftyp" not in signature:
            raise HTTPException(status_code=400, detail="O arquivo enviado não parece ser um MP4 válido.")

        api_key, function_id = _nvidia_credentials()
        processed = _redirect_gaze(video, api_key, function_id)
        return Response(
            content=processed,
            media_type="video/mp4",
            headers={
                "Content-Disposition": 'attachment; filename="facemagic-eye-contact.mp4"',
                "X-FaceMagic-Engine": "NVIDIA-Maxine-Eye-Contact",
            },
        )

    return router
