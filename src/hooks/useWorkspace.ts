import { useCallback, useEffect, useState } from 'react';
import {
  createSource,
  fetchSections,
  fetchSources,
  resetDemoData,
  updateSection as apiUpdateSection,
} from '@/lib/workspaceApi';
import type { NewSourceInput, Section, Source, UpdateSectionInput } from '@/types/workspace';

export function useWorkspace() {
  const [sections, setSections] = useState<Section[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [nextSections, nextSources] = await Promise.all([fetchSections(), fetchSources()]);
      setSections(nextSections);
      setSources(nextSources);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'No se pudo cargar el proyecto.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateSection = useCallback(async (id: string, updates: UpdateSectionInput) => {
    await apiUpdateSection(id, updates);
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    );
  }, []);

  const saveDraft = useCallback(
    async (id: string, draft: string) => {
      await updateSection(id, { draft });
    },
    [updateSection],
  );

  const addSource = useCallback(async (input: NewSourceInput) => {
    const created = await createSource(input);
    setSources((prev) => [...prev, created]);
  }, []);

  const resetDemo = useCallback(async () => {
    setLoading(true);
    try {
      await resetDemoData();
      await load();
    } finally {
      setLoading(false);
    }
  }, [load]);

  return {
    sections,
    sources,
    loading,
    loadError,
    reload: load,
    updateSection,
    saveDraft,
    addSource,
    resetDemo,
  };
}
