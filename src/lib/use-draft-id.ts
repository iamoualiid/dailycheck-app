"use client";

import { useState } from "react";

/**
 * Id for the row a form is about to create. It stays the same until the form was saved, so
 * submitting again after a lost connection can't create the row twice.
 */
export function useDraftId() {
  const [id, setId] = useState<string | null>(null);
  return {
    /** Undefined until the first submit. */
    current: id ?? undefined,
    ensure() {
      if (id) return id;
      const created = crypto.randomUUID();
      setId(created);
      return created;
    },
    reset: () => setId(null),
  };
}
