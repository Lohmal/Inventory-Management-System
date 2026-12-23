export type MemberAccess = {
  role: "EDITOR" | "VIEWER";
  canManageMembers: boolean;
  canEditInventory: boolean;
};

export const inventoryAccess = (isOwner: boolean, member?: MemberAccess | null) => {
  const isEditor = member?.role === "EDITOR";
  return {
    isOwner,
    canView: isOwner || !!member,
    canEditItems: isOwner || isEditor,
    canManageMembers: isOwner || (isEditor && member.canManageMembers),
    canEditInventory: isOwner || (isEditor && member.canEditInventory),
  };
};
