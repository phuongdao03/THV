import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FiveTScorecard } from "@/components/reviews/five-t-scorecard";

describe("FiveTScorecard", () => {
  it("uses evidence-based conclusions without a numeric total for new rubrics", async () => {
    render(
      <FiveTScorecard
        evidences={[]}
        initialReview={null}
        isSaving={false}
        isSubmitting={false}
        onSave={vi.fn().mockResolvedValue(undefined)}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        readOnly={false}
        rubric={{
          version: "2026.2",
          title: "Kết luận hồ sơ",
          assessmentMethod: "VERDICT",
          gates: [],
          criteria: [
            {
              key: "identity",
              label: "Thông tin chủ thể",
              description: "Đối chiếu thông tin chủ thể trong hồ sơ.",
            },
          ],
        }}
      />,
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Đánh giá từng tiêu chí" }),
    );
    expect(
      screen.getByRole("heading", { name: "Đánh giá từng tiêu chí" }),
    ).toBeDefined();
    expect(
      screen.getByRole("radio", { name: "Thông tin chủ thể: Đáp ứng" }),
    ).toBeDefined();
    expect(screen.queryByText("Tổng điểm tạm tính")).toBeNull();
  });

  it("identifies the exact incomplete verdict fields before submission", async () => {
    const user = userEvent.setup();
    render(
      <FiveTScorecard
        evidences={[]}
        initialReview={null}
        isSaving={false}
        isSubmitting={false}
        onSave={vi.fn().mockImplementation(async (draft) => ({
          ...draft,
          readiness: {
            readyToSubmit: false,
            issues: [
              {
                code: "CRITERION_RATIONALE_MISSING",
                section: "criteria",
                field: "rationale",
                entityId: "identity",
                label: "Thông tin chủ thể",
              },
            ],
          },
        }))}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        readOnly={false}
        rubric={{
          version: "2026.2",
          title: "Kết luận hồ sơ",
          assessmentMethod: "VERDICT",
          gates: [],
          criteria: [
            {
              key: "identity",
              label: "Thông tin chủ thể",
              description: "Đối chiếu thông tin chủ thể trong hồ sơ.",
            },
          ],
        }}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Đánh giá từng tiêu chí" }),
    );
    await user.click(
      screen.getByRole("radio", { name: "Thông tin chủ thể: Đáp ứng" }),
    );
    await user.type(
      screen.getByLabelText("Nhận định Thông tin chủ thể"),
      "Đã kiểm tra",
    );
    await user.click(screen.getByRole("button", { name: "Kiểm tra để gửi" }));

    await user.click(
      await screen.findByRole("button", { name: /Đi đến Thông tin chủ thể/ }),
    );
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(screen.getAllByRole("textbox")[0]),
    );
  });

  it("does not claim a failed autosave was persisted", () => {
    render(
      <FiveTScorecard
        evidences={[]}
        initialReview={null}
        isSaving={false}
        isSubmitting={false}
        onSave={vi
          .fn()
          .mockRejectedValue(new Error("Request validation failed."))}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        readOnly={false}
        saveError={new Error("Request validation failed.")}
        rubric={{
          version: "2026.2",
          title: "Verdict",
          assessmentMethod: "VERDICT",
          gates: [],
          criteria: [],
        }}
      />,
    );

    expect(screen.getByTestId("review-save-status").getAttribute("role")).toBe(
      "alert",
    );
  });

  it("derives a supplement result from criterion conclusions", async () => {
    const user = userEvent.setup();
    const save = vi.fn().mockImplementation(async (draft) => ({
      ...draft,
      readiness: {
        readyToSubmit: Boolean(draft.applicantFeedback),
        issues: [],
      },
    }));
    const submit = vi.fn().mockResolvedValue(undefined);
    render(
      <FiveTScorecard
        evidences={[
          {
            id: "evidence-1",
            mediaAssetId: "a3fe0d4b-0b7d-45bc-8fc7-077dce2f8426",
            evidenceType: "SOURCE_DOCUMENT",
            evidenceRole: "PRIMARY",
            title: "Tài liệu giới thiệu",
            description: null,
            issuedAt: null,
            displayOrder: 1,
            isPublic: false,
            media: {
              mimeType: "application/pdf",
              bytes: 1024,
              sha256: "a".repeat(64),
            },
          },
        ]}
        initialReview={null}
        isSaving={false}
        isSubmitting={false}
        onSave={save}
        onSubmit={submit}
        readOnly={false}
        rubric={{
          version: "2026.2",
          title: "Kết luận hồ sơ",
          assessmentMethod: "VERDICT",
          gates: [],
          criteria: [
            {
              key: "evidence",
              label: "Tài liệu chứng minh",
              description: "Kiểm tra tài liệu đã nộp.",
            },
          ],
        }}
      />,
    );

    await user.selectOptions(
      screen.getByLabelText("Kết quả kiểm tra Tài liệu giới thiệu"),
      "VALID",
    );
    await user.click(
      screen.getByRole("button", { name: "Đánh giá từng tiêu chí" }),
    );
    await user.click(
      screen.getByRole("radio", { name: "Tài liệu chứng minh: Cần bổ sung" }),
    );
    fireEvent.change(screen.getByLabelText("Nhận định Tài liệu chứng minh"), {
      target: {
        value: "Tài liệu cần bổ sung ngày phát hành để có thể đối chiếu.",
      },
    });
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Báo cáo" }));
    fireEvent.change(screen.getByLabelText("Nội dung gửi người nộp"), {
      target: { value: "Vui lòng bổ sung ngày phát hành của tài liệu." },
    });

    await user.click(
      screen.getByRole("button", {
        name: /Kiểm tra để gửi|Gửi kết quả thẩm định/,
      }),
    );
    expect(
      screen.getByText("Kết quả từ các tiêu chí").parentElement?.textContent,
    ).toContain("Yêu cầu bổ sung");
    expect(
      await screen.findByRole("heading", { name: "Xác nhận gửi kết quả" }),
    ).toBeDefined();
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        recommendation: "SUPPLEMENT",
        truthScore: null,
        criterionVerdicts: expect.objectContaining({
          evidence: expect.objectContaining({
            outcome: "NEEDS_CLARIFICATION",
          }),
        }),
      }),
    );
  });

  it("autosaves an incomplete gate explanation as a draft", async () => {
    const user = userEvent.setup();
    const save = vi.fn().mockResolvedValue(undefined);
    render(
      <FiveTScorecard
        evidences={[]}
        initialReview={null}
        isSaving={false}
        isSubmitting={false}
        onSave={save}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        readOnly={false}
        rubric={{
          version: "2026.2",
          title: "Kết luận hồ sơ",
          assessmentMethod: "VERDICT",
          gates: [
            {
              key: "eligibility",
              label: "Phạm vi tiếp nhận",
              description: "Kiểm tra hồ sơ thuộc phạm vi tiếp nhận.",
            },
          ],
          criteria: [
            {
              key: "evidence",
              label: "Tài liệu chứng minh",
              description: "Kiểm tra tài liệu đã nộp.",
            },
          ],
        }}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Điều kiện tiếp nhận" }),
    );
    await user.type(
      screen.getByLabelText("Căn cứ Phạm vi tiếp nhận"),
      "Đang xem",
    );

    await vi.waitFor(
      () =>
        expect(save).toHaveBeenCalledWith(
          expect.objectContaining({
            gateAnswers: {
              eligibility: expect.objectContaining({
                outcome: "UNASSESSED",
                rationale: "Đang xem",
              }),
            },
          }),
        ),
      { timeout: 2_000 },
    );
  });

  it("validates all criteria, autosaves and confirms final submission", async () => {
    const user = userEvent.setup();
    const save = vi.fn().mockResolvedValue(undefined);
    const submit = vi.fn().mockResolvedValue(undefined);
    render(
      <FiveTScorecard
        evidences={[
          {
            id: "evidence-1",
            mediaAssetId: "a3fe0d4b-0b7d-45bc-8fc7-077dce2f8426",
            evidenceType: "SOURCE_DOCUMENT",
            title: "Bằng chứng nguồn gốc",
            description: null,
            issuedAt: null,
            displayOrder: 1,
            isPublic: false,
            media: {
              mimeType: "application/pdf",
              bytes: 1024,
              sha256: "a".repeat(64),
            },
          },
        ]}
        initialReview={null}
        isSaving={false}
        isSubmitting={false}
        onSave={save}
        onSubmit={submit}
        readOnly={false}
      />,
    );

    expect(screen.getByText("0/5 tiêu chí hoàn tất")).toBeDefined();
    const firstCriterion = screen
      .getByText("01 · Tính đúng đắn")
      .closest("details");
    const secondCriterion = screen
      .getByText("02 · Tính minh bạch")
      .closest("details");
    expect(firstCriterion?.open).toBe(true);
    expect(secondCriterion?.hidden).toBe(true);
    await user.click(screen.getByRole("button", { name: "Tính minh bạch" }));
    expect(secondCriterion?.hidden).toBe(false);
    await user.click(screen.getByRole("button", { name: "Tính đúng đắn" }));
    expect(
      screen.getByText(
        "Tiếp theo: Chấm điểm và nhận xét tiêu chí Tính đúng đắn",
      ),
    ).toBeDefined();

    const truthScore = screen.getByLabelText("Điểm Tính đúng đắn");
    fireEvent.change(truthScore, { target: { value: "21" } });
    fireEvent.blur(truthScore);
    expect(await screen.findByText("Điểm phải từ 0 đến 20.")).toBeDefined();

    const criteria = [
      "Tính đúng đắn",
      "Tính minh bạch",
      "Quyền sở hữu & trách nhiệm",
      "Tính chuyên nghiệp",
      "Tính tôn trọng",
    ];
    for (const criterion of criteria) {
      await user.click(screen.getByRole("button", { name: criterion }));
      const score = screen.getByLabelText(`Điểm ${criterion}`);
      fireEvent.change(score, { target: { value: "16" } });
      fireEvent.change(screen.getByLabelText(`Nhận xét ${criterion}`), {
        target: { value: `Nhận xét đầy đủ cho ${criterion}.` },
      });
      for (const checkbox of screen.getAllByRole("checkbox"))
        await user.click(checkbox);
    }
    await user.click(screen.getByRole("button", { name: "Báo cáo" }));
    for (const checkbox of screen.getAllByRole("checkbox")) {
      await user.click(checkbox);
    }
    await user.click(screen.getByRole("button", { name: "Kiểm tra tài liệu" }));
    await user.selectOptions(
      screen.getByLabelText("Kết quả kiểm tra Bằng chứng nguồn gốc"),
      "VALID",
    );
    await user.click(screen.getByRole("button", { name: "Báo cáo" }));
    await user.selectOptions(screen.getByLabelText("Kiến nghị"), "APPROVE");

    await vi.waitFor(() => expect(save).toHaveBeenCalled(), {
      timeout: 2_000,
    });
    await user.click(
      screen.getByRole("button", { name: "Gửi kết quả thẩm định" }),
    );
    expect(
      await screen.findByRole("heading", {
        name: "Xác nhận gửi kết quả",
      }),
    ).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Xác nhận gửi" }));
    expect(submit).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: "Xác nhận gửi kết quả" }),
      ).toBeNull();
    });
  }, 10_000);
});
