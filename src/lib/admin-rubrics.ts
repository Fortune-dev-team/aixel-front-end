import { api } from "./api-endpoints";

export interface AdminRubricDescriptor {
    score: number;
    label: string | null;
    descriptor: string;
}

export interface AdminRubricCriterion {
    id: string;
    name: string;
    description: string | null;
    weight: number;
    descriptors: AdminRubricDescriptor[];
}

export interface AdminRubric {
    id: string;
    attribute_id: string;
    level_id: string;
    rubric_type: string;
    name: string;
    status: string;
    version: number;
    criteria: AdminRubricCriterion[];
}

type AdminRubricSummary = Omit<AdminRubric, "criteria">;

export async function loadAdminRubrics(): Promise<AdminRubric[]> {
    const rubrics = await api.adminAIGeneration.listRubrics<AdminRubricSummary[]>();
    return Promise.all(
        rubrics.map((rubric) =>
            api.adminAIGeneration.getRubric<AdminRubric>({
                pathParams: { id: rubric.id },
            }),
        ),
    );
}
