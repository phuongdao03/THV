from typing import Annotated, Any
from urllib.parse import quote
from uuid import UUID

from fastapi import APIRouter, Query, Request, Response, status
from fastapi.responses import StreamingResponse

from app.core.schemas import (
    ErrorEnvelope,
    ListResponseMeta,
    PaginatedSuccessEnvelope,
    ResponseMeta,
    SuccessEnvelope,
)
from app.modules.auth.dependencies import CurrentPrincipalDependency
from app.modules.certificates.dependencies import (
    CertificateServiceDependency,
    CertificateVersionServiceDependency,
)
from app.modules.certificates.schemas import (
    CertificateCorrectionCandidateData,
    CertificateData,
    CertificateDetailData,
    CertificateVersionData,
    CertificateVersionRequest,
)
from app.modules.public.share_service import QrCodePngRenderer

router = APIRouter(prefix="/api/v1/certificates", tags=["certificates"])

RESPONSES: dict[int | str, dict[str, Any]] = {
    401: {"description": "Authentication is required.", "model": ErrorEnvelope},
    403: {"description": "Certificate access is forbidden.", "model": ErrorEnvelope},
    404: {"description": "Certificate not found.", "model": ErrorEnvelope},
    409: {"description": "Certificate is not ready.", "model": ErrorEnvelope},
}


@router.get(
    "",
    response_model=PaginatedSuccessEnvelope[list[CertificateData]],
    responses=RESPONSES,
)
async def list_certificates(
    request: Request,
    principal: CurrentPrincipalDependency,
    service: CertificateServiceDependency,
    dossier_id: Annotated[UUID | None, Query(alias="dossierId")] = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, alias="pageSize", ge=1, le=100),
) -> PaginatedSuccessEnvelope[list[CertificateData]]:
    rows, total = await service.list(
        principal,
        dossier_id=dossier_id,
        page=page,
        page_size=page_size,
    )
    return PaginatedSuccessEnvelope(
        data=[CertificateData.model_validate(row) for row in rows],
        meta=ListResponseMeta(
            request_id=request.state.request_id,
            page=page,
            page_size=page_size,
            total=total,
        ),
    )


@router.get(
    "/correction-candidates",
    response_model=PaginatedSuccessEnvelope[list[CertificateCorrectionCandidateData]],
    responses=RESPONSES,
)
async def list_certificate_correction_candidates(
    request: Request,
    principal: CurrentPrincipalDependency,
    service: CertificateServiceDependency,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, alias="pageSize", ge=1, le=100),
    search: str | None = Query(default=None, min_length=1, max_length=255),
) -> PaginatedSuccessEnvelope[list[CertificateCorrectionCandidateData]]:
    rows, total = await service.list_correction_candidates(
        principal,
        search=search,
        page=page,
        page_size=page_size,
    )
    return PaginatedSuccessEnvelope(
        data=[CertificateCorrectionCandidateData.model_validate(row) for row in rows],
        meta=ListResponseMeta(
            request_id=request.state.request_id,
            page=page,
            page_size=page_size,
            total=total,
        ),
    )


@router.get(
    "/{certificate_id}",
    response_model=SuccessEnvelope[CertificateDetailData],
    responses=RESPONSES,
)
async def get_certificate(
    certificate_id: UUID,
    request: Request,
    principal: CurrentPrincipalDependency,
    service: CertificateServiceDependency,
) -> SuccessEnvelope[CertificateDetailData]:
    detail = await service.get(principal, certificate_id)
    return SuccessEnvelope(
        data=CertificateDetailData(
            certificate=CertificateData.model_validate(detail.certificate),
            metadata=detail.metadata,
            metadata_hash=detail.metadata_hash,
            qr_payload=detail.qr_payload,
        ),
        meta=ResponseMeta(request_id=request.state.request_id),
    )


@router.get("/{certificate_id}/qr", response_class=Response, responses=RESPONSES)
async def certificate_qr(
    certificate_id: UUID,
    request: Request,
    principal: CurrentPrincipalDependency,
    service: CertificateServiceDependency,
) -> Response:
    detail = await service.get(principal, certificate_id)
    return Response(
        content=QrCodePngRenderer().render(detail.qr_payload),
        media_type="image/png",
        headers={
            "Cache-Control": "private, no-store",
            "Content-Disposition": 'inline; filename="certificate-qr.png"',
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.get(
    "/{certificate_id}/pdf", response_class=StreamingResponse, responses=RESPONSES
)
async def download_certificate_pdf(
    certificate_id: UUID,
    principal: CurrentPrincipalDependency,
    service: CertificateServiceDependency,
    inline: bool = False,
) -> StreamingResponse:
    content, filename = await service.download_pdf(principal, certificate_id)
    disposition_type = "inline" if inline else "attachment"
    disposition = f"{disposition_type}; filename*=UTF-8''{quote(filename, safe='')}"
    return StreamingResponse(
        iter((content,)),
        media_type="application/pdf",
        headers={
            "Content-Disposition": disposition,
            "Content-Length": str(len(content)),
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.get(
    "/{certificate_id}/versions",
    response_model=SuccessEnvelope[list[CertificateVersionData]],
    responses=RESPONSES,
)
async def list_certificate_versions(
    certificate_id: UUID,
    request: Request,
    principal: CurrentPrincipalDependency,
    service: CertificateVersionServiceDependency,
) -> SuccessEnvelope[list[CertificateVersionData]]:
    rows = await service.list_history(principal, certificate_id)
    return SuccessEnvelope(
        data=[CertificateVersionData.model_validate(row) for row in rows],
        meta=ResponseMeta(request_id=request.state.request_id),
    )


@router.get(
    "/{certificate_id}/versions/{version_no}/pdf",
    response_class=StreamingResponse,
    responses=RESPONSES,
)
async def download_certificate_version_pdf(
    certificate_id: UUID,
    version_no: int,
    principal: CurrentPrincipalDependency,
    service: CertificateServiceDependency,
) -> StreamingResponse:
    content, filename = await service.download_version_pdf(
        principal, certificate_id, version_no
    )
    disposition = f"attachment; filename*=UTF-8''{quote(filename, safe='')}"
    return StreamingResponse(
        iter((content,)),
        media_type="application/pdf",
        headers={
            "Content-Disposition": disposition,
            "Content-Length": str(len(content)),
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.post(
    "/{certificate_id}/version-requests",
    response_model=SuccessEnvelope[CertificateVersionData],
    status_code=status.HTTP_201_CREATED,
    responses=RESPONSES,
)
async def request_certificate_version(
    certificate_id: UUID,
    payload: CertificateVersionRequest,
    request: Request,
    principal: CurrentPrincipalDependency,
    service: CertificateVersionServiceDependency,
) -> SuccessEnvelope[CertificateVersionData]:
    version = await service.request(
        principal,
        certificate_id=certificate_id,
        dossier_version_id=payload.dossier_version_id,
        reason=payload.reason,
    )
    return SuccessEnvelope(
        data=CertificateVersionData.model_validate(version),
        meta=ResponseMeta(request_id=request.state.request_id),
    )
