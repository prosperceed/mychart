export function assertOwner(resourceUserId: string, currentUserId: string): void {
  if (resourceUserId !== currentUserId) {
    throw new Error("Forbidden: resource belongs to another user");
  }
}
