import { NextResponse } from "next/server";
import { requireAdminAuth } from "@/shared/infrastructure/auth/adminGuard";
import { SupabaseFormRepository } from "@/modules/forms/infrastructure/persistence/SupabaseFormRepository";
import { ManageFormsUseCase } from "@/modules/forms/application/use-cases/ManageFormsUseCase";
import { serializeForm } from "@/modules/forms/application/serializeForm";

const formRepo = new SupabaseFormRepository();
const manageForms = new ManageFormsUseCase(formRepo);

export async function GET(request: Request) {
  const auth = await requireAdminAuth(request);
  if (!auth.ok) return auth.response;

  try {
    const forms = await formRepo.listAll();
    return NextResponse.json({
      forms: forms.map(serializeForm),
    });
  } catch (err) {
    console.error("GET /api/admin/forms error:", err);
    return NextResponse.json(
      { error: "Erro ao listar formulários." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminAuth(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const result = await manageForms.create({
      title: String(body.title || "Novo Formulário"),
      description: body.description ? String(body.description) : undefined,
      questions: Array.isArray(body.questions) ? body.questions : [],
      settings: body.settings || {},
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { form: serializeForm(result.value) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/forms error:", err);
    return NextResponse.json(
      { error: "Erro ao criar formulário." },
      { status: 500 }
    );
  }
}
