const GHL_BASE_URL = "https://services.leadconnectorhq.com";
const GHL_API_VERSION = "2021-07-28";

function getAuthHeaders() {
  const apiKey = process.env.GHL_API_KEY;
  if (!apiKey) {
    throw new Error("GHL_API_KEY is not configured");
  }

  return {
    Authorization: `Bearer ${apiKey}`,
    Version: GHL_API_VERSION,
    "Content-Type": "application/json",
  };
}

async function ghlFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${GHL_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...getAuthHeaders(),
      ...init.headers,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GHL API error (${res.status}): ${body}`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export interface GhlContactInput {
  firstName?: string;
  lastName?: string;
  name?: string;
  email: string;
  phone?: string;
  tags?: string[];
}

export interface GhlContactResponse {
  contact: { id: string; [key: string]: unknown };
}

/** Create or update a contact in GHL, scoped to the configured location. */
export async function upsertContact(
  input: GhlContactInput
): Promise<GhlContactResponse> {
  const locationId = process.env.GHL_LOCATION_ID;
  if (!locationId) {
    throw new Error("GHL_LOCATION_ID is not configured");
  }

  return ghlFetch<GhlContactResponse>("/contacts/upsert", {
    method: "POST",
    body: JSON.stringify({
      locationId,
      ...input,
    }),
  });
}

export interface GhlOpportunityInput {
  name: string;
  contactId: string;
  pipelineStageId?: string;
  status?: string;
  monetaryValue?: number;
}

export interface GhlOpportunityResponse {
  opportunity: { id: string; [key: string]: unknown };
}

/** Create an opportunity in the configured pipeline. */
export async function createOpportunity(
  input: GhlOpportunityInput
): Promise<GhlOpportunityResponse> {
  const locationId = process.env.GHL_LOCATION_ID;
  const pipelineId = process.env.GHL_PIPELINE_ID;
  if (!locationId || !pipelineId) {
    throw new Error("GHL_LOCATION_ID or GHL_PIPELINE_ID is not configured");
  }

  return ghlFetch<GhlOpportunityResponse>("/opportunities/", {
    method: "POST",
    body: JSON.stringify({
      locationId,
      pipelineId,
      ...input,
    }),
  });
}

/** Update an existing opportunity (e.g. stage or status change). */
export async function updateOpportunity(
  opportunityId: string,
  input: Partial<GhlOpportunityInput>
): Promise<GhlOpportunityResponse> {
  return ghlFetch<GhlOpportunityResponse>(`/opportunities/${opportunityId}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

/** Add an internal note to a contact (e.g. "Borrower uploaded Bank Statement"). */
export async function addContactNote(
  contactId: string,
  body: string
): Promise<void> {
  await ghlFetch(`/contacts/${contactId}/notes`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
}
