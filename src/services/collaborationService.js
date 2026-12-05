import { supabase } from "./supabaseClient";
import { resolveMemberPermissions } from "../utils/linkerPermissions";

export async function fetchLinkerMembers(linkerId) {
  const { data, error } = await supabase.rpc(
    "get_linker_members_with_profiles",
    { p_linker_id: linkerId }
  );
  if (error) throw error;
  return (data || []).map((member) => ({
    ...member,
    permissions: resolveMemberPermissions(member.role, member.permissions),
  }));
}

export async function fetchLinkerInvitations(linkerId) {
  const { data, error } = await supabase
    .from("linker_invitations")
    .select("*")
    .eq("linker_id", linkerId)
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createLinkerInvitation({
  linkerId,
  email = null,
  role = "editor",
  permissions = null,
}) {
  const { data, error } = await supabase.rpc("create_linker_invitation", {
    p_linker_id: linkerId,
    p_email: email ? email.trim() : null,
    p_role: role,
    p_permissions: permissions,
  });
  if (error) throw error;
  return data;
}

export async function revokeLinkerInvitation(invitationId) {
  const { error } = await supabase
    .from("linker_invitations")
    .update({ status: "revoked" })
    .eq("id", invitationId);
  if (error) throw error;
}

export async function updateLinkerMember({ memberId, role, permissions }) {
  const { error } = await supabase
    .from("linker_members")
    .update({
      role,
      permissions: resolveMemberPermissions(role, permissions),
      updated_at: new Date().toISOString(),
    })
    .eq("id", memberId);
  if (error) throw error;
}

export async function removeLinkerMember(memberId) {
  const { error } = await supabase
    .from("linker_members")
    .delete()
    .eq("id", memberId);
  if (error) throw error;
}

export async function fetchMyPendingInvitations() {
  const { data, error } = await supabase.rpc("get_my_pending_invitations");
  if (error) {
    // Graceful fallback if migration hasn't been applied yet
    if (error.code === "PGRST202" || error.code === "42883") {
      return [];
    }
    throw error;
  }
  return data || [];
}

export async function getInvitationPreview(token) {
  const { data, error } = await supabase.rpc("get_invitation_preview", {
    p_token: token,
  });
  if (error) throw error;
  return data;
}

export async function acceptLinkerInvitation(token) {
  const { data, error } = await supabase.rpc("accept_linker_invitation", {
    p_token: token,
  });
  if (error) throw error;
  return data;
}

export async function declineLinkerInvitation(invitationId) {
  const { error } = await supabase.rpc("decline_linker_invitation", {
    p_invitation_id: invitationId,
  });
  if (error) throw error;
}

export async function fetchPublicCollaborators(linkerId) {
  const { data, error } = await supabase.rpc(
    "get_linker_collaborators_public",
    { p_linker_id: linkerId }
  );
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") {
      return [];
    }
    throw error;
  }
  return data || [];
}

export async function fetchCollaborativeLinkers(userId) {
  if (!userId) return [];
  const { data, error } = await supabase
    .from("linker_members")
    .select(
      `
      id,
      role,
      permissions,
      created_at,
      linker:linkers (
        id,
        user_id,
        title,
        slug,
        description,
        theme_color,
        is_protected,
        starts_at,
        expires_at,
        created_at
      )
    `
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") {
      return [];
    }
    throw error;
  }

  const rows = (data || []).filter((row) => row.linker && row.linker.user_id !== userId);

  const ownerIds = [...new Set(rows.map((r) => r.linker.user_id))];
  let ownerMap = {};
  if (ownerIds.length > 0) {
    const { data: owners } = await supabase
      .from("public_profiles")
      .select("id, name, lastname, photo_url")
      .in("id", ownerIds);
    ownerMap = Object.fromEntries((owners || []).map((o) => [o.id, o]));
  }

  const withCounts = await Promise.all(
    rows.map(async (row) => {
      const { count } = await supabase
        .from("linker_items")
        .select("*", { count: "exact", head: true })
        .eq("linker_id", row.linker.id);

      return {
        ...row.linker,
        itemCount: count || 0,
        isCollaborative: true,
        myRole: row.role,
        myPermissions: resolveMemberPermissions(row.role, row.permissions),
        memberRecordId: row.id,
        ownerProfile: ownerMap[row.linker.user_id] || null,
      };
    })
  );

  return withCounts;
}
