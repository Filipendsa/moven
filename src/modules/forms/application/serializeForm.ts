import { Form } from "@/modules/forms/domain/entities/Form";

export function serializeForm(form: Form) {
  return {
    id: form.id,
    slug: form.slug,
    title: form.title,
    description: form.description || "",
    status: form.status,
    questions: form.questions,
    settings: form.settings,
    responseCount: form.responseCount,
    publishedAt: form.publishedAt ? form.publishedAt.toISOString() : null,
    closedAt: form.closedAt ? form.closedAt.toISOString() : null,
    createdAt: form.createdAt.toISOString(),
    updatedAt: form.updatedAt.toISOString(),
  };
}
